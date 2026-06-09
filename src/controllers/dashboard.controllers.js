const db = require("../config/db");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const getDashboardStats = asyncWrapper(async (req, res) => {
  const [revenue] = await db.query(
    `SELECT COALESCE(SUM(total_price),0) AS totalrevenue FROM sales`,
  );

  const [sales] = await db.query(`SELECT COUNT(*) AS totalSales FROM sales`);

  const [medicines] = await db.query(
    `SELECT COUNT(*) AS totalMedicines FROM medicines`,
  );

  const [lowStock] = await db.query(
    `SELECT COUNT(*) AS lowStockMedicines FROM medicines WHERE stock_quantity < 10`,
  );

  const [topSeller] = await db.query(`SELECT
    u.id,
    u.name,
    COUNT(s.id) AS sales_count,
    SUM(s.total_price) AS totalRevenue
    FROM sales s
    JOIN users u ON s.user_id = u.id
    GROUP BY u.id , u.name
    ORDER BY totalRevenue DESC
    limit 1
    
    `);

  const [bestMedicine] = await db.query(`SELECT
    m.id,
    m.name,
    SUM(si.quantity) AS total_sold
    FROM sale_item si
    JOIN medicines m 
    ON si.medicine_id = m.id
    GROUP BY m.id , m.name
    ORDER BY total_sold DESC
    limit 1
    
    `);

  const [leastMedicine] = await db.query(`SELECT
    m.id,
    m.name,
    SUM(si.quantity) AS total_sold
    FROM sale_item si
    JOIN medicines m
    ON si.medicine_id = m.id
    GROUP BY m.id , m.name
    ORDER BY total_sold ASC
    limit 1
    
    `);

  const [top5medicines] = await db.query(`SELECT
        m.id,
        m.name,
        SUM(si.quantity) AS total_sold
        FROM sale_item si
        JOIN medicines m
        ON si.medicine_id = m.id
        GROUP BY m.id , m.name
        ORDER BY total_sold DESC
        limit 5
        
        `);

  res.status(200).json({
    status: "Success",
    data: {
      totalRevenue: revenue[0].totalRevenue,
      totalSales: sales[0].totalSales,
      totalMedicines: medicines[0].totalMedicines,
      lowStockMedicines: lowStock[0].lowStockMedicines,
      topSeller: topSeller[0] || null,
      bestSellingMedicine: bestMedicine[0] || null,
      leastMedicine: leastMedicine[0] || null,
      top5medicines,
    },
  });
});

module.exports = { getDashboardStats };
