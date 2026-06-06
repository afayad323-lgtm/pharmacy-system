const db = require("../config/db");
const ApiError = require("../utils/apiError");
const asyncWrapper = require("../middlwares/asyncWrapper");

const createMedicine = asyncWrapper(async (req, res) => {
  const { name, price, stock_quantity, expiry_date, category_id, supplier_id } =
    req.body;

  if (
    !name ||
    price == null ||
    stock_quantity == null ||
    !expiry_date ||
    !category_id ||
    !supplier_id
  ) {
    throw new ApiError("All fields are required", 400);
  }

  const [category] = await db.query("SELECT * FROM categories WHERE id=?", [
    category_id,
  ]);

  if (category.length === 0) {
    throw new ApiError("Category not found", 404);
  }

  const [supplier] = await db.query("SELECT * FROM suppliers WHERE id=?", [
    supplier_id,
  ]);

  if (supplier.length === 0) {
    throw new ApiError("Supplier not found", 404);
  }

  if (price <= 0) {
    throw new ApiError("Price must be greater than 0", 400);
  }

  if (stock_quantity < 0) {
    throw new ApiError("Stock quantity cannot be negative", 400);
  }
  if (!name?.trim()) {
    throw new ApiError("Medicine name is required", 400);
  }
  const [result] = await db.query(
    "INSERT INTO medicines (name , price , stock_quantity , expiry_date , category_id , supplier_id) VALUES (? , ? , ? , ? , ? , ?)",
    [name, price, stock_quantity, expiry_date, category_id, supplier_id],
  );
  res
    .status(201)
    .json({ status: "success", data: { medicineId: result.insertId } });
});

const getAllMedicines = asyncWrapper(async (req, res) => {
  const [medicines] = await db.query(`SELECT
        m.id,
        m.name,
        m.price,
        m.stock_quantity,
        m.expiry_date,
        c.name AS category,
        s.name AS supplier
        FROM medicines m
        JOIN categories c
        ON m.category_id = c.id
        JOIN suppliers s
        ON m.supplier_id = s.id
        `);
  res.status(200).json({ status: "success", data: { medicines } });
});

const getMedicineById = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [medicine] = await db.query(
    `SELECT
        m.id,
        m.name,
        m.price,
        m.stock_quantity,
        m.expiry_date,
        c.name AS category,
        s.name AS supplier
        FROM medicines m
        JOIN categories c
        ON m.category_id = c.id
        JOIN suppliers s
        ON m.supplier_id = s.id
        WHERE m.id = ?`,
    [id],
  );
  if (medicine.length === 0) {
    throw new ApiError(404, "Medicine not found");
  }
  res.status(200).json({ status: "success", data: { medicine: medicine[0] } });
});

const updateMedicine = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { name, price, stock_quantity, expiry_date, category_id, supplier_id } =
    req.body;

  if (
    name == null &&
    price == null &&
    stock_quantity == null &&
    expiry_date == null &&
    category_id == null &&
    supplier_id == null
  ) {
    throw new ApiError(400, "No data provided to update");
  }

  if (category_id !== undefined) {
    const [category] = await db.query(
      "SELECT id FROM categories WHERE id = ?",
      [category_id],
    );
    if (category.length === 0) {
      throw new ApiError(404, "Category not found");
    }
  }

  if (supplier_id !== undefined) {
    const [supplier] = await db.query("SELECT id FROM suppliers WHERE id = ?", [
      supplier_id,
    ]);
    if (supplier.length === 0) {
      throw new ApiError(404, "Supplier not found");
    }
  }

  if (name && !name.trim()) {
    throw new ApiError(400, "Medicine name cannot be empty");
  }

  const [result] = await db.query(
    "UPDATE medicines SET name = COALESCE(?, name) , price = COALESCE(?, price) , stock_quantity = COALESCE(?, stock_quantity) , expiry_date = COALESCE(?, expiry_date) , category_id = COALESCE(?, category_id) , supplier_id = COALESCE(?, supplier_id) WHERE id = ?",
    [name, price, stock_quantity, expiry_date, category_id, supplier_id, id],
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, "Medicine not found");
  }
  res
    .status(200)
    .json({ status: "success", message: "Medicine updated successfully" });
});

const deleteMedicine = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [result] = await db.query("DELETE FROM medicines WHERE id = ?", [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, "Medicine not found");
  }
  res
    .status(200)
    .json({ status: "success", message: "Medicine deleted successfully" });
});

const decreaseStock = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (!qty || qty <= 0) {
    throw new ApiError(400, "Quantity must be greater than 0");
  }

  const [medicine] = await db.query(
    "SELECT stock_quantity FROM medicines WHERE id = ?",
    [id],
  );

  if (medicine.length === 0) {
    throw new ApiError(404, "Medicine not found");
  }

  if (medicine[0].stock_quantity < qty) {
    throw new ApiError(400, "Insufficient stock quantity");
  }

  await db.query(
    "UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE id = ?",
    [qty, id],
  );

  res.status(200).json({
    status: "success",
    message: "Stock quantity decreased successfully",
  });
});

const increaseStock = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (!qty || qty <= 0) {
    throw new ApiError(400, "Quantity must be greater than 0");
  }

  const [medicine] = await db.query(
    "SELECT stock_quantity FROM medicines WHERE id = ?",
    [id],
  );

  if (medicine.length === 0) {
    throw new ApiError(404, "Medicine not found");
  }
  const currentStock = medicine[0].stock_quantity;
  await db.query(
    "UPDATE medicines SET stock_quantity = stock_quantity + ? WHERE id = ?",
    [qty, id],
  );
  const newStock = currentStock + qty;
  res.status(200).json({
    status: "success",
    message: "Stock quantity increased successfully",
    data: { previous: currentStock, new: newStock },
  });
});

const getLowStockMedicines = asyncWrapper(async (req, res) => {
  const threshold = Number(req.query.threshold) || 10;
  const [medicine] = await db.query(
    `SELECT
        m.id,
        m.name,
        m.price,
        m.stock_quantity,
        m.expiry_date,
        c.name AS category,
        s.name AS supplier
        FROM medicines m
        JOIN categories c
        ON m.category_id = c.id
        JOIN suppliers s
        ON m.supplier_id = s.id
        WHERE m.stock_quantity <= ?`,
    [threshold],
  );
  res.status(200).json({
    status: "success",
    results: medicine.length,
    data: { medicines: medicine },
  });
});

const getExpiringMedicines = asyncWrapper(async (req, res) => {
  const days = Number(req.query.days) || 30;
  const [medicines] = await db.query(
    `SELECT
        m.id,
        m.name,
        m.price,
        m.stock_quantity,
        m.expiry_date,
        c.name AS category,
        s.name AS supplier
        FROM medicines m
        JOIN categories c
        ON m.category_id = c.id
        JOIN suppliers s
        ON m.supplier_id = s.id
        WHERE m.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)`,
    [days],
  );
  res.status(200).json({
    status: "success",
    results: medicines.length,
    data: { medicines: medicines },
  });
});

module.exports = {
  createMedicine,
  getAllMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine,
  decreaseStock,
  increaseStock,
  getLowStockMedicines,
  getExpiringMedicines,
};
