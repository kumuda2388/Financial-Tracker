//backend file that contains routes and call to perform database functions

require('dotenv').config({ path: __dirname + '/.env' });
console.log("Mongo URI:", process.env.MONGODB_URI);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); //for security purpose to make sure the user is logged in to access the application
const { Types } = require('mongoose');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());
app.use(cors());

const client = new MongoClient(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

let db;

client.connect()
  .then(() => {
    console.log('MongoDB connected successfully uaing native driver');
    db = client.db(); // connects to default database
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err);
  });

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB Connected using mongoose"))
.catch(err => console.error("MongoDB Connection Error:", err));

// User Schema
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now }, // Automatically set when the user is created
  updatedAt: { type: Date, default: Date.now }, // Set this manually when the user is updated and initially it will be same as createdAt time
});

// Model for the User
const User = mongoose.model('User', userSchema);

// Route to get data based on collection name and its assosiated category
app.post('/data', async (req, res) => {
  try {
    const { category, subcategory, userId } = req.body; // Expect data in the body
    const objectIdUserId = new Types.ObjectId(userId);
    // Ensure category is valid before querying the database
    if (!['income', 'expense', 'investment'].includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    // Access the collection dynamically
    const collection = mongoose.connection.collection(category);
    // Query the collection for transactions related to the userId
    const transactions = await collection.find({ userId: objectIdUserId, category: subcategory }).toArray();

    // Return the data
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

//to get data of income, expense and investment year wise for that currecncy

app.post('/yearly-summary', async (req, res) => {
  const { userId, year, currencyType } = req.body;
  const objectIdUserId = new Types.ObjectId(userId);

  const start = new Date(`${year}-01-01`);
  const end = new Date(`${+year + 1}-01-01`);
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const collections = ['income', 'expense', 'investment'];
  const summary = {};

  try {
    for (const name of collections) {
      const collection = mongoose.connection.collection(name);
      const result = await collection.aggregate([
        {
          $match: {
            userId: objectUserId,
            currencyType: currencyType,
            date: { $gte: start, $lt: end }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        },
        {
          $project: {
            _id: 0,
            total: 1,
            type: { $literal: name }  // Inject collection name here
          }
        }
      ]).toArray();
      if (result.length > 0) {
        summary[result[0].type] = +result[0].total.toFixed(2);
      } else {
        summary[name] = 0;
      }
    }

    res.json({ year, currencyType, summary });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/basecurrency-yearly-summary', async (req, res) => {
  const { userId, year, currencyType } = req.body;
  const objectUserId = new mongoose.Types.ObjectId(userId);
  baseCurrency=currencyType;
  const start = new Date(`${year}-01-01`);
  const end = new Date(`${+year + 1}-01-01`);
  const collections = ['income', 'expense', 'investment'];
  const summary = {
    income: 0,
    expense: 0,
    investment: 0,
  };
  const summary1 = {
    income: 0,
    expense: 0,
    investment: 0,
  };
  // Full exchange rate matrix: conversionRates[fromCurrency][toCurrency] = rate
  const conversionRates = {
    USD: { INR: 82, EUR: 0.91, GBP: 0.75, AUD: 1.55, JPY: 134, CNY: 7.16, RUB: 79, MXN: 19.18, CAD: 1.36 },
    INR: { USD: 0.012, EUR: 0.011, GBP: 0.0091, AUD: 0.019, JPY: 1.63, CNY: 0.087, RUB: 0.96, MXN: 0.23, CAD: 0.017 },
    EUR: { USD: 1.1, INR: 88, GBP: 0.82, AUD: 1.7, JPY: 147, CNY: 7.88, RUB: 87, MXN: 21, CAD: 1.5 },
    CAD: { USD: 0.74, INR: 60.3, EUR: 0.67, GBP: 0.55, AUD: 1.12, JPY: 107, CNY: 5.26, RUB: 58, MXN: 14.07 },
    GBP: { USD: 1.33, INR: 104, EUR: 1.22, AUD: 2.05, JPY: 170, CNY: 9.56, RUB: 98, MXN: 24, CAD: 1.8 },
    AUD: { USD: 0.64, INR: 48, EUR: 0.59, GBP: 0.49, JPY: 83, CNY: 4.7, RUB: 52, MXN: 13, CAD: 0.89 },
    JPY: { USD: 0.0075, INR: 0.61, EUR: 0.0068, GBP: 0.0059, AUD: 0.012, CNY: 0.057, RUB: 0.63, MXN: 0.15, CAD: 0.0093 },
    CNY: { USD: 0.14, INR: 11.4, EUR: 0.13, GBP: 0.10, AUD: 0.21, JPY: 17.4, RUB: 11, MXN: 2.67, CAD: 0.19 },
    RUB: { USD: 0.013, INR: 1.05, EUR: 0.012, GBP: 0.010, AUD: 0.019, JPY: 1.6, CNY: 0.09, MXN: 0.24, CAD: 0.015 },
    MXN: { USD: 0.052, INR: 4.3, EUR: 0.048, GBP: 0.042, AUD: 0.077, JPY: 6.67, CNY: 0.38, RUB: 4.1, CAD: 0.071 }
  };

  try {
  for (const name of collections) {
    const collection1 = db.collection(name); // Access the collection using native driver
    console.log(`Accessing collection: ${name}`);
    const map = function () {
      const rate = (conversionRates[this.currencyType] && conversionRates[this.currencyType][baseCurrency]) || 1;
      const converted = (this.currencyType === baseCurrency) ? this.amount : this.amount * rate;
      emit(name, converted);
    };

    const reduce = function (key, values) {
      return Array.sum(values);
    };

    // Perform mapReduce with the native MongoDB driver
    const result1 = await collection1.mapReduce(
      map,
      reduce,
      {
        out: { inline: 1 },
        scope: {
          baseCurrency,
          conversionRates,
          name
        },
        query: {
          userId: objectUserId,
          date: { $gte: start, $lt: end }
        }
      }
    );

    // Merge map-reduce result into summary
    result1.forEach(doc => {
      summary1[doc._id] = +doc.value.toFixed(2);
    });
  }
    res.json({ year, currencyType, summary });

  } catch (error) {
    console.error('Error calculating summary:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

//update transactions
app.post('/update', async (req, res) => {
  try {
    const { id,selectedCategory, ...updatedData } = req.body; 
    delete updatedData._id;
    delete updatedData.userId;
    if (updatedData.date) {
      updatedData.date = new Date(updatedData.date); // Convert 'date' to Date object
    }
    if (updatedData.updatedAt) {
      updatedData.updatedAt = new Date(updatedData.updatedAt); // Convert 'updatedAt' to Date object
    }
    if (updatedData.createdAt) {
      updatedData.createdAt = new Date(updatedData.createdAt); // Convert 'createdAt' to Date object
    }
    const objectUserId = new Types.ObjectId(id); // Convert string id to ObjectId
    const collection = mongoose.connection.collection(selectedCategory);
    const updatedTransaction = await collection.updateOne(
      {  _id:objectUserId}, 
      { $set: updatedData }
    );
    if (updatedTransaction) {
      res.status(200).json({ message: 'Transaction updated successfully!', updatedTransaction });
    } else {
      res.status(404).json({ error: 'Transaction not found' });
    }
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).json({ error: 'Something went wrong while updating!' });
  }
});

//delete transactions
app.post('/delete', async (req, res) => {
  try {
    const { id, selectedCategory} = req.body;

    if (!id || !selectedCategory) {
      return res.status(400).json({ error: 'Transaction ID and category are required' });
    }
    const objectUserId = new Types.ObjectId(id);
    const collection = mongoose.connection.collection(selectedCategory);
    // Delete the transaction based on collection name and ID
    const deletedTransaction = await collection.findOneAndDelete({ _id: objectUserId });
    if (deletedTransaction) {
      res.status(200).json({ message: 'Transaction deleted successfully!' });
    } else {
      res.status(404).json({ error: 'Transaction not found' });
    }
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ error: 'Something went wrong while deleting!' });
  }
});

// Signup Route
app.post('/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Encrypt password before saving
    const salt = await bcrypt.genSalt(10);  // Generate salt with 10 rounds
    const hashedPassword = await bcrypt.hash(password, salt); // Hash the password with the salt

    // Manually setting createdAt and updatedAt fields
    const createdAt = new Date();
    const updatedAt = createdAt; // Initially set updatedAt to the same value as createdAt

    const user = new User({
      firstName, 
      lastName, 
      email, 
      password: hashedPassword, 
      createdAt: createdAt, // Manually setting createdAt
      updatedAt: updatedAt  // Manually setting updatedAt
    });

    await user.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Email already exists or invalid data" });
  }
});

// Login Route
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }
    // Compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email }, // Payload
      process.env.JWT_SECRET // Secret key stored securely in .env file
    );

    // Send the token as response
    res.json({ message: 'Login successful', token, userId: user._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Reset Password Route 
app.post('/reset-password', async (req, res) => {
  const { email, currentPassword, newPassword } = req.body;

  if (!email || !currentPassword || !newPassword) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify the current password
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // Update the user's password
    user.password = hashedNewPassword;

    // Update the updatedAt field when the password is updated
    user.updatedAt = new Date(); // Set the updatedAt field to the current time

    await user.save();

    // Respond with success message
    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

app.post('/monthly-summary', async (req, res) => {
  const { userId, year, month, currencyType } = req.body; // Receive year, month, currency
const objectUserId = new mongoose.Types.ObjectId(userId);

    // Construct date range based on the year and month
    const startDate = new Date(year, month - 1, 1); // Start of the month
    const endDate = new Date(year, month, 0); // End of the month

const collections = ['income', 'expense', 'investment'];
const result = {};
try {
  for (const name of collections) {
    const collection = mongoose.connection.collection(name);

    const summary = await collection.aggregate([
      {
        $match: {
          userId: objectUserId,
          currencyType: currencyType,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: "$category", // group by subcategory
          totalAmount: { $sum: "$amount" }
        }
      },
      {
        $project: {
          _id: 0,
          subcategory: "$_id",
          totalAmount: 1
        }
      }
    ]).toArray();

    result[name] = summary; // assign results by collection name
  }

  res.json({
    status: "success",
    data: result
  });

} catch (err) {
  console.error("Error fetching monthly summary:", err);
  res.status(500).json({ status: "error", message: err.message });
}
});

app.post('/add', async (req, res) => {
  try {
    const { type, category, amount, currencyType, paymentMethod, date, notes, userId } = req.body;
    // Validate required fields
    if (!type || !category || !amount || !currencyType || !paymentMethod || !date || !userId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Convert to proper ObjectId
    const objectUserId = new Types.ObjectId(userId);
    
    // Get the appropriate collection based on transaction type
    const collection = mongoose.connection.collection(type.toLowerCase());
    
    // Create new transaction document
    const newTransaction = {
      userId: objectUserId,
      category,
      amount: parseFloat(amount),
      currencyType,
      paymentMethod,
      date: new Date(date),
      notes,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Insert into the database
    const result = await collection.insertOne(newTransaction);
    
    if (result.insertedId) {
      res.status(201).json({ 
        message: 'Transaction added successfully!',
        transaction: {
          _id: result.insertedId,
          ...newTransaction
        }
      });
    } else {
      res.status(500).json({ error: 'Failed to add transaction' });
    }
  } catch (error) {
    console.error('Error adding transaction:', error);
    res.status(500).json({ 
      error: 'Something went wrong while adding transaction!',
      details: error.message
    });
  }
});

// Start Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
