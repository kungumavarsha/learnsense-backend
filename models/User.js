const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  learningLevel: { type: String, default: 'Beginner' },
  progress: {
    type: Map,
    of: Number,
    default: () => ({
      frontend: 0,
      mern: 0,
      uiux: 0,
      python: 0,
      java: 0
    })
  },
  completedTopics: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
