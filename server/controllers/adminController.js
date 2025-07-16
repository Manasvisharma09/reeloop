const express = require('express');
const router = express.Router();
const { checkToken, checkAdmin, getAllReturns } = require('../middlewares/auth');
const { updateReturnStatus } = require('../controllers/adminController');
// const User = require("../models/User"); // 👈 use User instead of Admin

// const getAdminProfile = async (req, res) => {
//   try {
//     const userId = req.user.id; // Set by checkToken middleware
//     const admin = await User.findById(userId).select("name email role");

//     if (!admin || admin.role !== "admin") {
//       return res.status(403).json({ message: "Access denied. Not an admin." });
//     }

//     res.json({ admin });
//   } catch (err) {
//     console.error("Error fetching admin profile:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// };
router.get('/returns', checkToken, checkAdmin, getAllReturns);
router.patch('/returns/:id/status', checkToken, checkAdmin, updateReturnStatus);

module.exports = router;
