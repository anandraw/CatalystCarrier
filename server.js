const express = require('express');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const app = express();
// Use PORT environment variable from Render, fallback to 3000 for local
const PORT = process.env.PORT || 3000;

const cors = require("cors");
app.use(cors({
  origin: [
    "https://catalystcarrier.vercel.app", // Removed trailing slash
    "http://localhost:3000", // For local development
    "http://localhost:5173", // For Vite dev server
  ], 
  methods: ["GET", "POST"],
  credentials: true // If you need to send cookies
}));

// Middleware for form and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files - fixed typo in folder name
app.use(express.static(path.join(__dirname, 'frontend'))); // Changed from 'forentend' to 'frontend'

// Root route to serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Health check endpoint for Render
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// API endpoint
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, contact } = req.body;

    // Validation
    if (!name || !email || !contact) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: name, email, and contact are required' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format' 
      });
    }

    const filePath = path.join(__dirname, 'contacts.xlsx');
    let data = [];

    // Read existing data
    if (fs.existsSync(filePath)) {
      try {
        const wb = xlsx.readFile(filePath);
        const ws = wb.Sheets[wb.SheetNames[0]];
        data = xlsx.utils.sheet_to_json(ws);
      } catch (error) {
        console.error('Error reading existing Excel file:', error);
        // Continue with empty data array
      }
    }

    // Add new contact with timestamp
    data.push({ 
      Name: name, 
      Email: email, 
      Contact: contact,
      Timestamp: new Date().toISOString()
    });

    // Write to Excel file
    const ws = xlsx.utils.json_to_sheet(data);
    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, 'Contacts');
    
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    xlsx.writeFile(wb, filePath);

    console.log('Contact saved:', { name, email, contact });
    res.json({ success: true, message: 'Contact saved successfully!' });
    
  } catch (error) {
    console.error('Error saving contact:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error. Please try again.' 
    });
  }
});

// API endpoint to get all contacts (optional - for admin use)
app.get('/api/contacts', (req, res) => {
  try {
    const filePath = path.join(__dirname, 'contacts.xlsx');
    
    if (!fs.existsSync(filePath)) {
      return res.json({ success: true, data: [] });
    }

    const wb = xlsx.readFile(filePath);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(ws);

    res.json({ success: true, data });
  } catch (error) {
    console.error('Error reading contacts:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error retrieving contacts' 
    });
  }
});

// Catch-all handler for frontend routing (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!' 
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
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
