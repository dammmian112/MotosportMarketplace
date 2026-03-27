const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

// Pobierz wszystkie powiadomienia użytkownika
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Błąd pobierania powiadomień:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Pobierz liczbę nieprzeczytanych powiadomień
router.get('/unread-count', auth, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ 
      userId: req.user.userId, 
      isRead: false 
    });
    
    res.json({ success: true, count });
  } catch (error) {
    console.error('Błąd pobierania liczby powiadomień:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Oznacz powiadomienie jako przeczytane
router.put('/:notificationId/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.notificationId, userId: req.user.userId },
      { isRead: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Powiadomienie nie zostało znalezione' });
    }
    
    // Aktualizuj licznik nieprzeczytanych przez SSE
    const sseFunctions = req.app.locals.sseFunctions;
    if (sseFunctions && sseFunctions.updateUnreadCountSSE) {
      sseFunctions.updateUnreadCountSSE(req.user.userId);
    }
    
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Błąd oznaczania powiadomienia jako przeczytane:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Oznacz wszystkie powiadomienia jako przeczytane
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.userId, isRead: false },
      { isRead: true }
    );
    
    // Aktualizuj licznik nieprzeczytanych przez SSE
    const sseFunctions = req.app.locals.sseFunctions;
    if (sseFunctions && sseFunctions.updateUnreadCountSSE) {
      sseFunctions.updateUnreadCountSSE(req.user.userId);
    }
    
    res.json({ success: true, message: 'Wszystkie powiadomienia oznaczone jako przeczytane' });
  } catch (error) {
    console.error('Błąd oznaczania wszystkich powiadomień:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Usuń powiadomienie
router.delete('/:notificationId', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.notificationId,
      userId: req.user.userId
    });
    
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Powiadomienie nie zostało znalezione' });
    }
    
    // Aktualizuj licznik nieprzeczytanych przez SSE
    const sseFunctions = req.app.locals.sseFunctions;
    if (sseFunctions && sseFunctions.updateUnreadCountSSE) {
      sseFunctions.updateUnreadCountSSE(req.user.userId);
    }
    
    res.json({ success: true, message: 'Powiadomienie zostało usunięte' });
  } catch (error) {
    console.error('Błąd usuwania powiadomienia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

module.exports = router;
