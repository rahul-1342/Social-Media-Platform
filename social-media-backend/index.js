import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import postRoutes from "./routes/post.js";
import userRoutes from "./routes/user.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

mongoose
  .connect("mongodb://localhost:27017/social-media")
  .then(() => console.log("MongoDB connected"))
  .catch(console.error);

app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);

app.use("/api/profile",userRoutes);


app.listen(5000, () => console.log("Server running on port 5000"));
