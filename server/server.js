const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const returnRoutes = require("./routes/returnRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // to parse JSON body

// Routes
app.use("/api/auth", authRoutes);         // login, register
app.use("/api/admin", adminRoutes);       // protected admin-only routes
app.use("/api/returns", returnRoutes);    // return creation/view/update

// Root route
app.get("/", (req, res) => {
  res.send("🚀 Reloop Backend is Live!");
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("✅ MongoDB connected");
  app.listen(process.env.PORT || 5000, () => {
    console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
  });
})
.catch((err) => {
  console.error("❌ MongoDB connection error:", err);
});
// mongoose.connect(process.env.MONGO_R_URI, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// })
//   .then(() => console.log("✅ Connected to Akshita's DB"))
//   .catch(err => console.error("❌ DB connection error", err));