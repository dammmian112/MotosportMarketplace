const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Konfiguracja multer dla uploadu zdjęć profilowych
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Generuj unikalną nazwę pliku
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtrowanie plików - tylko obrazy
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Tylko pliki obrazów są dozwolone!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter
});

// Rejestracja użytkownika
router.post('/register', upload.single('profileImage'), [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Nazwa użytkownika musi mieć 3-30 znaków')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Nazwa użytkownika może zawierać tylko litery, cyfry i podkreślenia'),
  body('email')
    .isEmail()
    .withMessage('Nieprawidłowy format email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Hasło musi mieć minimum 6 znaków'),
  body('firstName')
    .isLength({ min: 1, max: 50 })
    .withMessage('Imię jest wymagane (max 50 znaków)'),
  body('lastName')
    .isLength({ min: 1, max: 50 })
    .withMessage('Nazwisko jest wymagane (max 50 znaków)'),
  body('phone')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Telefon może mieć max 20 znaków')
], async (req, res) => {
  try {
    // Sprawdź błędy multer
    if (req.fileValidationError) {
      return res.status(400).json({ 
        message: req.fileValidationError 
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Błędy walidacji',
        errors: errors.array() 
      });
    }

    const { username, email, password, firstName, lastName, phone } = req.body;

    // Sprawdź czy użytkownik już istnieje
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ message: 'Email jest już zajęty' });
      }
      if (existingUser.username === username) {
        return res.status(400).json({ message: 'Nazwa użytkownika jest już zajęta' });
      }
    }

    // Przygotuj dane użytkownika
    const userData = {
      username,
      email,
      password,
      firstName,
      lastName,
      phone
    };

    // Dodaj ścieżkę do zdjęcia profilowego jeśli zostało przesłane
    if (req.file) {
      userData.profileImage = req.file.filename;
    }

    // Utwórz nowego użytkownika
    const user = new User(userData);

    await user.save();

    // Generuj token
    const token = user.generateAuthToken();

    res.status(201).json({
      message: 'Użytkownik został utworzony pomyślnie',
      user: user.toJSON(),
      token
    });

  } catch (error) {
    console.error('Błąd rejestracji:', error);
    res.status(500).json({ message: 'Błąd serwera podczas rejestracji' });
  }
});

// Logowanie użytkownika
router.post('/login', [
  body('email')
    .isEmail()
    .withMessage('Nieprawidłowy format email'),
  body('password')
    .notEmpty()
    .withMessage('Hasło jest wymagane')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Błędy walidacji',
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Znajdź użytkownika
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Nieprawidłowy email lub hasło' });
    }

    // Sprawdź hasło
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Nieprawidłowy email lub hasło' });
    }

    // Generuj token
    const token = user.generateAuthToken();

    res.json({
      message: 'Logowanie pomyślne',
      user: user.toJSON(),
      token
    });

  } catch (error) {
    console.error('Błąd logowania:', error);
    res.status(500).json({ message: 'Błąd serwera podczas logowania' });
  }
});

// Pobierz profil użytkownika
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'Użytkownik nie znaleziony' });
    }
    
    res.json({
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Błąd pobierania profilu:', error);
    res.status(500).json({ message: 'Błąd serwera' });
  }
});

// Aktualizuj profil użytkownika
router.put('/profile', auth, [
  body('firstName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Imię może mieć max 50 znaków'),
  body('lastName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Nazwisko może mieć max 50 znaków'),
  body('phone')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Telefon może mieć max 20 znaków')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Błędy walidacji',
        errors: errors.array() 
      });
    }

    const { firstName, lastName, phone } = req.body;
    const updates = {};

    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (phone !== undefined) updates.phone = phone;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profil został zaktualizowany',
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Błąd aktualizacji profilu:', error);
    res.status(500).json({ message: 'Błąd serwera podczas aktualizacji profilu' });
  }
});

// Zmień hasło
router.put('/change-password', auth, [
  body('currentPassword')
    .notEmpty()
    .withMessage('Aktualne hasło jest wymagane'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Nowe hasło musi mieć minimum 6 znaków')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Błędy walidacji',
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Sprawdź aktualne hasło
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'Użytkownik nie znaleziony' });
    }
    
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: 'Aktualne hasło jest nieprawidłowe' });
    }

    // Zaktualizuj hasło
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Hasło zostało zmienione pomyślnie' });

  } catch (error) {
    console.error('Błąd zmiany hasła:', error);
    res.status(500).json({ message: 'Błąd serwera podczas zmiany hasła' });
  }
});

// Wylogowanie (opcjonalne - token jest usuwany po stronie klienta)
router.post('/logout', auth, async (req, res) => {
  try {
    // W przyszłości można dodać blacklistę tokenów
    res.json({ message: 'Wylogowanie pomyślne' });
  } catch (error) {
    console.error('Błąd wylogowania:', error);
    res.status(500).json({ message: 'Błąd serwera' });
  }
});

// Middleware do obsługi błędów multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Plik jest za duży. Maksymalny rozmiar to 5MB.' });
    }
    return res.status(400).json({ message: error.message });
  }
  if (error.message === 'Tylko pliki obrazów są dozwolone!') {
    return res.status(400).json({ message: error.message });
  }
  next(error);
});

module.exports = router;
