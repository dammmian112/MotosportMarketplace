const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Review = require('../models/Review');
const Event = require('../models/Event');
const Group = require('../models/Group');
const Post = require('../models/Post');
const ObservedItem = require('../models/ObservedItem');
const { notificationHelpers } = require('../utils/notificationHelpers');

// Konfiguracja multer dla uploadu zdjęć
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      req.fileValidationError = 'Tylko pliki obrazów (JPEG, JPG, PNG, GIF) są dozwolone!';
      cb(new Error('Tylko pliki obrazów są dozwolone!'), false);
    }
  }
});

// Upload zdjęcia profilowego
router.post('/upload-profile-image', auth, upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Nie wybrano pliku' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Użytkownik nie znaleziony' });
    }

    // Usuń stare zdjęcie jeśli istnieje
    if (user.profileImage && fs.existsSync(user.profileImage)) {
      fs.unlinkSync(user.profileImage);
    }

    user.profileImage = req.file.filename;
    await user.save();

    res.json({
      success: true,
      message: 'Zdjęcie profilowe zostało zaktualizowane',
      profileImage: user.profileImage
    });
  } catch (error) {
    console.error('Błąd uploadu zdjęcia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Aktualizacja ustawień powiadomień
router.put('/notifications', auth, async (req, res) => {
  try {
    const { messages, messageRequests, comments, events, confirmations, newListings, newEvents } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Użytkownik nie znaleziony' });
    }

    // Zaktualizuj wszystkie pola powiadomień
    user.notifications = {
      messages: messages !== undefined ? messages : user.notifications.messages,
      messageRequests: messageRequests !== undefined ? messageRequests : user.notifications.messageRequests,
      comments: comments !== undefined ? comments : user.notifications.comments,
      events: events !== undefined ? events : user.notifications.events,
      confirmations: confirmations !== undefined ? confirmations : user.notifications.confirmations,
      newListings: newListings !== undefined ? newListings : (user.notifications.newListings !== undefined ? user.notifications.newListings : true),
      newEvents: newEvents !== undefined ? newEvents : (user.notifications.newEvents !== undefined ? user.notifications.newEvents : true)
    };

    await user.save();

    res.json({
      success: true,
      message: 'Ustawienia powiadomień zostały zaktualizowane',
      notifications: user.notifications
    });
  } catch (error) {
    console.error('Błąd aktualizacji powiadomień:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Sprawdź czy użytkownik już ocenił innego użytkownika
router.get('/check-rating/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const raterId = req.user.userId;

    // Sprawdź czy użytkownik nie sprawdza samego siebie
    if (raterId === userId) {
      return res.status(400).json({ success: false, message: 'Nie możesz ocenić samego siebie' });
    }

    // Sprawdź czy użytkownik już ocenił tego użytkownika
    const existingRating = await Review.findOne({
      reviewer: raterId,
      reviewedUser: userId
    });

    res.json({
      success: true,
      hasRated: !!existingRating
    });
  } catch (error) {
    console.error('Błąd sprawdzania oceny:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Ocenianie użytkownika
router.post('/rate', auth, async (req, res) => {
  try {
    const { userId, rating } = req.body;
    const raterId = req.user.userId;

    // Sprawdź czy użytkownik nie ocenia samego siebie
    if (raterId === userId) {
      return res.status(400).json({ success: false, message: 'Nie możesz ocenić samego siebie' });
    }

    // Sprawdź czy ocena jest w prawidłowym zakresie
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Ocena musi być między 1 a 5' });
    }

    // Sprawdź czy użytkownik już ocenił tego użytkownika
    const existingRating = await Review.findOne({
      reviewer: raterId,
      reviewedUser: userId
    });

    if (existingRating) {
      // Aktualizuj istniejącą ocenę
      existingRating.rating = rating;
      await existingRating.save();
    } else {
      // Utwórz nową ocenę
      const newRating = new Review({
        reviewer: raterId,
        reviewedUser: userId,
        rating: rating,
        comment: 'Ocena użytkownika' // Domyślny komentarz
      });
      await newRating.save();
    }

    // Oblicz średnią ocenę użytkownika
    const allRatings = await Review.find({ reviewedUser: userId });
    const totalRating = allRatings.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / allRatings.length;

    // Zaktualizuj użytkownika
    const userToUpdate = await User.findById(userId);
    if (userToUpdate) {
      userToUpdate.rating = averageRating;
      userToUpdate.totalRatings = allRatings.length;
      await userToUpdate.save();
    }

    res.json({
      success: true,
      message: 'Ocena została dodana pomyślnie',
      newRating: averageRating,
      totalRatings: allRatings.length
    });
  } catch (error) {
    console.error('Błąd oceniania użytkownika:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Dodanie recenzji z komentarzem
router.post('/review', auth, async (req, res) => {
  try {
    const { reviewedUserId, rating, comment } = req.body;
    const reviewerId = req.user.userId;

    if (reviewerId === reviewedUserId) {
      return res.status(400).json({ success: false, message: 'Nie możesz ocenić samego siebie' });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Ocena musi być między 1 a 5' });
    }

    if (!comment || comment.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Komentarz musi mieć co najmniej 10 znaków' });
    }

    // Sprawdź czy już oceniłeś tego użytkownika
    const existingReview = await Review.findOne({
      reviewer: reviewerId,
      reviewedUser: reviewedUserId
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Już oceniłeś tego użytkownika' });
    }

    const review = new Review({
      reviewer: reviewerId,
      reviewedUser: reviewedUserId,
      rating,
      comment: comment.trim()
    });

    await review.save();

    // Aktualizuj średnią ocen użytkownika
    const reviews = await Review.find({ reviewedUser: reviewedUserId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await User.findByIdAndUpdate(reviewedUserId, {
      rating: Math.round(avgRating * 10) / 10,
      totalReviews: reviews.length
    });

    res.json({
      success: true,
      message: 'Recenzja została dodana',
      review
    });
  } catch (error) {
    console.error('Błąd dodawania recenzji:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Pobieranie recenzji użytkownika
router.get('/reviews/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId })
      .populate('reviewer', 'username firstName lastName profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (error) {
    console.error('Błąd pobierania recenzji:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Tworzenie wydarzenia
router.post('/events', auth, upload.single('image'), async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      locationName,
      address,
      lat,
      lng,
      category,
      maxParticipants,
      isPaid,
      price
    } = req.body;

    // Walidacja długości opisu
    if (description && description.length > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Opis jest za długi. Maksymalna długość to 10000 znaków.'
      });
    }

    const event = new Event({
      title: title || '',
      description: description || '',
      organizer: req.user.userId,
      date: new Date(date),
      location: {
        name: locationName || '',
        address: address || '',
        coordinates: {
          lat: lat ? parseFloat(lat) : 0,
          lng: lng ? parseFloat(lng) : 0
        }
      },
      category: category || 'meet',
      maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
      isPaid: isPaid === 'true' || isPaid === true,
      price: (isPaid === 'true' || isPaid === true) && price ? parseFloat(price) : 0,
      image: req.file ? req.file.filename : '',
      participants: [{ // Automatycznie dodaj organizatora jako uczestnika
        user: req.user.userId,
        joinedAt: new Date()
      }]
    });

    await event.save();

    // Utwórz powiadomienie o potwierdzeniu utworzenia wydarzenia i poinformuj użytkowników
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.eventCreateConfirmation(req.user.userId, title, sseFunctions);
    await notificationHelpers.newEventAlert(event, sseFunctions);

    res.json({
      success: true,
      message: 'Wydarzenie zostało utworzone',
      event
    });
  } catch (error) {
    console.error('Błąd tworzenia wydarzenia:', error);

    // Jeśli błąd walidacji Mongoose, zwróć bardziej szczegółowy komunikat
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message).join(', ');
      return res.status(400).json({
        success: false,
        message: `Błąd walidacji: ${errors}`
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Błąd serwera podczas tworzenia wydarzenia'
    });
  }
});

// Pobieranie wydarzeń
router.get('/events', async (req, res) => {
  try {
    const { category, status, search, date, location } = req.query;
    let query = {};

    if (category) query.category = category;
    if (status) query.status = status;

    // Przygotuj warunki dla $and
    const andConditions = [];

    // Dodaj wyszukiwanie w nazwie i opisie wydarzenia
    if (search && search.trim()) {
      andConditions.push({
        $or: [
          { title: { $regex: search.trim(), $options: 'i' } },
          { description: { $regex: search.trim(), $options: 'i' } }
        ]
      });
    }

    // Dodaj wyszukiwanie po lokalizacji
    if (location && location.trim()) {
      const locationRegex = { $regex: location.trim(), $options: 'i' };
      andConditions.push({
        $or: [
          { 'location.name': locationRegex },
          { 'location.address': locationRegex }
        ]
      });
    }

    // Jeśli są jakieś warunki, dodaj je do query.$and
    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    // Dodaj filtrowanie po dacie
    if (date && date.trim()) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);

      query.date = {
        $gte: searchDate,
        $lt: nextDay
      };
    }

    const events = await Event.find(query)
      .populate('organizer', 'username firstName lastName')
      .populate('participants.user', 'username firstName lastName')
      .sort({ date: 1 });

    res.json({ success: true, events });
  } catch (error) {
    console.error('Błąd pobierania wydarzeń:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Dołączanie do wydarzenia
router.post('/events/:eventId/join', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy już jest uczestnikiem
    const isParticipant = event.participants.some(p => p.user.toString() === req.user.userId);
    if (isParticipant) {
      return res.status(400).json({ success: false, message: 'Już jesteś uczestnikiem tego wydarzenia' });
    }

    // Sprawdź limit uczestników
    if (event.maxParticipants > 0 && event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Osiągnięto limit uczestników' });
    }

    event.participants.push({ user: req.user.userId });
    await event.save();

    // Wyślij powiadomienie do organizatora wydarzenia
    if (event.organizer.toString() !== req.user.userId) {
      const participant = await User.findById(req.user.userId);
      const participantName = `${participant.firstName} ${participant.lastName}`;

      // Przekaż funkcje SSE z server.js
      const sseFunctions = req.app.locals.sseFunctions;
      try {
        await notificationHelpers.eventJoin(event.organizer, event.title, participantName, sseFunctions);
      } catch (error) {
        console.error('Błąd wysyłania powiadomienia o dołączeniu:', error);
      }
    }

    res.json({
      success: true,
      message: 'Dołączono do wydarzenia',
      event
    });
  } catch (error) {
    console.error('Błąd dołączania do wydarzenia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Tworzenie grupy
router.post('/groups', auth, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Plik jest za duży. Maksymalny rozmiar to 5MB.'
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Błąd podczas przesyłania pliku'
      });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, description, category, isPublic } = req.body;

    // Walidacja danych
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nazwa grupy jest wymagana'
      });
    }

    const group = new Group({
      name: name.trim(),
      description: description ? description.trim() : '',
      creator: req.user.userId,
      admins: [req.user.userId],
      category: category || 'general',
      isPublic: isPublic === 'true' || isPublic === true,
      image: req.file ? req.file.filename : ''
    });

    // Dodaj twórcę jako pierwszego członka
    group.members.push({
      user: req.user.userId,
      role: 'moderator'
    });
    group.memberCount = 1;

    await group.save();

    // Utwórz powiadomienie o potwierdzeniu utworzenia grupy
    const sseFunctions = req.app.locals.sseFunctions;
    if (sseFunctions) {
      await notificationHelpers.groupCreateConfirmation(req.user.userId, name, sseFunctions);
    }

    res.json({
      success: true,
      message: 'Grupa została utworzona',
      group
    });
  } catch (error) {
    console.error('Błąd tworzenia grupy:', error);

    // Jeśli był błąd z plikiem, usuń go
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Błąd usuwania pliku:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Błąd serwera podczas tworzenia grupy'
    });
  }
});

// Pobieranie grup
router.get('/groups', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { isPublic: true };

    if (category) query.category = category;

    // Dodaj wyszukiwanie w nazwie i opisie grupy
    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const groups = await Group.find(query)
      .populate('creator', 'username firstName lastName')
      .populate('members.user', 'username firstName lastName')
      .sort({ memberCount: -1 });

    res.json({ success: true, groups });
  } catch (error) {
    console.error('Błąd pobierania grup:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Dołączanie do grupy
router.post('/groups/:groupId/join', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Grupa nie znaleziona' });
    }

    // Sprawdź czy już jest członkiem
    const isMember = group.members.some(m => m.user.toString() === req.user.userId);
    if (isMember) {
      return res.status(400).json({ success: false, message: 'Już jesteś członkiem tej grupy' });
    }

    group.members.push({ user: req.user.userId });
    group.memberCount += 1;
    await group.save();

    res.json({
      success: true,
      message: 'Dołączono do grupy',
      group
    });
  } catch (error) {
    console.error('Błąd dołączania do grupy:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Pobieranie pojedynczej grupy
router.get('/groups/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('creator', 'username firstName lastName profileImage')
      .populate('members.user', 'username firstName lastName profileImage');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Grupa nie została znaleziona' });
    }

    res.json({
      success: true,
      group: {
        ...group.toObject(),
        memberCount: group.members.length
      }
    });
  } catch (error) {
    console.error('Błąd pobierania grupy:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Edycja grupy
router.put('/groups/:groupId', auth, upload.single('image'), async (req, res) => {
  try {
    const { groupId } = req.params;
    const { name, description, category, isPublic } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Grupa nie została znaleziona' });
    }

    // Sprawdź czy użytkownik jest założycielem
    if (group.creator.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Tylko założyciel może edytować grupę' });
    }

    // Aktualizuj dane grupy
    group.name = name || group.name;
    group.description = description || group.description;
    group.category = category || group.category;
    group.isPublic = isPublic !== undefined ? isPublic === 'true' : group.isPublic;

    // Jeśli przesłano nowe zdjęcie, zaktualizuj
    if (req.file) {
      group.image = req.file.filename;
    }

    await group.save();

    // Utwórz powiadomienie o potwierdzeniu edycji grupy
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.groupEditConfirmation(req.user.userId, group.name, sseFunctions);

    res.json({
      success: true,
      message: 'Grupa została zaktualizowana',
      group
    });
  } catch (error) {
    console.error('Błąd edycji grupy:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Usuwanie grupy
router.delete('/groups/:groupId', auth, async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Grupa nie została znaleziona' });
    }

    // Sprawdź czy użytkownik jest założycielem
    if (group.creator.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Tylko założyciel może usunąć grupę' });
    }

    // Usuń wszystkie posty związane z grupą
    await Post.deleteMany({ group: groupId });

    // Utwórz powiadomienie o potwierdzeniu usunięcia grupy
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.groupDeleteConfirmation(req.user.userId, group.name, sseFunctions);

    // Usuń grupę
    await Group.findByIdAndDelete(groupId);

    res.json({
      success: true,
      message: 'Grupa została usunięta'
    });
  } catch (error) {
    console.error('Błąd usuwania grupy:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Pobieranie pojedynczego wydarzenia
router.get('/events/:eventId', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId)
      .populate('organizer', 'username firstName lastName profileImage')
      .populate('participants.user', 'username firstName lastName profileImage')
      .populate('comments.user', 'username firstName lastName profileImage');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie zostało znalezione' });
    }

    res.json({
      success: true,
      event: {
        ...event.toObject(),
        participantCount: event.participants.length
      }
    });
  } catch (error) {
    console.error('Błąd pobierania wydarzenia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Rezygnacja z udziału w wydarzeniu
router.post('/events/:eventId/leave', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy uczestniczy
    const isParticipant = event.participants.some(p => p.user.toString() === req.user.userId);
    if (!isParticipant) {
      return res.status(400).json({ success: false, message: 'Nie uczestniczysz w tym wydarzeniu' });
    }

    // Usuń z uczestników
    event.participants = event.participants.filter(p => p.user.toString() !== req.user.userId);
    await event.save();

    // Utwórz powiadomienie o potwierdzeniu rezygnacji z wydarzenia
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.eventLeaveConfirmation(req.user.userId, event.title, sseFunctions);

    res.json({
      success: true,
      message: 'Zrezygnowano z udziału w wydarzeniu',
      event
    });
  } catch (error) {
    console.error('Błąd rezygnacji z wydarzenia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Dodawanie komentarza do wydarzenia
router.post('/events/:eventId/comment', auth, async (req, res) => {
  try {
    const { content, parentCommentId } = req.body;
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Treść komentarza jest wymagana' });
    }

    const newComment = {
      user: req.user.userId,
      content: content.trim(),
      parentComment: parentCommentId || null
    };

    event.comments.push(newComment);

    // Jeśli to odpowiedź na komentarz, dodaj do replies
    if (parentCommentId) {
      const parentComment = event.comments.id(parentCommentId);
      if (parentComment) {
        parentComment.replies.push(event.comments[event.comments.length - 1]._id);
      }
    }

    await event.save();

    // Wyślij powiadomienie do organizatora wydarzenia (jeśli to nie jego komentarz i nie jest to odpowiedź na komentarz)
    if (event.organizer.toString() !== req.user.userId && !parentCommentId) {
      const commenter = await User.findById(req.user.userId);
      const commenterName = `${commenter.firstName} ${commenter.lastName}`;

      // Przekaż funkcje SSE z server.js
      const sseFunctions = req.app.locals.sseFunctions;
      try {
        await notificationHelpers.eventComment(event.organizer, event.title, commenterName, sseFunctions);
      } catch (error) {
        console.error('Błąd wysyłania powiadomienia o komentarzu:', error);
      }
    }

    // Jeśli to odpowiedź na komentarz, wyślij powiadomienie do autora komentarza
    if (parentCommentId) {
      const parentComment = event.comments.id(parentCommentId);
      if (parentComment && parentComment.user.toString() !== req.user.userId) {
        const replier = await User.findById(req.user.userId);
        const replierName = `${replier.firstName} ${replier.lastName}`;

        // Przekaż funkcje SSE z server.js
        const sseFunctions = req.app.locals.sseFunctions;
        try {
          await notificationHelpers.commentReply(parentComment.user, event.title, replierName, sseFunctions);
        } catch (error) {
          console.error('Błąd wysyłania powiadomienia o odpowiedzi na komentarz:', error);
        }
      }
    }

    // Pobierz wydarzenie z danymi użytkowników
    const populatedEvent = await Event.findById(req.params.eventId)
      .populate('comments.user', 'username firstName lastName profileImage');

    const lastComment = populatedEvent.comments[populatedEvent.comments.length - 1];

    res.json({
      success: true,
      comment: lastComment,
      commentsCount: populatedEvent.comments.length
    });
  } catch (error) {
    console.error('Błąd dodawania komentarza:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas dodawania komentarza' });
  }
});

// Dodawanie aktualizacji wydarzenia (tylko organizator)
router.post('/events/:eventId/update', auth, async (req, res) => {
  try {
    const { title, content } = req.body;
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy użytkownik jest organizatorem
    if (event.organizer.toString() !== req.user.userId && event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tylko organizator może dodawać aktualizacje' });
    }

    if (!title || !content || title.trim().length === 0 || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Tytuł i treść są wymagane' });
    }

    const newUpdate = {
      title: title.trim(),
      content: content.trim()
    };

    event.updates.push(newUpdate);
    await event.save();

    res.json({
      success: true,
      message: 'Aktualizacja została dodana',
      update: event.updates[event.updates.length - 1]
    });
  } catch (error) {
    console.error('Błąd dodawania aktualizacji:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas dodawania aktualizacji' });
  }
});

// Dodawanie zdjęć do galerii wydarzenia (tylko organizator)
router.post('/events/:eventId/gallery', auth, (req, res, next) => {
  upload.array('images', 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: 'Nieprawidłowy format pliku. Dozwolone są tylko pliki: JPG, PNG, GIF'
      });
    }
    next();
  });
}, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy użytkownik jest organizatorem
    if (event.organizer.toString() !== req.user.userId && event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tylko organizator może dodawać zdjęcia' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Nie wybrano zdjęć lub wszystkie pliki zostały odrzucone. Dozwolone są tylko pliki: JPG, PNG, GIF' });
    }

    // Sprawdź limit 30 zdjęć dla wydarzenia
    const currentGalleryCount = event.gallery.length;
    if (currentGalleryCount + req.files.length > 30) {
      return res.status(400).json({
        success: false,
        message: `Możesz dodać maksymalnie ${30 - currentGalleryCount} zdjęć (limit 30 dla wydarzenia)`
      });
    }

    const newImages = req.files.map(file => file.filename);
    event.gallery.push(...newImages);
    await event.save();

    res.json({
      success: true,
      message: 'Zdjęcia zostały dodane do galerii',
      gallery: event.gallery
    });
  } catch (error) {
    console.error('Błąd podczas dodawania zdjęć do galerii:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas dodawania zdjęć' });
  }
});

// Usuwanie zdjęcia z galerii wydarzenia (tylko organizator)
router.delete('/events/:eventId/gallery/:imageName', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy użytkownik jest organizatorem
    if (event.organizer.toString() !== req.user.userId && event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tylko organizator może usuwać zdjęcia' });
    }

    const imageName = req.params.imageName;
    const imageIndex = event.gallery.indexOf(imageName);

    if (imageIndex === -1) {
      return res.status(404).json({ success: false, message: 'Zdjęcie nie znalezione w galerii' });
    }

    // Usuń zdjęcie z tablicy
    event.gallery.splice(imageIndex, 1);
    await event.save();

    // Usuń plik z dysku
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '../uploads', imageName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({
      success: true,
      message: 'Zdjęcie zostało usunięte z galerii',
      gallery: event.gallery
    });
  } catch (error) {
    console.error('Błąd usuwania zdjęcia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas usuwania zdjęcia' });
  }
});

// Edycja wydarzenia (tylko organizator)
router.put('/events/:eventId', auth, upload.single('image'), async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      locationName,
      address,
      lat,
      lng,
      category,
      maxParticipants,
      isPaid,
      price
    } = req.body;

    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy użytkownik jest organizatorem
    if (event.organizer.toString() !== req.user.userId && event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tylko organizator może edytować wydarzenie' });
    }

    // Zapisz oryginalne wartości do porównania
    const originalEvent = {
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      category: event.category,
      maxParticipants: event.maxParticipants,
      isPaid: event.isPaid,
      price: event.price
    };

    // Aktualizuj pola wydarzenia
    event.title = title || event.title;
    event.description = description || event.description;
    event.date = date ? new Date(date) : event.date;
    event.category = category || event.category;
    event.maxParticipants = parseInt(maxParticipants) || event.maxParticipants;
    event.isPaid = isPaid === 'true';
    event.price = isPaid === 'true' ? parseFloat(price) : 0;

    if (locationName && address && lat && lng) {
      event.location = {
        name: locationName,
        address,
        coordinates: {
          lat: parseFloat(lat),
          lng: parseFloat(lng)
        }
      };
    }

    if (req.file) {
      event.image = req.file.filename;
    }

    await event.save();

    // Sprawdź jakie zmiany zostały wprowadzone i wyślij powiadomienia
    const changes = [];
    if (originalEvent.title !== event.title) changes.push(`tytuł: "${originalEvent.title}" → "${event.title}"`);
    if (originalEvent.description !== event.description) changes.push('opis został zmieniony');
    if (originalEvent.date.getTime() !== event.date.getTime()) changes.push(`data: ${originalEvent.date.toLocaleString('pl-PL')} → ${event.date.toLocaleString('pl-PL')}`);
    if (originalEvent.location?.name !== event.location?.name) changes.push(`lokalizacja: "${originalEvent.location?.name}" → "${event.location?.name}"`);
    if (originalEvent.category !== event.category) changes.push(`kategoria: "${originalEvent.category}" → "${event.category}"`);
    if (originalEvent.maxParticipants !== event.maxParticipants) changes.push(`limit uczestników: ${originalEvent.maxParticipants} → ${event.maxParticipants}`);
    if (originalEvent.isPaid !== event.isPaid) changes.push(`płatność: ${originalEvent.isPaid ? 'tak' : 'nie'} → ${event.isPaid ? 'tak' : 'nie'}`);
    if (originalEvent.price !== event.price) changes.push(`cena: ${originalEvent.price} → ${event.price}`);

    // Wyślij powiadomienia do wszystkich uczestników o zmianach
    if (changes.length > 0) {
      const changeDescription = changes.join(', ');

      // Przekaż funkcje SSE z server.js
      const sseFunctions = req.app.locals.sseFunctions;

      // Wyślij powiadomienie do wszystkich uczestników (oprócz organizatora)
      for (const participant of event.participants) {
        if (participant.user.toString() !== req.user.userId) {
          try {
            await notificationHelpers.eventUpdate(participant.user, event.title, changeDescription, sseFunctions);
          } catch (error) {
            console.error(`Błąd wysyłania powiadomienia o zmianie do uczestnika ${participant.user}:`, error);
          }
        }
      }
    }

    // Utwórz powiadomienie o potwierdzeniu edycji wydarzenia
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.eventEditConfirmation(req.user.userId, event.title, sseFunctions);

    res.json({
      success: true,
      message: 'Wydarzenie zostało zaktualizowane',
      event
    });
  } catch (error) {
    console.error('Błąd edycji wydarzenia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas edycji wydarzenia' });
  }
});

// Usuwanie wydarzenia (tylko organizator)
router.delete('/events/:eventId', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Wydarzenie nie znalezione' });
    }

    // Sprawdź czy użytkownik jest organizatorem
    if (event.organizer.toString() !== req.user.userId && event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tylko organizator może usunąć wydarzenie' });
    }

    // Usuń wydarzenie
    await Event.findByIdAndDelete(req.params.eventId);

    // Utwórz powiadomienie o potwierdzeniu usunięcia wydarzenia
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.eventDeleteConfirmation(req.user.userId, event.title, sseFunctions);

    res.json({
      success: true,
      message: 'Wydarzenie zostało usunięte'
    });
  } catch (error) {
    console.error('Błąd usuwania wydarzenia:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas usuwania wydarzenia' });
  }
});

// Wyszukaj użytkowników
router.get('/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    const currentUserId = req.user.userId;

    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    const searchQuery = q.trim();
    const users = await User.find({
      $and: [
        {
          $or: [
            { firstName: { $regex: searchQuery, $options: 'i' } },
            { lastName: { $regex: searchQuery, $options: 'i' } },
            { username: { $regex: searchQuery, $options: 'i' } }
          ]
        },
        { _id: { $ne: currentUserId } } // Wyklucz aktualnego użytkownika
      ]
    })
      .select('firstName lastName username profileImage')
      .limit(10);

    res.json(users);
  } catch (error) {
    console.error('Błąd podczas wyszukiwania użytkowników:', error);
    res.status(500).json({ message: 'Błąd serwera' });
  }
});

// ===== OBSERWOWANE ELEMENTY =====

// Dodaj element do obserwowanych
router.post('/watch/:itemType/:itemId', auth, async (req, res) => {
  try {
    const { itemType, itemId } = req.params;
    const userId = req.user.userId;

    // Sprawdź czy typ jest poprawny
    if (!['listing', 'event', 'group'].includes(itemType)) {
      return res.status(400).json({ success: false, message: 'Nieprawidłowy typ elementu' });
    }

    // Sprawdź czy element już jest obserwowany
    const existingWatch = await ObservedItem.findOne({
      user: userId,
      itemType,
      itemId
    });

    if (existingWatch) {
      return res.status(400).json({ success: false, message: 'Element już jest obserwowany' });
    }

    // Sprawdź czy element istnieje
    let itemExists = false;
    switch (itemType) {
      case 'listing':
        const Listing = mongoose.model('Listing');
        itemExists = await Listing.findById(itemId);
        break;
      case 'event':
        itemExists = await Event.findById(itemId);
        break;
      case 'group':
        itemExists = await Group.findById(itemId);
        break;
    }

    if (!itemExists) {
      return res.status(404).json({ success: false, message: 'Element nie znaleziony' });
    }

    // Dodaj do obserwowanych
    const observedItem = new ObservedItem({
      user: userId,
      itemType,
      itemId
    });

    await observedItem.save();

    // Utwórz powiadomienie o potwierdzeniu dodania do obserwowanych
    let itemName = '';
    switch (itemType) {
      case 'listing':
        itemName = itemExists.title;
        break;
      case 'event':
        itemName = itemExists.title;
        break;
      case 'group':
        itemName = itemExists.name;
        break;
    }

    // Utwórz powiadomienie o potwierdzeniu dodania do obserwowanych
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.watchConfirmation(userId, itemType, itemName, sseFunctions);

    res.json({
      success: true,
      message: 'Element dodany do obserwowanych'
    });
  } catch (error) {
    console.error('Błąd dodawania do obserwowanych:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Usuń element z obserwowanych
router.delete('/watch/:itemType/:itemId', auth, async (req, res) => {
  try {
    const { itemType, itemId } = req.params;
    const userId = req.user.userId;

    // Sprawdź czy typ jest poprawny
    if (!['listing', 'event', 'group'].includes(itemType)) {
      return res.status(400).json({ success: false, message: 'Nieprawidłowy typ elementu' });
    }

    // Usuń z obserwowanych
    const result = await ObservedItem.findOneAndDelete({
      user: userId,
      itemType,
      itemId
    });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Element nie był obserwowany' });
    }

    res.json({
      success: true,
      message: 'Element usunięty z obserwowanych'
    });
  } catch (error) {
    console.error('Błąd usuwania z obserwowanych:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Sprawdź czy element jest obserwowany
router.get('/watch/:itemType/:itemId', auth, async (req, res) => {
  try {
    const { itemType, itemId } = req.params;
    const userId = req.user.userId;

    // Sprawdź czy typ jest poprawny
    if (!['listing', 'event', 'group'].includes(itemType)) {
      return res.status(400).json({ success: false, message: 'Nieprawidłowy typ elementu' });
    }

    const observedItem = await ObservedItem.findOne({
      user: userId,
      itemType,
      itemId
    });

    res.json({
      success: true,
      isWatched: !!observedItem
    });
  } catch (error) {
    console.error('Błąd sprawdzania obserwowanych:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

// Pobierz wszystkie obserwowane elementy użytkownika
router.get('/watched', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { type } = req.query; // opcjonalny filtr typu

    let query = { user: userId };
    if (type && ['listing', 'event', 'group'].includes(type)) {
      query.itemType = type;
    }

    const observedItems = await ObservedItem.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    // Podziel na kategorie i pobierz dane
    const watched = {
      listings: [],
      events: [],
      groups: []
    };

    for (const item of observedItems) {
      try {
        let itemData = null;

        switch (item.itemType) {
          case 'listing':
            const Listing = mongoose.model('Listing');
            itemData = await Listing.findById(item.itemId);
            if (itemData) {
              watched.listings.push(itemData);
            }
            break;
          case 'event':
            itemData = await Event.findById(item.itemId);
            if (itemData) {
              watched.events.push(itemData);
            }
            break;
          case 'group':
            itemData = await Group.findById(item.itemId)
              .populate('creator', 'username firstName lastName')
              .populate('members.user', 'username firstName lastName');
            if (itemData) {
              watched.groups.push(itemData);
            }
            break;
        }
      } catch (itemError) {
        console.error(`Błąd pobierania ${item.itemType} ${item.itemId}:`, itemError);
        // Kontynuuj z następnym elementem
      }
    }

    res.json({
      success: true,
      watched
    });
  } catch (error) {
    console.error('Błąd pobierania obserwowanych:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera' });
  }
});

module.exports = router;
