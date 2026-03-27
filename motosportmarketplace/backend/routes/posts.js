const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Group = require('../models/Group');
const { auth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { notificationHelpers } = require('../utils/notificationHelpers');

// Konfiguracja multer dla uploadu plików
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Tylko pliki obrazów i wideo są dozwolone!'), false);
    }
  }
});

// Pobierz wszystkie posty dla grupy
router.get('/group/:groupId', auth, async (req, res) => {
  try {
    const { groupId } = req.params;
    const query = { group: groupId };
    
    const posts = await Post.find(query)
      .populate('author', 'firstName lastName username profileImage')
      .populate('likes.user', 'firstName lastName username profileImage')
      .populate('comments.user', 'firstName lastName username profileImage')
      .populate('carRating.ratings.user', 'firstName lastName username profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, posts });
  } catch (error) {
    console.error('Błąd pobierania postów:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas pobierania postów' });
  }
});

// Utwórz nowy post
router.post('/group/:groupId', auth, upload.array('media', 7), async (req, res) => {
  try {
    const { groupId } = req.params;
    const { content, hashtags } = req.body;

    // Sprawdź czy użytkownik jest członkiem grupy
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Grupa nie została znaleziona' });
    }

    const isMember = group.members.some(member => member.user.toString() === req.user.userId);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Musisz być członkiem grupy, aby dodawać posty' });
    }

    // Przygotuj hashtagi
    const hashtagArray = hashtags ? hashtags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [];

    // Przygotuj media
    const images = [];
    const videos = [];
    
    if (req.files) {
      req.files.forEach(file => {
        if (file.mimetype.startsWith('image/')) {
          images.push(file.filename);
        } else if (file.mimetype.startsWith('video/')) {
          videos.push(file.filename);
        }
      });
    }

    const post = new Post({
      author: req.user.userId,
      group: groupId,
      content: content.trim(),
      images,
      videos,
      hashtags: hashtagArray
    });

    await post.save();

    // Utwórz powiadomienie o potwierdzeniu utworzenia postu
    const sseFunctions = req.app.locals.sseFunctions;
    await notificationHelpers.postCreateConfirmation(req.user.userId, group.name, sseFunctions);

    // Pobierz post z danymi autora
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'firstName lastName username profileImage')
      .populate('likes.user', 'firstName lastName username profileImage')
      .populate('comments.user', 'firstName lastName username profileImage')
      .populate('carRating.ratings.user', 'firstName lastName username profileImage');

    res.json({ success: true, post: populatedPost });
  } catch (error) {
    console.error('Błąd tworzenia postu:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas tworzenia postu' });
  }
});

// Like/Unlike post
router.post('/:postId/like', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post nie został znaleziony' });
    }

    // Sprawdź czy użytkownik jest członkiem grupy (jeśli post jest w grupie)
    if (post.group) {
      const group = await Group.findById(post.group);
      if (group) {
        const isMember = group.members.some(member => member.user.toString() === req.user.userId);
        if (!isMember) {
          return res.status(403).json({ success: false, message: 'Musisz być członkiem grupy, aby dawać like' });
        }
      }
    }

    const existingLike = post.likes.find(like => like.user.toString() === req.user.userId);
    let liked = false;

    if (existingLike) {
      // Unlike
      post.likes = post.likes.filter(like => like.user.toString() !== req.user.userId);
    } else {
      // Like
      post.likes.push({ user: req.user.userId });
      liked = true;
    }

    await post.save();

    // Pobierz zaktualizowany post z danymi użytkowników
    const updatedPost = await Post.findById(postId)
      .populate('likes.user', 'firstName lastName username profileImage');

    res.json({ 
      success: true, 
      liked, 
      likesCount: post.likes.length,
      likes: updatedPost.likes
    });
  } catch (error) {
    console.error('Błąd obsługi like:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas obsługi like' });
  }
});

// Dodaj komentarz
router.post('/:postId/comment', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, parentCommentId } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Treść komentarza jest wymagana' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post nie został znaleziony' });
    }

    // Sprawdź czy użytkownik jest członkiem grupy (jeśli post jest w grupie)
    if (post.group) {
      const group = await Group.findById(post.group);
      if (group) {
        const isMember = group.members.some(member => member.user.toString() === req.user.userId);
        if (!isMember) {
          return res.status(403).json({ success: false, message: 'Musisz być członkiem grupy, aby komentować' });
        }
      }
    }

    const newComment = {
      user: req.user.userId,
      content: content.trim(),
      parentComment: parentCommentId || null
    };

    post.comments.push(newComment);

    // Jeśli to odpowiedź na komentarz, dodaj do replies
    if (parentCommentId) {
      const parentComment = post.comments.id(parentCommentId);
      if (parentComment) {
        parentComment.replies.push(post.comments[post.comments.length - 1]._id);
      }
    }

    await post.save();

    // Pobierz ostatni komentarz z danymi użytkownika
    const populatedPost = await Post.findById(postId)
      .populate('comments.user', 'firstName lastName username profileImage');
    
    const lastComment = populatedPost.comments[populatedPost.comments.length - 1];

    // Utwórz powiadomienie dla autora postu (jeśli to nie jego komentarz)
    if (post.author.toString() !== req.user.userId) {
      const commenter = await require('../models/User').findById(req.user.userId);
      if (commenter) {
        const commenterName = `${commenter.firstName} ${commenter.lastName}`;
        const postTitle = post.content.substring(0, 50) + (post.content.length > 50 ? '...' : '');
        // Przekaż funkcje SSE z server.js
        const sseFunctions = req.app.locals.sseFunctions;
        await notificationHelpers.newComment(post.author, commenterName, postTitle, sseFunctions);
      }
    }

    res.json({ 
      success: true, 
      comment: lastComment,
      commentsCount: populatedPost.comments.length
    });
  } catch (error) {
    console.error('Błąd dodawania komentarza:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas dodawania komentarza' });
  }
});

// Oceniaj samochód
router.post('/:postId/rate-car', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Ocena musi być między 1 a 5' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post nie został znaleziony' });
    }

    // Sprawdź czy użytkownik już ocenił
    const existingRating = post.carRating.ratings.find(r => r.user.toString() === req.user.userId);
    
    if (existingRating) {
      // Aktualizuj istniejącą ocenę
      existingRating.rating = rating;
    } else {
      // Dodaj nową ocenę
      post.carRating.ratings.push({
        user: req.user.userId,
        rating: rating
      });
    }

    await post.save();

    res.json({ 
      success: true, 
      averageRating: post.carRating.rating,
      totalRatings: post.carRating.totalRatings
    });
  } catch (error) {
    console.error('Błąd oceniania samochodu:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas oceniania' });
  }
});

// Edytuj post
router.put('/:postId', auth, upload.array('media', 7), async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, hashtags } = req.body;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post nie został znaleziony' });
    }

    // Sprawdź czy użytkownik jest autorem postu
    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Nie masz uprawnień do edycji tego postu' });
    }

    // Przygotuj hashtagi
    const hashtagArray = hashtags ? hashtags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [];

    // Aktualizuj treść i hashtagi
    post.content = content.trim();
    post.hashtags = hashtagArray;

    // Obsługa istniejących zdjęć
    if (req.body.existingImages) {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        post.images = existingImages || [];
      } catch (error) {
        console.error('Błąd parsowania istniejących zdjęć:', error);
        post.images = [];
      }
    } else {
      post.images = [];
    }

    // Jeśli są nowe pliki, dodaj je do istniejących
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (file.mimetype.startsWith('image/')) {
          post.images.push(file.filename);
        } else if (file.mimetype.startsWith('video/')) {
          post.videos.push(file.filename);
        }
      });
    }

    await post.save();

    // Pobierz zaktualizowany post z danymi autora
    const updatedPost = await Post.findById(post._id)
      .populate('author', 'firstName lastName username profileImage')
      .populate('likes.user', 'firstName lastName username profileImage')
      .populate('comments.user', 'firstName lastName username profileImage')
      .populate('carRating.ratings.user', 'firstName lastName username profileImage');

    res.json({ success: true, post: updatedPost });
  } catch (error) {
    console.error('Błąd edycji postu:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas edycji postu' });
  }
});

// Usuń post
router.delete('/:postId', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post nie został znaleziony' });
    }

    // Sprawdź czy użytkownik jest autorem postu
    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Nie masz uprawnień do usunięcia tego postu' });
    }

    await Post.findByIdAndDelete(postId);

    res.json({ success: true, message: 'Post został usunięty' });
  } catch (error) {
    console.error('Błąd usuwania postu:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera podczas usuwania postu' });
  }
});

module.exports = router;
