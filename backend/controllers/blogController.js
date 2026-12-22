const mongoose = require("mongoose");
const Blog = require("../models/Blog");
const User = require("../models/User");

const createBlog = async (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    res.status(400);
    throw new Error("Please fill all the fields");
  }

  const blog = await Blog.create({
    author: req.user.name,
    title,
    body,
  });

  res.status(201).json(blog);
};

const getBlogById = async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return res.status(404).json({
      message: "Blog not found",
    });
  }

  if (req.user.isAdmin) {
    return res.status(200).json(blog);
  }

  const hasUnlocked = req.user.unlockedBlogs.some(
    (blogId) => blogId.toString() === blog._id.toString(),
  );

  if (!hasUnlocked) {
    return res.status(403).json({
      message: "You have not unlocked this blog",
    });
  }

  return res.status(200).json(blog);
};

const getAllBlogs = async (req, res) => {
  const blogs = await Blog.find({}).sort({ publishDate: -1 }).lean();

  // Never expose the full body in the public list; send a short preview only.
  const safeBlogs = blogs.map(({ body, ...rest }) => ({
    ...rest,
    excerpt: body.slice(0, 95),
    hasMore: body.length > 95,
  }));

  res.status(200).json(safeBlogs);
};

const getUnlockedBlogs = async (req, res) => {
  try {
    const unlockedBlogs = req.user.unlockedBlogs.map((blogId) =>
      blogId.toString(),
    );

    res.status(200).json(unlockedBlogs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get unlocked blogs",
      error: error.message,
    });
  }
};

// Runs BEFORE the x402 payment middleware so users are never charged for a
// missing blog or one they already own.
const validateUnlock = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const blog = await Blog.findById(req.params.id).select("_id");

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const alreadyUnlocked = req.user.unlockedBlogs.some(
      (blogId) => blogId.toString() === blog._id.toString(),
    );

    if (alreadyUnlocked) {
      return res.status(400).json({ message: "Blog already unlocked" });
    }

    req.blogId = blog._id;
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const unlockBlog = async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $addToSet: { unlockedBlogs: req.params.id } },
  );

  return res.status(200).json({
    message: "Blog unlocked successfully",
  });
};

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  getUnlockedBlogs,
  unlockBlog,
  validateUnlock,
};
