const express = require('express');
const multer = require('multer');
const fs = require('fs');
const XLSX = require('xlsx');
const app = express();
const PORT = 3000;

// for parsing multipart/form-data
const upload = multer(); 

app.use(express.static('.'));

app.post('/save-contact', upload.none(), (req, res) => {
  const { name, email, contact } = req.body;
  const file = 'contacts.xlsx';
  let data = [];

  // Read existing data if file exists
  if (fs.existsSync(file)) {
    const wb = XLSX.readFile(file);
    const ws = wb.Sheets[wb.SheetNames[0]];
    data = XLSX.utils.sheet_to_json(ws);
  }

  // Add new entry
  data.push({ Name: name, Email: email, Contact: contact });

  // Write to Excel
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
  XLSX.writeFile(wb, file);

  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
