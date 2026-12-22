const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  let user;

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    user = await User.findById(decoded.id).select("-password");
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }

  if (!user) {
    return res.status(401).json({ message: "Not authorized, user not found" });
  }

  req.user = user;
  next();
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" });
  }
};

const company = (req, res, next) => {
  if (req.user && req.user.isCompany) {
    next();
  } else {
    res.status(403).json({ message: "Not authorized personnel" });
  }
};

module.exports = { protect, admin, company };
