const jwt = require('jsonwebtoken');
const User = require("../models/User");

exports.checkToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Access Denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid Token" });
  }
};
exports.getAllReturns = (req, res) => {
  // dummy response for now
  res.json({
    message: "Admin returns route working",
    admin: req.user,
  });
};


exports.checkAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Admin Only Access" });
  }
  next();
};
exports.authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user; // user object => { id: ..., email: ... }
    next();
  });
};

exports.getAdminProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Set by checkToken middleware
    const admin = await User.findById(userId).select("name email role");

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Not an admin." });
    }

    res.json({ admin });
  } catch (err) {
    console.error("Error fetching admin profile:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
