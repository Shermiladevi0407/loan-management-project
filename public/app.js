const API_URL = "http://localhost:4000";

// Fetch and display customers
async function loadCustomers() {
  const res = await fetch(`${API_URL}/api/customers`);
  const data = await res.json();
  let html = "<table><tr><th>ID</th><th>Name</th><th>Phone</th><th>Email</th></tr>";
  data.forEach(c => {
    html += `<tr><td>${c.id}</td><td>${c.name}</td><td>${c.phone}</td><td>${c.email}</td></tr>`;
  });
  html += "</table>";
  document.getElementById('customers').innerHTML = html;
}

// Fetch and display loans
async function loadLoans() {
  const res = await fetch(`${API_URL}/api/loans`);
  const data = await res.json();
  let html = "<table><tr><th>ID</th><th>Customer</th><th>Principal</th><th>Outstanding</th><th>Status</th></tr>";
  data.forEach(l => {
    html += `<tr><td>${l.id}</td><td>${l.customer_name}</td><td>${l.principal}</td><td>${l.outstanding_principal}</td><td>${l.status}</td></tr>`;
  });
  html += "</table>";
  document.getElementById('loans').innerHTML = html;
}

// Fetch loan payments (schedule)
async function loadSchedule(loanId) {
  const res = await fetch(`${API_URL}/api/loans/${loanId}/payments`);
  const data = await res.json();
  let html = "<table><tr><th>ID</th><th>Amount</th><th>Date</th></tr>";
  data.forEach(s => {
    html += `<tr><td>${s.id}</td><td>${s.amount}</td><td>${s.payment_date}</td></tr>`;
  });
  html += "</table>";
  document.getElementById('schedule').innerHTML = html;
}

// Add Customer
document.getElementById('customerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const body = {
    name: document.getElementById('custName').value,
    phone: document.getElementById('custPhone').value,
    email: document.getElementById('custEmail').value,
    address: document.getElementById('custAddress').value
  };
  const res = await fetch(`${API_URL}/api/customers`, { 
    method:'POST', 
    headers:{'Content-Type':'application/json'}, 
    body:JSON.stringify(body) 
  });
  console.log("Customer created:", await res.json());
  loadCustomers();
});

// Create Loan
document.getElementById('loanForm').addEventListener('submit', async e => {
  e.preventDefault();
  const body = {
    customer_id: document.getElementById('loanCustomerId').value,
    principal: document.getElementById('loanPrincipal').value,
    annual_rate: document.getElementById('loanRate').value,
    tenure_months: document.getElementById('loanTenure').value,
    disbursal_date: document.getElementById('loanDate').value
  };
  const res = await fetch(`${API_URL}/api/loans`, { 
    method:'POST', 
    headers:{'Content-Type':'application/json'}, 
    body:JSON.stringify(body) 
  });
  console.log("Loan created:", await res.json());
  loadLoans();
});

// Make Payment
document.getElementById('paymentForm').addEventListener('submit', async e => {
  e.preventDefault();
  const loanId = document.getElementById('payLoanId').value;
  const body = { amount: document.getElementById('payAmount').value };
  const res = await fetch(`${API_URL}/api/loans/${loanId}/pay`, { 
    method:'POST', 
    headers:{'Content-Type':'application/json'}, 
    body:JSON.stringify(body) 
  });
  console.log("Payment made:", await res.json());
  loadLoans();
  loadSchedule(loanId);
});

// Prepay Loan
document.getElementById('prepayForm').addEventListener('submit', async e => {
  e.preventDefault();
  const loanId = document.getElementById('prepayLoanId').value;
  const body = { 
    amount: document.getElementById('prepayAmount').value,
    mode: document.getElementById('prepayMode').value
  };
  const res = await fetch(`${API_URL}/api/loans/${loanId}/prepay`, { 
    method:'POST', 
    headers:{'Content-Type':'application/json'}, 
    body:JSON.stringify(body) 
  });
  console.log("Prepayment made:", await res.json());
  loadLoans();
  loadSchedule(loanId);
});

// Load initial data
loadCustomers();
loadLoans();


