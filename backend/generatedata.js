//To generate fake data for database using javascript script

const mongoose = require('mongoose');
const faker = require('faker');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

//.env file has connection string to mongodb database
const mongoURI = process.env.MONGODB_URI;

// user data model
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String, // Password will be hashed
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'users' }); // Collection name is "users"

const incomeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Correct reference to the 'User' model
  category: String,
  amount: Number,
  currencyType: String,
  date: Date,
  paymentMethod: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'income' }); // Collection name is "income"

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Correct reference to the 'User' model
  category: String,
  amount: Number,
  currencyType: String,
  date: Date,
  paymentMethod: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'expense' }); // Collection name is "expense"

const investmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Correct reference to the 'User' model
  category: String,
  amount: Number,
  currencyType: String,
  date: Date,
  paymentMethod: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'investment' }); // Collection name is "investment"

const User = mongoose.model('User', userSchema);
const Income = mongoose.model('Income', incomeSchema);
const Expense = mongoose.model('Expense', expenseSchema);
const Investment = mongoose.model('Investment', investmentSchema);

// Categories, payment methods, and currency types
const incomeCategories = ['Salary', 'Freelance', 'Bonus', 'Interest', 'Other'];
const expenseCategories = ['Rent', 'Utilities', 'Groceries', 'Transportation', 'Insurance', 'Entertainment', 'Other'];
const investmentCategories = ['Stocks', 'Bonds', 'Real Estate', 'Cryptocurrency', 'Mutual Funds', 'Other'];
const paymentMethods = ['Credit Card', 'Bank Transfer', 'PayPal', 'Debit Card', 'Apple Pay', 'Google Pay', 'Venmo', 'Stripe', 'Payoneer', 'Amazon Pay', 'Alipay', 'WeChat Pay', 'Samsung Pay', 'Zelle', 'Western Union', 'Cash', 'Gift Cards', 'Check', 'Money Order', 'Bank Draft', 'Direct Deposit', 'Square', 'Cryptocurrency', 'Other'];
const currencyTypes = ['USD', 'EUR', 'INR', 'GBP', 'AUD', 'CAD', 'JPY', 'CNY', 'RUB', 'MXN', 'INR'];

const generateRandomData = async () => {
  // Generate users
  const users = [];
  for (let i = 0; i < 10; i++) {
    const email = faker.internet.email();  // Generate a random email
    let user = await User.findOne({ email });
    if (!user) {
      const hashedPassword = await bcrypt.hash('dbms2@2388', 10);  // Hash the password before saving
      user = new User({
        firstName: faker.name.firstName(),
        lastName: faker.name.lastName(),
        email: email,
        password: hashedPassword, // Store hashed password
      });
      user = await user.save();
    }
    users.push(user); // Add to the array
  }

  // Generate data for income, expense, and investment for each user
  for (const user of users) {
    for (let i = 0; i < 20; i++) {
      const randomCategoryIncome = incomeCategories[faker.random.number(incomeCategories.length - 1)];
      const randomCategoryExpense = expenseCategories[faker.random.number(expenseCategories.length - 1)];
      const randomCategoryInvestment = investmentCategories[faker.random.number(investmentCategories.length - 1)];

      const randomPaymentMethod = paymentMethods[faker.random.number(paymentMethods.length - 1)];
      const randomCurrency = currencyTypes[faker.random.number(currencyTypes.length - 1)];
      const randomAmount = faker.random.number({ min: 100, max: 5000 });
      const randomDate = faker.date.past();
      const randomNote = faker.lorem.sentence();

      // Set createdAt and updatedAt to be the same
      const createdAt = randomDate;
      const updatedAt = randomDate;  

      // Income data
      const income = new Income({
        userId: user._id,
        category: randomCategoryIncome,
        amount: randomAmount,
        currencyType: randomCurrency,
        date: randomDate,
        paymentMethod: randomPaymentMethod,
        notes: randomNote,
        createdAt: createdAt,
        updatedAt: updatedAt,  
      });
      await income.save();

      // Expense data
      const expense = new Expense({
        userId: user._id,
        category: randomCategoryExpense,
        amount: randomAmount,
        currencyType: randomCurrency,
        date: randomDate,
        paymentMethod: randomPaymentMethod,
        notes: randomNote,
        createdAt: createdAt,
        updatedAt: updatedAt,  // Ensure updatedAt is the same as createdAt
      });
      await expense.save();

      // Investment data
      const investment = new Investment({
        userId: user._id,
        category: randomCategoryInvestment,
        amount: randomAmount,
        currencyType: randomCurrency,
        date: randomDate,
        paymentMethod: randomPaymentMethod,
        notes: randomNote,
        createdAt: createdAt,
        updatedAt: updatedAt,  // Ensure updatedAt is the same as createdAt
      });
      await investment.save();
    }
  }

  console.log('Data generated successfully');
};

// Connect to MongoDB and generate the data
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');
    await generateRandomData();
    mongoose.disconnect();
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });
