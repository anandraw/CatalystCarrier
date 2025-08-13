// const express = require('express');
// const fs = require('fs');
// const path = require('path');
// const xlsx = require('xlsx');
// const cors = require('cors');

// const app = express();
// const PORT = process.env.PORT || 3000; // Render env port

// // Middleware
// app.use(cors()); // allow frontend to call backend
// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());

// // Serve static files (frontend build agar yahi folder me ho)
// app.use(express.static(path.join(__dirname, 'forentend')));

// // API endpoint
// app.post('/api/contact', (req, res) => {
//   const { name, email, contact } = req.body;

//   if (!name || !email || !contact) {
//     return res.status(400).json({ success: false, message: 'Missing required fields' });
//   }

//   const filePath = path.join(__dirname, 'contacts.xlsx');
//   let data = [];

//   if (fs.existsSync(filePath)) {
//     const wb = xlsx.readFile(filePath);
//     const ws = wb.Sheets[wb.SheetNames[0]];
//     data = xlsx.utils.sheet_to_json(ws);
//   }

//   data.push({ Name: name, Email: email, Contact: contact });

//   const ws = xlsx.utils.json_to_sheet(data);
//   const wb = xlsx.utils.book_new();
//   xlsx.utils.book_append_sheet(wb, ws, 'Contacts');
//   xlsx.writeFile(wb, filePath);

//   res.json({ success: true, message: 'Contact saved successfully!' });
// });

// app.listen(PORT, () => {
//   console.log(`✅ Server running at http://localhost:${PORT}`);
// });


// db code 
const express = require('express');
const path = require('path');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files (frontend build agar yahi folder me ho)
app.use(express.static(path.join(__dirname, 'forentend')));

// PostgreSQL connection
const pool = new Pool({
  connectionString: "postgresql://myapp_db_c8ru_user:Q8QcIWiZpqvwXGpl2Dl1dQDHVtFBFBHg@dpg-d2e5t23uibrs738nsqr0-a.singapore-postgres.render.com/myapp_db_c8ru",
  ssl: { rejectUnauthorized: false }
});

// Create table if not exists
(async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        contact TEXT NOT NULL
      )
    `);
    console.log("Table ready");
  } catch (err) {
    console.error("Error creating table:", err);
  }
})();

// GET — Fetch all contacts
app.get('/api/contacts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contacts ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// API endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, contact } = req.body;

  if (!name || !email || !contact) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    await pool.query(
      'INSERT INTO contacts (name, email, contact) VALUES ($1, $2, $3)',
      [name, email, contact]
    );
    res.json({ success: true, message: 'Contact saved successfully!' });
  } catch (err) {
    console.error("DB insert error:", err);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});







































// const express = require('express');
// const fs = require('fs');
// const path = require('path');
// const xlsx = require('xlsx');

// const app = express();
// const PORT = 3000;

// const cors = require("cors");
// app.use(cors({
//   origin: "https://catalystcarrier.vercel.app/", 
//   methods: ["GET", "POST"]
// }));


// // Middleware for form and JSON
// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());

// // Serve static files
// app.use(express.static(path.join(__dirname, 'forentend')));

// // API endpoint
// app.post('/api/contact', (req, res) => {
//   const { name, email, contact } = req.body;

//   if (!name || !email || !contact) {
//     return res.status(400).json({ success: false, message: 'Missing required fields' });
//   }

//   const filePath = path.join(__dirname, 'contacts.xlsx');
//   let data = [];

//   if (fs.existsSync(filePath)) {
//     const wb = xlsx.readFile(filePath);
//     const ws = wb.Sheets[wb.SheetNames[0]];
//     data = xlsx.utils.sheet_to_json(ws);
//   }

//   data.push({ Name: name, Email: email, Contact: contact });

//   const ws = xlsx.utils.json_to_sheet(data);
//   const wb = xlsx.utils.book_new();
//   xlsx.utils.book_append_sheet(wb, ws, 'Contacts');
//   xlsx.writeFile(wb, filePath);

//   res.json({ success: true, message: 'Contact saved successfully!' });
// });

// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });
