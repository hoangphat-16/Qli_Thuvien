module.exports = {
  port: process.env.PORT || 3000,
  mongoURI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/librarydb_full',
  jwtSecret: process.env.JWT_SECRET || 'change_this_secret',
  loanDueDays: 0.001,
  finePerDay: 5000
};
