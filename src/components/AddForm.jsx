import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

// Categories (same as EditForm)
const incomeCategories = ['Salary', 'Freelance', 'Bonus', 'Interest', 'Other'];
const expenseCategories = ['Rent', 'Utilities', 'Groceries', 'Transportation', 'Insurance', 'Entertainment', 'Other'];
const investmentCategories = ['Stocks', 'Bonds', 'Real Estate', 'Cryptocurrency', 'Mutual Funds', 'Other'];
const paymentMethods = ['Credit Card', 'Bank Transfer', 'PayPal', 'Debit Card', 'Apple Pay', 'Google Pay', 'Venmo', 'Stripe', 'Payoneer', 'Amazon Pay', 'Alipay', 'WeChat Pay', 'Samsung Pay', 'Zelle', 'Western Union', 'Cash', 'Gift Cards', 'Check', 'Money Order', 'Bank Draft', 'Direct Deposit', 'Square', 'Cryptocurrency', 'Other'];
const currencyTypes = ['USD', 'EUR', 'INR', 'GBP', 'AUD', 'CAD', 'JPY', 'CNY', 'RUB', 'MXN'];

const AddForm = () => {
  const [transactionType, setTransactionType] = useState('expense');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const getCategories = () => {
    switch(transactionType) {
      case 'income': return incomeCategories;
      case 'expense': return expenseCategories;
      case 'investment': return investmentCategories;
      default: return [];
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("jwtToken");
      if (!token) {
        navigate("/login");
        return;
      }
  
      const user = localStorage.getItem('userid');
      const response = await fetch('http://localhost:51405/add', {
        method: "POST", // Use POST for delete
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: transactionType,
          category,
          amount: parseFloat(amount),
          currencyType: currency,
          paymentMethod,
          date,
          notes,userId: user}), // Pass id, category which will be collection name
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add transaction');
      }
  
      const data = await response.json();
      setMessage('Transaction added successfully!');
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (error) {
      console.error('Error in handleSave:', error);
      setMessage(error.message);
    }
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div>
      <h2>Add New Transaction</h2>
      
      <button className="back-to-dashboard" onClick={handleBack}>
        <i className="fas fa-arrow-left"></i> Back to Dashboard
      </button>
      <div className="form-container">
      <form onSubmit={handleSave}>
        <div className="form-group">
          <label>Transaction Type:</label>
          <select 
            value={transactionType} 
            onChange={(e) => {
              setTransactionType(e.target.value);
              setCategory('');
            }}
            required
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="investment">Investment</option>
          </select>
        </div>

        <div className="form-group">
          <label>Category:</label>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select Category</option>
            {getCategories().map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Amount:</label>
          <input 
            type="number" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)}
            required
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label>Currency:</label>
          <select 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value)}
            required
          >
            {currencyTypes.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Payment Method:</label>
          <select 
            value={paymentMethod} 
            onChange={(e) => setPaymentMethod(e.target.value)}
            required
          >
            <option value="">Select Payment Method</option>
            {paymentMethods.map(method => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Date:</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Notes:</label>
          <textarea 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div>
          <button type="submit" className="save-button">
            <i className="fas fa-save"></i> Save Transaction
          </button>
        </div>

        {message && (
  <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
    {message}
  </div>
)}
         </form>
         </div>
    </div>
  );
};

export default AddForm;