require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const { app } = require('./app');
const { userSchema } = require('./userSchema');

app.use(cors());
app.use(express.json()); 
mongoose.connect(process.env.MONGO_URI)
.then(() =>console.log("MongoDB connected"))
.catch(err =>console.log(err));

const User = mongoose.model("User", userSchema);
const videoSchema = new mongoose.Schema({
  title: String,
  filename: String,
  thumbnail: String,
  views: { type: Number, default: 0 }
});

const Video = mongoose.model("Video", videoSchema);

app.use(express.static(path.join(__dirname, 'frontend'))); 
app.use('/videos', express.static(path.join(__dirname, 'videos'))); 
app.use('/thumbnails', express.static(path.join(__dirname, 'thumbnails'))); 
app.use('/ads', express.static(path.join(__dirname, 'ads'))); 

app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ message: "Username exists" });

    const hashed = await bcrypt.hash(password, 10); 
    const user = new User({ username, password: hashed });
    await user.save();

    res.json({ message: "User registered" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "Invalid username" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    res.json({ message: "Login success", username: user.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/videos", async (req, res) => {
  try {
    const videos = await Video.find({});
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/video/:id/view", async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "Video not found" });

    video.views += 1;
    await video.save();

    const { username } = req.body; 
    if (username) {
      const user = await User.findOne({ username });
      if (user) {
        user.watchedVideos += 1;
        await user.save();
      }
    }

    res.json({ message: "View counted", views: video.views });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
})
app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find({}).select('-password'); 
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/admin/videos", async (req, res) => {
  try {
    const videos = await Video.find({});
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/admin/video/add", async (req, res) => {
  const { title, filename, thumbnail } = req.body;
  try {
    const video = new Video({ title, filename, thumbnail });
    await video.save();
    res.json({ message: "Video added" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

