import express from "express";
import multer from "multer";
import Post from "../models/postModel.js";
import path from "path";
import fs from "fs";

const router = express.Router();

// ==========================
// 🧩 Multer Setup for Uploads
// ==========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

// ==========================
// 🧱 1️⃣ Upload a new Post
// ==========================
router.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const { name, desc, userId } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No image or video file uploaded" });
    }

    const format = file.mimetype.startsWith("video/") ? "video" : "image";

    const newPost = new Post({
      userId,
      name,
      desc,
      imgPath: file.path,
      format,
    });

    const savedPost = await newPost.save();
    res.status(200).json({ message: "Post uploaded successfully", post: savedPost });
  } catch (err) {
    console.error("Error uploading post:", err);
    res.status(500).json({ message: "Server error while uploading post" });
  }
});

// ==========================
// 📥 2️⃣ Get all posts
// ==========================
// GET all posts of a user
router.get("/user/:id", async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.params.id }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});


// ==========================
// ❤️ 3️⃣ Like/Unlike Post
// ==========================
router.put("/like/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const liked = req.body.liked;
    post.liked = liked;
    post.likes = liked ? post.likes + 1 : post.likes - 1;
    await post.save();

    res.status(200).json({ message: "Post like status updated", post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update like" });
  }
});

// ==========================
// 🗑️ 4️⃣ Delete Post
// ==========================
router.delete("/delete/:id", async (req, res) => {
  try {
    const deletedPost = await Post.findByIdAndDelete(req.params.id);
    if (!deletedPost) return res.status(404).json({ message: "Post not found" });

    // remove image file
    if (deletedPost.imgPath && fs.existsSync(deletedPost.imgPath)) {
      fs.unlinkSync(deletedPost.imgPath);
    }

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ message: "Server error while deleting post" });
  }
});

// ==========================
// ✏️ 5️⃣ Edit Post
// ==========================
router.put("/edit/:id", async (req, res) => {
  try {
    const { desc } = req.body;
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { desc },
      { new: true }
    );

    if (!post) return res.status(404).json({ message: "Post not found" });
    res.status(200).json(post);
  } catch (err) {
    console.error("Error editing post:", err);
    res.status(500).json({ message: "Failed to edit post" });
  }
});

// ==========================
// 💬 6️⃣ Comment on Post
// ==========================
router.post("/comment/:id", async (req, res) => {
  try {
    const { username, text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({ username, text });
    await post.save();

    res.status(200).json({ message: "Comment added", comments: post.comments });
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ message: "Failed to add comment" });
  }
});

export default router;
