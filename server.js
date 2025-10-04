// server.js
const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // serve frontend files

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',         
  password: 'shermila.1604', 
  database: 'loan_management'
});

db.connect(err => {
  if (err) {
    console.error("DB Connection Failed:", err);
  } else {
    console.log("✅ MySQL Connected...");
  }
});

// ====================== API ROUTES ======================

// Add customer
app.post('/api/customers', (req, res) => {
  const { name, phone, email, address } = req.body;
  db.query("INSERT INTO customers (name, phone, email, address) VALUES (?,?,?,?)",
    [name, phone, email, address], (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({ customer_id: result.insertId });
    });
});

// Get all customers
app.get('/api/customers', (req, res) => {
  db.query("SELECT * FROM customers", (err, results) => {
    if (err) return res.status(500).send(err);
    res.send(results);
  });
});

// Create loan
app.post('/api/loans', (req, res) => {
  const { customer_id, principal, annual_rate, tenure_months, disbursal_date } = req.body;
  console.log("📥 Loan Request Data:", req.body);

  let r = (annual_rate / 12) / 100;
  let n = tenure_months;
  let emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  db.query(
    "INSERT INTO loans (customer_id, principal, annual_rate, tenure_months, disbursal_date, outstanding_principal, status) VALUES (?,?,?,?,?,?,?)",
    [customer_id, principal, annual_rate, tenure_months, disbursal_date, principal, 'Active'],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({ loan_id: result.insertId, emi: emi.toFixed(2) });
    }
  );
});

// Get all loans (with customer name)
app.get('/api/loans', (req, res) => {
  db.query(
    "SELECT loans.loan_id, loans.customer_id, customers.name AS customer_name, loans.principal, loans.annual_rate, loans.tenure_months, loans.disbursal_date, loans.outstanding_principal, loans.status FROM loans JOIN customers ON loans.customer_id = customers.customer_id",
    (err, results) => {
      if (err) return res.status(500).send(err);
      res.send(results);
    }
  );
});

// Repayment
app.post('/api/loans/:id/pay', (req, res) => {
  const loanId = req.params.id;
  const { amount } = req.body;

  db.query("UPDATE loans SET outstanding_principal = outstanding_principal - ? WHERE loan_id = ?",
    [amount, loanId], (err) => {
      if (err) return res.status(500).send(err);

      db.query("INSERT INTO payments (loan_id, amount, payment_date) VALUES (?,?,NOW())",
        [loanId, amount], (err2) => {
          if (err2) return res.status(500).send(err2);
          res.send({ success: true });
        });
    });
});

// Get loan payments
app.get('/api/loans/:id/payments', (req, res) => {
  const loanId = req.params.id;
  db.query("SELECT * FROM payments WHERE loan_id = ?", [loanId], (err, results) => {
    if (err) return res.status(500).send(err);
    res.send(results);
  });
});

// Run server on port 4000
app.listen(4000, () => console.log("🚀 Server running at http://localhost:4000"));



