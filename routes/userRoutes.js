const express = require("express");
const { registerUser, loginUser } = require("../controller/userController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Registration
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

router.get("/profile", authMiddleware, (req, res) => {
  res.json({ message: `Welcome ${req.user.username}` });
});

module.exports = router;