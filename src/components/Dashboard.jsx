import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {PieChart,Pie,Cell,ResponsiveContainer} from "recharts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend} from 'recharts';


const COLORS = ["#00C49F", "#FF8042", "#0088FE"];

const Dashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  //for first pie graph
  const [year, setYear] = useState(new Date().getFullYear());
  const [currency, setCurrency] = useState("USD");
  const [data, setData] = useState([]);
  //for second pie graph
  const [secondYear, setSecondYear] = useState(new Date().getFullYear());
const [secondCurrency, setSecondCurrency] = useState("USD");
const [secondChartData, setSecondChartData] = useState([]);
 const [chartData, setChartData] = useState(null);
//for third graph
const [thirdYear, setThirdYear] = useState(new Date().getFullYear());
const currentMonth = new Date().getMonth() + 1; 
const [thirdCurrency, setThirdCurrency] = useState("USD");
const [thirdChartData, setThirdChartData] = useState([]);
  const [userId, setUserId] = useState("");
  const currencyTypes = ['USD', 'EUR', 'INR', 'GBP', 'AUD', 'CAD', 'JPY', 'CNY', 'RUB', 'MXN'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 2000 + 1 }, (_, i) => 2000 + i);
  const currencySymbols = {
    USD: '$',
    EUR: '€',
    INR: '₹',
    GBP: '£',
    AUD: 'A$',
    CAD: 'C$',
    JPY: '¥',
    CNY: '¥',
    RUB: '₽',
    MXN: 'MX$'
  };
  const months = [
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
  ];
  
  const [month, setMonth] = useState(currentMonth);
  useEffect(() => {
    const userId = localStorage.getItem("userid");
    if (!userId) return;
    const fetchSecondChartData = async () => {
      try {
        const response = await fetch("http://localhost:51405/basecurrency-yearly-summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            year: secondYear,
            currencyType: secondCurrency
          })
        });
          const result = await response.json();
          const summary = result.summary;
        const pieData = [
          { name: "Income", value: summary.income || 0 },
          { name: "Expense", value: summary.expense || 0 },
          { name: "Investment", value: summary.investment || 0 }
        ];
        setSecondChartData(pieData);
      } catch (err) {
        console.error("Error fetching second chart data:", err);
      }
    };
  
    fetchSecondChartData();
  }, [secondYear, secondCurrency]);

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    const userId = localStorage.getItem('userid');
    if (!userId) return;
    const fetchData = async () => {
      try {
        console.log(year);
        console.log(currency);
        const response = await fetch("http://localhost:51405/yearly-summary", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userId,
            year,
            currencyType: currency
          })
        });

        const result = await response.json();
        const summary = result.summary;

       const pieData = [
        { name: "Income", value: summary.income || 0 },
        { name: "Expense", value: summary.expense || 0 },
        { name: "Investment", value: summary.investment || 0 }
      ];
      const allZero = pieData.every((item) => item.value === 0);
        setData(pieData);

        setChartData({
          labels: pieData.map(d => d.name),
          datasets: [
            {
              data: pieData.map(d => d.value),
              backgroundColor: COLORS,
              hoverOffset: 10
            }
          ]
        });
      } catch (err) {
        console.error("Error fetching chart data:", err);
      }
    };
    fetchData();
  }, [year, currency, userId]);


  useEffect(() => {
  const userId = localStorage.getItem('userid');
  if (!userId) return;
  console.log(userId);

  const fetchThirdChartData = async () => {
    try {
      const response = await fetch("http://localhost:51405/monthly-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          year: thirdYear,
          month,
          currencyType: thirdCurrency
        })
      });

      const result = await response.json();
      const summary = result.data;

      const COLORS = {
        income: 'rgba(0, 204, 159, 0.6)',  // Color for income
        expense: 'rgba(255, 128, 66, 0.6)',  // Color for expense
        investment: 'rgba(0, 136, 254, 0.6)'  // Color for investment
      };

      const incomeCategories = ['Salary', 'Freelance', 'Bonus', 'Interest', 'Other'];
        const expenseCategories = ['Rent', 'Utilities', 'Groceries', 'Transportation', 'Insurance', 'Entertainment', 'Other'];
        const investmentCategories = ['Stocks', 'Bonds', 'Real Estate', 'Cryptocurrency', 'Mutual Funds', 'Other'];
        // Prepare separate data for each category (Income, Expense, Investment)
        const incomeData = incomeCategories.map(subcategory => {
          const income = summary.income.find(item => item.subcategory === subcategory);
          return {
            subcategoryName: subcategory,
            totalAmount: income ? income.totalAmount : 0};
        });
        const expenseData = expenseCategories.map(subcategory => {
          const expense = summary.expense.find(item => item.subcategory === subcategory);
         return {
            subcategoryName: subcategory,
            totalAmount:expense ? expense.totalAmount : 0};
        });
        const investmentData = investmentCategories.map(subcategory => {
          const investment = summary.investment.find(item => item.subcategory === subcategory);
          return {
            subcategoryName: subcategory,
            totalAmount:investment ? investment.totalAmount : 0};
        });
        // Set chart data for each category
        setThirdChartData({
          income: incomeData,
          expense: expenseData,
          investment: investmentData});

    } catch (err) {
      console.error("Error fetching third chart data:", err);
    }
  };

  fetchThirdChartData();
}, [thirdYear, month, thirdCurrency]);

  // Handle Logout logic
  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    onLogout(); // Call the parent logout handler to update the UI
    navigate("/login"); // Redirect to login page
  };

  // Handle open Edit Form logic
  const handleEditForm = () => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      navigate("/login"); // Redirect to login if no token is found
    } else {
      navigate("/edit"); // Open edit form 
    }
  };

  const handleAddForm = () => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      navigate("/login"); // Redirect to login if no token is found
    } else {
      navigate("/add"); // Open edit form 
    }
  };

  const handleYearChange = (e) => setYear(e.target.value);
  const handleCurrencyChange = (e) => setCurrency(e.target.value);
  const handleThirdYearChange = (e) => setThirdYear(e.target.value);
  const handleMonthChange = (e) => setMonth(e.target.value);
  const handleThirdCurrencyChange = (e) => setThirdCurrency(e.target.value);

  return (
    <div>
      <h2>
        Welcome to your Dashboard <i className="fas fa-tachometer-alt"></i>
      </h2>

        {/* Action buttons */}
         <div>
         <button
          onClick={handleAddForm}
          style={{ marginRight: "10px", fontSize: "20px" }}
        >
          <i className="fas fa-plus"></i>Add Income/Expense/Investment
        </button>

        <button
          onClick={handleEditForm} // Use the new handle function for opening Edit Form
          style={{ fontSize: "20px" }}
        >
          <i className="fas fa-pencil-alt"></i> Edit Income/Expense/Investment
          </button>
          
        </div>
        <div style={{ border: "2px solid #ccc", borderRadius: "10px", padding: "20px" }}>
        <div style={{ marginBottom: "20px" }}>
        <label>
        Year:
        <select value={year} onChange={handleYearChange}>
        {years.map((yr) => (
        <option key={yr} value={yr}>
          {yr}
        </option>
        ))}
        </select>
        </label>

          <label style={{ marginLeft: "20px" }}>
            Currency:
            <select value={currency} onChange={handleCurrencyChange}>
              {currencyTypes.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </label>
        </div>

          <div style={{ display: "flex", justifyContent: "space-around" }}>
                  {/* Recharts Pie Chart */}
                  <div style={{ width: "45%" }}>
                    <h3>Financial Year Summary for above currency </h3>
                    <ResponsiveContainer width="100%" height={300}>
            <PieChart>
            <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value }) => `${currencySymbols[currency]}${value}`} // Custom label with currency symbol
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => `${currencySymbols[currency]}${value}`}  // Tooltip with currency symbol
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
                  </div>
                </div>
                </div>

      <div style={{ border: "2px solid #ccc", borderRadius: "10px", padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
  <label>
    Year (Chart 2):
    <select value={secondYear} onChange={(e) => setSecondYear(e.target.value)}>
      {years.map((yr) => (
        <option key={yr} value={yr}>{yr}</option>
      ))}
    </select>
  </label>

  <label style={{ marginLeft: "20px" }}>
    Base Currency (Chart 2):
    <select value={secondCurrency} onChange={(e) => setSecondCurrency(e.target.value)}>
      {currencyTypes.map((cur) => (
        <option key={cur} value={cur}>{cur}</option>
      ))}
    </select>
  </label>
</div>
<div style={{ display: "flex", justifyContent: "space-around" }}>
        {/* Recharts Pie Chart */}
        <div style={{ width: "45%" }}>
          <h3>Financial Year Summary for above currency </h3>
          <ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={secondChartData} 
      dataKey="value"
      nameKey="name"
      cx="50%"
      cy="50%"
      outerRadius={100}
      label={({ name, value }) =>
        `${currencySymbols[secondCurrency]}${value}` 
      }
    >
      {secondChartData.map((entry, index) => (
        <Cell key={index} fill={COLORS[index % COLORS.length]} />
      ))}
    </Pie>
    <Tooltip
      formatter={(value) => `${currencySymbols[secondCurrency]}${value}`} 
    />
    <Legend />
  </PieChart>
</ResponsiveContainer>
        </div>
      </div>
</div>

<div style={{ border: "2px solid #ccc", borderRadius: "10px", padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
  <label>
    Year (Chart 3):
    <select value={thirdYear} onChange={handleThirdYearChange}>
            {years.map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
  </label>

  <label>
    Month (Chart 3):
    <select value={month} onChange={(e) => setMonth(e.target.value)}>
  {months.map((monthName, index) => (
    <option key={index} value={index + 1}>
      {monthName}
    </option>
  ))}
</select>
  </label>

  <label style={{ marginLeft: "20px" }}>
    Currency (Chart 3):
    <select value={thirdCurrency} onChange={handleThirdCurrencyChange}>
            {currencyTypes.map((cur) => (
              <option key={cur} value={cur}>{cur}</option>
            ))}
          </select>
  </label>
</div>
<div style={{ display: "flex", justifyContent: "space-around" }}>
        {/* Recharts Pie Chart */}
        <div style={{ width: "45%" }}>
          <h3>Income, Investment and Exoense and its subcategories </h3>
          <ResponsiveContainer width="100%" height={300}>
          <BarChart data={thirdChartData.income}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subcategoryName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalAmount" fill={COLORS[0]} />
          </BarChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={thirdChartData.expense}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subcategoryName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalAmount" fill={COLORS[1]} />
          </BarChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={thirdChartData.investment}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subcategoryName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalAmount" fill={COLORS[2]} />
          </BarChart>
        </ResponsiveContainer>
        </div>
      </div>
</div>

      {/* Logout Button with class for top-right positioning */}
      <button
        onClick={handleLogout}
        className="logout-button" // Apply the new CSS class
      >
        <i className="fas fa-sign-out-alt"></i> Logout
      </button>
    </div>
  );
};

export default Dashboard;
