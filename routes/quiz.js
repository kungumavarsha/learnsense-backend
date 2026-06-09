const express = require('express');
const axios = require('axios');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const router = express.Router();

router.post('/submit', async (req, res) => {
  try {
    const { userId, score, totalQuestions, timeTaken, correctAnswers, incorrectAnswers, topic } = req.body;

    // Fetch previous quizzes to pass to AI for trend
    const pastQuizzes = await Quiz.find({ userId }).sort({ createdAt: -1 }).limit(3);
    const attempts = pastQuizzes.length + 1;
    const accuracy = (correctAnswers / totalQuestions) * 100;

    // Call ML Model
    const mlResponse = await axios.post('https://learnsense-mlmodel.onrender.com/analyze', {
      score,
      attempts,
      timeTaken,
      accuracy,
      topic,
      pastScores: pastQuizzes.map(q => q.score)
    });

    const aiInsights = mlResponse.data;

    const newQuiz = new Quiz({
      userId,
      score,
      totalQuestions,
      timeTaken,
      correctAnswers,
      incorrectAnswers,
      topic,
      accuracy,
      aiInsights
    });

    await newQuiz.save();

    // Update User Level and Progress
    const parts = topic.split('_');
    const courseId = parts[0];
    const topicId = parts[1];
    
    const user = await User.findById(userId);
    if (user) {
      // Add topic to completed topics if not already there
      if (topicId && !user.completedTopics.includes(topicId)) {
        user.completedTopics.push(topicId);
        
        // Update course progress percentage
        const currentProgress = user.progress.get(courseId) || 0;
        const newProgress = Math.min(currentProgress + 20, 100);
        user.progress.set(courseId, newProgress);
      }
      
      user.learningLevel = aiInsights.learningLevel;
      await user.save();
      
      return res.json({ quiz: newQuiz, user: { id: user.id, name: user.name, email: user.email, level: user.learningLevel, progress: user.progress, completedTopics: user.completedTopics } });
    }

    res.json({ quiz: newQuiz });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/history/:userId', async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
