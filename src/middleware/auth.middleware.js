import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const createToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const authenticatedUser = await User.findById(decoded.userId).select("_id name email");
    if (!authenticatedUser) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    // Keep both forms so all controllers can use whichever is convenient.
    req.userId = authenticatedUser._id.toString();
    req.user = authenticatedUser;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

export default authMiddleware;
