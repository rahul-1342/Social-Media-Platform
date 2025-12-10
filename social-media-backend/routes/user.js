import express from "express";
import User from "../models/userModel.js";

const router = express.Router();

// Signup endpoint
router.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, username, password } = req.body;

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const newUser = new User({ firstName, lastName, username, password });
    await newUser.save();

    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Login endpoint
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    res.status(200).json({ message: "Login successful", data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Fetch all users
router.get("/fetchUsers", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Follow / Unfollow
router.post("/follow", async (req, res) => {
  const { userId, followerId } = req.body;

  if (!userId || !followerId)
    return res.status(400).json({ msg: "Missing required fields" });

  if (userId === followerId)
    return res.status(400).json({ msg: "You can't follow yourself" });

  try {
    const user = await User.findById(userId);          // logged in user
    const target = await User.findById(followerId);    // user to follow/unfollow

    if (!user || !target)
      return res.status(404).json({ msg: "User not found" });

    // already following?
    const isFollowing = user.following.includes(followerId);

    if (isFollowing) {
      // unfollow
      user.following.pull(followerId);
      target.followers.pull(userId);
    } else {
      // follow
      user.following.push(followerId);
      target.followers.push(userId);
    }

    await user.save();
    await target.save();

    res.status(200).json({
      msg: isFollowing ? "Unfollowed" : "Followed",
      following: user.following,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// Random users (5 suggestions)
// Get random users (excluding logged-in user)
// routes/user.js

// Get random users (people you may know)
// 🔥 Get 5 random users (People You May Know)
router.get("/followers/random/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    const users = await User.find({ _id: { $ne: userId } });

    // Shuffle
    const random = users.sort(() => 0.5 - Math.random()).slice(0, 5);

    res.json(random);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
});




export default router;
