const { checkGoogleFormResponse } = require("../middlewares/response");
const Assignment = require("../models/Assignment");
const Task = require("../models/Task");
const Blog = require("../models/Blog");
const User = require("../models/User");
const crypto = require("crypto");

const { UNLOCK_PRICE } = require("../config/pricing");

const createTask = async (req, res) => {
  try {
    const { title, description, formUrl, responseSheetId, amount } = req.body;

    if (!title || !description || !formUrl || !responseSheetId || !amount) {
      return res.status(400).json({
        message: "Please fill all the fields",
      });
    }

    const amountNumber = Number(amount);

    if (amountNumber <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    const unlocksAvailable = Math.floor(amountNumber / UNLOCK_PRICE);

    const task = await Task.create({
      title,
      company: req.user._id,
      description,
      formUrl,
      responseSheetId,
      amount: amountNumber,
      unlocksAvailable,
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error("CREATE TASK ERROR:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      company: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json(tasks);
  } catch (error) {
    console.error("GET TASKS ERROR:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (req.user.isCompany) {
      if (task.company.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "Not authorized to view this task",
        });
      }
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error("GET TASK ERROR:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

const getRandomTask = async (req, res) => {
  try {
    const { blogId } = req.query;

    if (!blogId) {
      return res.status(400).json({
        message: "Blog ID is required",
      });
    }

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }
    // A task only makes sense for an article the user still has to unlock;
    // this also keeps "paid" and "task" unlocks disjoint for profile stats.
    const alreadyUnlocked = req.user.unlockedBlogs.some(
      (id) => id.toString() === blogId.toString(),
    );

    if (alreadyUnlocked) {
      return res.status(400).json({
        message: "You have already unlocked this article",
      });
    }

    // Check if user already has an active assignment
    const existingAssignment = await Assignment.findOne({
      user: req.user._id,
      status: "assigned",
      expiresAt: { $gt: new Date() },
      blog: blogId,
    });

    if (existingAssignment) {
      const task = await Task.findById(existingAssignment.task);

      if (task) {
        return res.status(200).json({
          task,
          assignmentId: existingAssignment._id,
          verificationCode: existingAssignment.verificationCode,
        });
      }
    }

    // Find an available random task
    // Never hand a user a task they've already been assigned/completed
    const usedTaskIds = await Assignment.distinct("task", {
      user: req.user._id,
    });

    const tasks = await Task.aggregate([
      {
        $match: {
          _id: { $nin: usedTaskIds },
          isActive: true,
          $expr: {
            $lt: ["$unlocksUsed", "$unlocksAvailable"],
          },
        },
      },
      {
        $sample: {
          size: 1,
        },
      },
    ]);

    if (tasks.length === 0) {
      return res.status(404).json({
        message: "No tasks available",
      });
    }

    // Generate unique verification code
    const verificationCode =
      "RQ-" + crypto.randomBytes(4).toString("hex").toUpperCase();

    // Create assignment
    const assignment = await Assignment.create({
      user: req.user._id,
      task: tasks[0]._id,
      verificationCode,
      blog: blogId,
    });

    return res.status(200).json({
      task: tasks[0],
      assignmentId: assignment._id,
      verificationCode,
    });
  } catch (error) {
    console.error("GET RANDOM TASK ERROR:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

const verifyTask = async (req, res) => {
  try {
    const { assignmentId } = req.body;

    if (!assignmentId) {
      return res.status(400).json({
        message: "Assignment ID is required",
      });
    }

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      user: req.user._id,
    }).populate("task");

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    if (assignment.status === "completed") {
      return res.status(400).json({
        message: "Task already completed",
      });
    }

    if (assignment.status === "expired") {
      return res.status(400).json({
        message: "Task assignment has expired",
      });
    }

    if (assignment.expiresAt < new Date()) {
      assignment.status = "expired";
      await assignment.save();

      return res.status(400).json({
        message: "Task assignment has expired",
      });
    }

    const completed = await checkGoogleFormResponse(
      assignment.task,
      assignment.verificationCode,
    );

    if (!completed) {
      return res.status(400).json({
        message: "Task has not been completed yet",
      });
    }

    // Atomically claim the assignment so concurrent verify calls can't both pass
    const claimed = await Assignment.findOneAndUpdate(
      {
        _id: assignment._id,
        status: "assigned",
        expiresAt: { $gt: new Date() },
      },
      { status: "completed", completedAt: new Date() },
    );

    if (!claimed) {
      return res.status(400).json({
        message: "Task already completed or expired",
      });
    }

    // Atomically consume one sponsored unlock, only if any remain
    const task = await Task.findOneAndUpdate(
      {
        _id: assignment.task._id,
        isActive: true,
        $expr: { $lt: ["$unlocksUsed", "$unlocksAvailable"] },
      },
      { $inc: { unlocksUsed: 1 } },
      { new: true },
    );

    if (!task) {
      // Roll back the claim so the user can be given another task
      await Assignment.updateOne(
        { _id: assignment._id },
        { status: "assigned", $unset: { completedAt: "" } },
      );

      return res.status(409).json({
        message: "Task has no unlocks left",
      });
    }

    if (task.unlocksUsed >= task.unlocksAvailable) {
      await Task.updateOne({ _id: task._id }, { isActive: false });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { unlockedBlogs: assignment.blog } },
    );

    return res.status(200).json({
      message: "Assignment is valid",
    });
  } catch (error) {
    console.error("VERIFY TASK ERROR:", error);

    return res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  getRandomTask,
  verifyTask,
};
