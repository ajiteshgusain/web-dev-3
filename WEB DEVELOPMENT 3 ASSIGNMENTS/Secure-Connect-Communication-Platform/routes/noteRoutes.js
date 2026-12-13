const express = require('express');
const Note = require('../models/Note');
const appEvents = require('../events/appEvents');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all Notes API routes with JWT authentication
router.use(verifyToken);

// POST /api/notes - Create a personal note
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id,
    });

    appEvents.emit('note:created', {
      noteId: note._id,
      title: note.title,
      owner: req.user.id,
    });

    // Matches Fig 2 response format
    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating note', error: error.message });
  }
});

// GET /api/notes - Get all notes belonging to the authenticated user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching notes', error: error.message });
  }
});

// GET /api/notes/:id - Get a single note (owner or admin)
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: not the note owner' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching note', error: error.message });
  }
});

// PUT /api/notes/:id - Update a personal note (owner only)
router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied: only the owner can update this note' });
    }

    const { title, content } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    const updatedNote = await note.save();

    appEvents.emit('note:updated', {
      noteId: updatedNote._id,
      owner: req.user.id,
    });

    return res.status(200).json(updatedNote);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating note', error: error.message });
  }
});

// DELETE /api/notes/:id - Delete a note (owner or admin via RBAC)
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }

    await note.deleteOne();

    appEvents.emit('note:deleted', {
      noteId: req.params.id,
      deletedBy: req.user.id,
    });

    return res.status(200).json({ message: 'Note deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting note', error: error.message });
  }
});

module.exports = router;
