const User=require("../models/userModel");
const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
require("dotenv").config();

exports.registerUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const saltRounds = 10;
    let pass=password.toString();
    const hashedPassword = await bcrypt.hash(pass, saltRounds);
    await User.create({ username, password: hashedPassword });
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    let pass=password.toString()
    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }
    //  Generate JWT Token
    const token = jwt.sign(
      { userId: user._id, username: user.username }, // payload
      process.env.JWT_SECRET, // secret key
      { expiresIn: "1h" } // validity
    );
    //  Store token in HTTP-only cookie
    res.cookie("authToken", token, {
      httpOnly: true, // Cannot be accessed by JavaScript in browser 
    });

    
    res.json({ message: "Login successful" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
