require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('🟢 Successfully connected to MongoDB Atlas!'))
  .catch((err) => console.error('🔴 Failed to connect to MongoDB:', err));

// ==========================================
// 2. THE BLUEPRINT (Mongoose Schema & Model)
// ==========================================
const roomSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  roomName: { type: String, required: true },
  feedbacks: [{ type: String }] // This is an array that will hold all the text comments
});

const Room = mongoose.model('Room', roomSchema);

// ==========================================
// 3. THE ROUTES (The Waiter's Instructions)
// ==========================================

// ROUTE A: GET (Read) - Used by the Dashboard to load the room's data
app.get('/api/room/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    
    // Search the database for a document with this exact roomId
    const room = await Room.findOne({ roomId: roomId });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // If found, send the room data back to React
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
});

// ROUTE B: POST (Write) - Used by the FeedbackInput page to submit a comment
app.post('/api/feedback/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const { roomName, feedbackText } = req.body; // Data sent from React

    // 1. Check if the room already exists in the database
    let room = await Room.findOne({ roomId: roomId });

    // 2. If it doesn't exist yet, create it!
    if (!room) {
      room = new Room({
        roomId: roomId,
        roomName: roomName || 'Unnamed Room',
        feedbacks: []
      });
    }

    // 3. Push the new feedback string into the array
    room.feedbacks.push(feedbackText);

    // 4. Save the updated document to MongoDB Atlas
    await room.save();

    res.json({ message: 'Feedback saved successfully!', room });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to save feedback', error });
  }
});

// Turn the server on
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});