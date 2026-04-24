import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import asyncHandler from "../utils/async-handler.js";
import { registerSchema, loginSchema, validateBody } from "../utils/validation.js";
import { createToken } from "../middleware/auth.middleware.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = validateBody(registerSchema, req.body);

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const token = createToken({
    userId: user._id,
    email: user.email,
  });

  return res.status(201).json({
    message: "User registered successfully",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validateBody(loginSchema, req.body);

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = createToken({
    userId: user._id,
    email: user.email,
  });

  return res.status(200).json({
    message: "Login successful",
    token,
  });
});
