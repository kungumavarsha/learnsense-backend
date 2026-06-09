const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  timeTaken: { type: Number, required: true }, // in seconds
  correctAnswers: { type: Number, required: true },
  incorrectAnswers: { type: Number, required: true },
  topic: { type: String, required: true },
  accuracy: { type: Number },
  aiInsights: {
    learningLevel: String,
    weakAreas: [String],
    trend: String,
    suggestions: [String]
  }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', QuizSchema);
