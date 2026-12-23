const User = require("../models/User");
const Assignment = require("../models/Assignment");
const Task = require("../models/Task");
const generateToken = require("../config/jwt");
const { UNLOCK_PRICE } = require("../config/pricing");

const registerUser = async (req, res) => {
  const { name, email, password, isCompany } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please fill all the fields");
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("User already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    isCompany,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isCompany: user.isCompany,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error("Failed to create user");
  }
};

const authUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      isCompany: user.isCompany,
      token: generateToken(user._id),
      loggedIn: true,
    });
  } else {
    res.status(401);
    throw new Error("Invalid email or password");
  }
};

const getCompanyNames = async (req, res) => {
  try {
    const companies = await User.find({ isCompany: true }, { name: 1, _id: 1 });

    return res.status(200).json(companies);
  } catch (error) {
    console.error("GET COMPANY NAMES ERROR:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

const round = (n) => Number(n.toFixed(6));

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  isCompany: user.isCompany,
});

const buildStats = async (user) => {
  if (user.isCompany) {
    const [totals] = await Task.aggregate([
      { $match: { company: user._id } },
      {
        $group: {
          _id: null,
          tasksCreated: { $sum: 1 },
          unlocksDelivered: { $sum: "$unlocksUsed" },
          budgetFunded: { $sum: "$amount" },
        },
      },
    ]);

    return {
      tasksCreated: totals?.tasksCreated || 0,
      unlocksDelivered: totals?.unlocksDelivered || 0,
      budgetFunded: round(totals?.budgetFunded || 0),
    };
  }

  // An article is unlocked either by paying or by completing a task, so the
  // paid ones are exactly the unlocked articles without a completed task.
  const completed = await Assignment.find({
    user: user._id,
    status: "completed",
  }).select("blog");

  const taskBlogIds = new Set(completed.map((a) => a.blog.toString()));
  const unlockedIds = [...new Set(user.unlockedBlogs.map(String))];
  const viaTasks = unlockedIds.filter((id) => taskBlogIds.has(id)).length;
  const paid = unlockedIds.length - viaTasks;

  return {
    articlesUnlocked: unlockedIds.length,
    articlesPaid: paid,
    articlesViaTasks: viaTasks,
    totalPaid: round(paid * UNLOCK_PRICE),
    tasksCompleted: completed.length,
  };
};

const getProfile = async (req, res) => {
  try {
    return res.status(200).json({
      ...publicUser(req.user),
      stats: await buildStats(req.user),
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;

    const fields = { name, email, currentPassword, newPassword };
    for (const [field, value] of Object.entries(fields)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({ message: `Invalid ${field}` });
      }
    }

    const user = await User.findById(req.user._id);

    const nextName = name === undefined ? user.name : name.trim();
    const nextEmail = email === undefined ? user.email : email.trim();

    if (!nextName) {
      return res.status(400).json({ message: "Name cannot be empty" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const emailChanged = nextEmail !== user.email;
    const passwordChanged = newPassword !== undefined && newPassword !== "";

    // Changing credentials requires proving who you are again
    if (emailChanged || passwordChanged) {
      if (!currentPassword || !(await user.matchPassword(currentPassword))) {
        return res.status(401).json({
          message: "Your current password is incorrect",
        });
      }
    }

    if (passwordChanged && newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters",
      });
    }

    if (emailChanged && (await User.exists({ email: nextEmail }))) {
      return res.status(400).json({ message: "That email is already in use" });
    }

    user.name = nextName;
    user.email = nextEmail;
    if (passwordChanged) user.password = newPassword; // hashed by the pre-save hook

    await user.save();

    return res.status(200).json(publicUser(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "That email is already in use" });
    }
    console.error("UPDATE PROFILE ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  authUser,
  getCompanyNames,
  getProfile,
  updateProfile,
};

