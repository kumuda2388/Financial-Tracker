import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// sub Categories
const incomeCategories = ['Salary', 'Freelance', 'Bonus', 'Interest', 'Other'];
const expenseCategories = ['Rent', 'Utilities', 'Groceries', 'Transportation', 'Insurance', 'Entertainment', 'Other'];
const investmentCategories = ['Stocks', 'Bonds', 'Real Estate', 'Cryptocurrency', 'Mutual Funds', 'Other'];
const paymentMethods = ['Credit Card', 'Bank Transfer', 'PayPal', 'Debit Card', 'Apple Pay', 'Google Pay', 'Venmo', 'Stripe', 'Payoneer', 'Amazon Pay', 'Alipay', 'WeChat Pay', 'Samsung Pay', 'Zelle', 'Western Union', 'Cash', 'Gift Cards', 'Check', 'Money Order', 'Bank Draft', 'Direct Deposit', 'Square', 'Cryptocurrency', 'Other'];
const currencyTypes = ['USD', 'EUR', 'INR', 'GBP', 'AUD', 'CAD', 'JPY', 'CNY', 'RUB', 'MXN'];

const EditForm = () => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [subCategories, setSubCategories] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [data, setData] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem('jwtToken');
    if (!token) navigate('/login');
  }, [navigate]);

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    setSelectedSubCategory('');
    setSubCategories(
      category === 'income' ? incomeCategories :
      category === 'expense' ? expenseCategories :
      category === 'investment' ? investmentCategories : []
    );
  };

  const handleSubCategoryChange = (e) => setSelectedSubCategory(e.target.value);

  useEffect(() => {
    const user = localStorage.getItem('userid');
    if (selectedCategory && selectedSubCategory && user) {
      fetch('http://localhost:51405/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: selectedCategory, subcategory: selectedSubCategory, userId: user }),
      })
        .then((res) => res.json())
        .then((result) => setData(result))
        .catch((error) => console.error('Error fetching data:', error));
    }
  }, [selectedCategory, selectedSubCategory]);

  const handleEdit = (id) => {
    setEditingId(id);
    setEditedData(data.find((item) => item._id === id));
  };

  const handleChange = (e, field) => {
    setEditedData({ ...editedData, [field]: e.target.value });
  };

  const handleSave = async (selectedCategory, id) => {
    try {
      const updatedData = {selectedCategory,
        ...editedData,date: new Date(editedData.date),
        updatedAt: new Date()
       // date: new Date(editedData.date).toISOString(),
        //updatedAt: new Date().toISOString(), // Update timestamp
      };
      const response = await fetch(`http://localhost:51405/update`, {
        method: "POST", // Use POST for update
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, selectedCategory,...updatedData }), // Pass id and updated fields
      });
  
      const data = await response.json();
  
      if (response.ok) {
        setMessage("Transaction updated successfully!");
        setEditingId(null);
        setData((prevData) =>
          prevData.map((item) => (item._id === id ? { ...item, ...updatedData } : item))
        ); // Update UI
      } else {
        setMessage(data.error || "Failed to update transaction!");
      }
    } catch (error) {
      console.error("Error updating data:", error);
      setMessage("Something went wrong while updating!");
    }
  };
  
  
  const handleDelete = async (selectedCategory, id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      try {
        const response = await fetch(`http://localhost:51405/delete`, {
          method: "POST", // Use POST for delete
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, selectedCategory}), // Pass id, category which will be collection name
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setMessage("Transaction deleted successfully!");
          setData((prevData) => prevData.filter((item) => item._id !== id)); // Update UI
        } else {
          setMessage(data.error || "Failed to delete transaction!");
        }
      } catch (error) {
        console.error("Error deleting data:", error);
        setMessage("Something went wrong while deleting!");
      }
    }
  };  
  

  // Handle the back navigation
  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <div>
      <h2>Edit/Delete Transactions</h2>
      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}
      {/* Add the back button with the CSS class */}
      <button className="back-to-dashboard" onClick={handleBack}>Back to Dashboard</button>

      <label>Select Category:</label>
      <select value={selectedCategory} onChange={handleCategoryChange}>
        <option value="">-- Select --</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
        <option value="investment">Investment</option>
      </select>
      {subCategories.length > 0 && (
        <>
          <label>Select Subcategory:</label>
          <select value={selectedSubCategory} onChange={handleSubCategoryChange}>
            <option value="">-- Select --</option>
            {subCategories.map((sub, index) => (
              <option key={index} value={sub}>{sub}</option>
            ))}
          </select>
        </>
      )}

      {/* Only show the table if both category and subcategory are selected */}
      {selectedCategory && selectedSubCategory && data.length > 0 && (
        <>
          <h3>Transaction Data</h3>
          <table border="1">
            <thead>
              <tr>
                <th>Category</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Date</th>
                <th>Payment Method</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item._id}>
                  <td>
                    {editingId === item._id ? (
                      <select value={editedData.category} onChange={(e) => handleChange(e, 'category')}>
                        {(selectedCategory === 'income' ? incomeCategories :
                          selectedCategory === 'expense' ? expenseCategories :
                          selectedCategory === 'investment' ? investmentCategories : []
                        ).map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    ) : (
                      item.category
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <input type="number" value={editedData.amount} onChange={(e) => handleChange(e, 'amount')} />
                    ) : (
                      item.amount
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <select value={editedData.currencyType} onChange={(e) => handleChange(e, 'currencyType')}>
                        {currencyTypes.map((curr) => (
                          <option key={curr} value={curr}>{curr}</option>
                        ))}
                      </select>
                    ) : (
                      item.currencyType
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <input type="date" value={editedData.date.split('T')[0]} onChange={(e) => handleChange(e, 'date')} />
                    ) : (
                      new Date(item.date).toLocaleDateString()
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <select value={editedData.paymentMethod} onChange={(e) => handleChange(e, 'paymentMethod')}>
                        {paymentMethods.map((pm) => (
                          <option key={pm} value={pm}>{pm}</option>
                        ))}
                      </select>
                    ) : (
                      item.paymentMethod
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <input type="text" value={editedData.notes} onChange={(e) => handleChange(e, 'notes')} />
                    ) : (
                      item.notes || 'No notes'
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <button onClick={() => handleSave(selectedCategory, item._id)}>
                      <i className="fas fa-save"></i> Save
                    </button>
                    ) : (
                      <>
                        <button onClick={() => handleEdit(item._id)}>
      <i className="fas fa-edit"></i> Edit
    </button>
    <button onClick={() => handleDelete(selectedCategory,item._id)}>
      <i className="fas fa-trash-alt"></i> Delete
    </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Show a message if no transactions are found */}
      {selectedCategory && selectedSubCategory && data.length === 0 && (
        <p>No transactions found.</p>
      )}
    </div>
  );
};

export default EditForm;
