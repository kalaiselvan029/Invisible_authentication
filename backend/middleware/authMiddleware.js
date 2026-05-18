// Placeholder middleware if you want to add JWT auth later
module.exports = (req, res, next) => {
  // Example: Check auth header
  // const token = req.headers['authorization'];
  // Verify token here...
  next();
};
