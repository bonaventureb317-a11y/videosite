const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  watchedVideos: { type: Number, default: 0 },
  dataUsedMB: { type: Number, default: 0 }
});
exports.userSchema = userSchema;
