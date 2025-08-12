const express = require('express');
const multer = require('multer');
const fs = require('fs');
const XLSX = require('xlsx');
const cors = require('cors');

const app = express();
const upload = multer(); // For parsing multipart/form-data

// Enable CORS for all origins (for Vercel frontend)
app.use(cors());

// Serve static files (optional, only if needed)
app.use(express.static('.'));

// POST endpoint to save contact
app.post('/save-contact', upload.none(), (req, res) => {
  const { name, email, contact } = req.body;
  const file = 'contacts.xlsx';
  let data = [];

  try {
    // Read existing file if present
    if (fs.existsSync(file)) {
      const wb = XLSX.readFile(file);
      const ws = wb.Sheets[wb.SheetNames[0]];
      data = XLSX.utils.sheet_to_json(ws);
    }

    // Add new data
    data.push({ Name: name, Email: email, Contact: contact });

    // Write back to Excel file
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, file);

    res.json({ success: true, message: 'Contact saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error saving contact' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
