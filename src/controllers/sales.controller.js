const db = require("../config/db");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const createSale = asyncWrapper(async (req, res) => {
  const { user_id, items } = req.body;

  if (!user_id || !items || items.length === 0) {
    throw new ApiError(400, "Invalid sale data");
  }

  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    // 1. check user
    const [user] = await connection.query("SELECT id FROM users WHERE id = ?", [
      user_id,
    ]);

    if (user.length === 0) {
      throw new ApiError(404, "User not found");
    }

    let totalPrice = 0;

    // 2. check medicines
    for (let item of items) {
      const [med] = await connection.query(
        "SELECT * FROM medicines WHERE id = ?",
        [item.medicine_id],
      );

      if (med.length === 0) {
        throw new ApiError(404, "Medicine not found");
      }

      if (med[0].stock_quantity < item.quantity) {
        throw new ApiError(400, "Insufficient stock");
      }

      totalPrice += med[0].price * item.quantity;
    }

    // 3. create sale
    const [saleResult] = await connection.query(
      "INSERT INTO sales (user_id, total_price) VALUES (?, ?)",
      [user_id, totalPrice],
    );

    const saleId = saleResult.insertId;

    // 4. insert items + update stock
    for (let item of items) {
      const [med] = await connection.query(
        "SELECT price FROM medicines WHERE id = ?",
        [item.medicine_id],
      );

      await connection.query(
        "INSERT INTO sale_item (sale_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)",
        [saleId, item.medicine_id, item.quantity, med[0].price],
      );

      await connection.query(
        "UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE id = ?",
        [item.quantity, item.medicine_id],
      );
    }

    await connection.commit();

    res.status(201).json({
      status: "success",
      data: {
        sale_id: saleId,
        total_price: totalPrice,
      },
    });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
});

const getAllSales = asyncWrapper(async (req, res) => {
  const [sales] = await db.query(`SELECT 
        s.id,
        s.total_price,
        s.created_at,
        u.name AS user_name
        FROM sales s
        JOIN users u ON s.user_id = u.id
        ORDER BY s.created_at DESC
        
        
        
        
        `);
  res
    .status(200)
    .json({ status: "Success", length: sales.length, data: { sales } });
});

const getSaleById = asyncWrapper(async (req, res) => {
  const { id } = req.params;

  const [sale] = await db.query(
    `SELECT
        s.id,
        s.total_price,
        s.created_at,
        u.name AS user_name
        FROM sales s
        JOIN users u ON s.user_id = u.id
        WHERE s.id = ? `,
    [id],
  );

  if (sale.length === 0) {
    throw new ApiError(404, "Sale not found");
  }

  const [items] = await db.query(
    `SELECT
    si.quantity,
    si.price,
    (si.quantity * si.price) AS total_item,
    m.name AS medicine_name
    FROM sale_item si
    JOIN medicines m ON si.medicine_id = m.id
    WHERE si.sale_id = ?

    `,
    [id],
  );

  res.status(200).json({
    status: "success",
    data: {
      sale: sale[0],
      items,
    },
  });
});

const getSalesByUser = asyncWrapper(async (req, res) => {
  const { userId } = req.params;

  const [sales] = await db.query(
    `
    SELECT 
      id,
      total_price,
      created_at
    FROM sales
    WHERE user_id = ?
    ORDER BY created_at DESC
  `,
    [userId],
  );

  res.status(200).json({
    status: "success",
    results: sales.length,
    data: { sales },
  });
});

module.exports = {
  createSale,
  getAllSales,
  getSaleById,
  getSalesByUser,
};
