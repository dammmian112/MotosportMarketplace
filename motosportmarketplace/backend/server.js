const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const OpenAI = require('openai');
const Notification = require('./models/Notification');
const { notificationHelpers } = require('./utils/notificationHelpers');
require('dotenv').config();

// Konfiguracja OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Konfiguracja Multer dla uploadu zdjęć
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Tylko pliki obrazów są dozwolone!'), false);
    }
  }
});

// Połączenie z MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/motorsport-marketplace', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('Połączono z MongoDB'))
  .catch(err => console.error('Błąd połączenia z MongoDB:', err));

// Schemat ogłoszenia
// Importuj modele
const User = require('./models/User');
const { auth } = require('./middleware/auth');

const Event = require('./models/Event');
const Group = require('./models/Group');

const Listing = require('./models/Listing');

const CAR_FIELDS = [
  'brand',
  'model',
  'year',
  'mileage',
  'engineCapacity',
  'enginePower',
  'fuelType',
  'transmission',
  'bodyType',
  'steeringWheel',
  'color',
  'condition'
];

const CAR_NUMERIC_FIELDS = ['year', 'mileage', 'engineCapacity', 'enginePower'];

const CAR_FIELD_LABELS = {
  brand: 'Marka',
  model: 'Model',
  year: 'Rocznik',
  mileage: 'Przebieg',
  engineCapacity: 'Pojemność silnika',
  enginePower: 'Moc silnika',
  fuelType: 'Rodzaj paliwa',
  transmission: 'Skrzynia biegów',
  bodyType: 'Typ nadwozia',
  steeringWheel: 'Strona kierownicy',
  color: 'Kolor',
  condition: 'Stan pojazdu'
};

const normalizeText = (value = '') => {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
};

const extractSearchConstraints = (text = '') => {
  const constraints = {
    minPrice: null,
    maxPrice: null,
    locationTokens: []
  };

  const lowered = text.toLowerCase();

  const locationRegex = /\b(w|we|na|do|z|ze)\s+([a-ząćęłńóśźż]+(?:\s+[a-ząćęłńóśźż]+)?)/gi;
  let locMatch;
  while ((locMatch = locationRegex.exec(lowered)) !== null) {
    const locValue = locMatch[2].trim();
    if (locValue.length >= 3) {
      constraints.locationTokens.push(normalizeText(locValue));
    }
  }
  constraints.locationTokens = [...new Set(constraints.locationTokens)];

  const numberRegex = /(\d[\d\s.,]*)(\s?(tys|tyś|tys\.|k))?/gi;
  const neutralValues = [];
  let match;
  while ((match = numberRegex.exec(lowered)) !== null) {
    let raw = match[1];
    let multiplier = match[3] ? match[3].trim() : '';
    let numericString = raw.replace(/[\s.,]/g, '');
    let value = parseInt(numericString, 10);
    if (Number.isNaN(value) || value <= 0) continue;
    if (multiplier) {
      value *= 1000;
    }

    const preceding = lowered.slice(Math.max(0, match.index - 8), match.index);
    const following = lowered.slice(match.index + match[0].length, match.index + match[0].length + 8);

    if (/od|min|minimum/.test(preceding)) {
      constraints.minPrice = constraints.minPrice != null ? Math.max(constraints.minPrice, value) : value;
    } else if (/do|max|maks/.test(preceding) || /do|max|maks/.test(following)) {
      constraints.maxPrice = constraints.maxPrice != null ? Math.min(constraints.maxPrice, value) : value;
    } else {
      neutralValues.push(value);
    }
  }

  if (neutralValues.length === 1) {
    if (constraints.maxPrice == null) {
      constraints.maxPrice = neutralValues[0];
    }
  } else if (neutralValues.length >= 2) {
    const sorted = neutralValues.sort((a, b) => a - b);
    if (constraints.minPrice == null) constraints.minPrice = sorted[0];
    if (constraints.maxPrice == null) constraints.maxPrice = sorted[sorted.length - 1];
  }

  return constraints;
};

const locationMatchesTokens = (locationText, tokens) => {
  if (!locationText || !tokens || !tokens.length) {
    return false;
  }

  const normalizedLocation = normalizeText(locationText);
  if (!normalizedLocation) return false;

  const locationWords = normalizedLocation
    .split(/[\s,.;:!?-]+/)
    .filter(Boolean);

  return tokens.some((token) => {
    if (!token) return false;

    if (normalizedLocation.includes(token)) return true;
    if (token.includes(normalizedLocation)) return true;

    return locationWords.some((word) => {
      if (!word) return false;
      return word.includes(token) || token.includes(word);
    });
  });
};


const getCarDetailsFromBody = (body) => {
  const details = {};
  CAR_FIELDS.forEach((field) => {
    const rawValue = body[field];
    if (rawValue !== undefined && rawValue !== null && rawValue !== '') {
      if (CAR_NUMERIC_FIELDS.includes(field)) {
        const parsedValue = Number(rawValue);
        if (!Number.isNaN(parsedValue)) {
          details[field] = parsedValue;
        }
      } else {
        details[field] = rawValue;
      }
    }
  });
  return details;
};

const validateCarDetailsInput = (body) => {
  const currentYearLimit = new Date().getFullYear() + 1;

  for (const field of CAR_FIELDS) {
    const value = body[field];
    if (value === undefined || value === null || value.toString().trim() === '') {
      return `Pole "${CAR_FIELD_LABELS[field]}" jest wymagane dla ogłoszeń samochodów.`;
    }
  }

  const year = Number(body.year);
  if (Number.isNaN(year) || year < 1900 || year > currentYearLimit) {
    return 'Podaj prawidłowy rok produkcji (1900 - bieżący rok + 1).';
  }

  const mileage = Number(body.mileage);
  if (Number.isNaN(mileage) || mileage < 0) {
    return 'Przebieg musi być liczbą dodatnią.';
  }

  const engineCapacity = Number(body.engineCapacity);
  if (Number.isNaN(engineCapacity) || engineCapacity <= 0) {
    return 'Pojemność silnika musi być większa od zera.';
  }

  const enginePower = Number(body.enginePower);
  if (Number.isNaN(enginePower) || enginePower <= 0) {
    return 'Moc silnika musi być większa od zera.';
  }

  return null;
};

// Middleware do obsługi błędów multer
app.use((error, req, res, next) => {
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

// Endpointy API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/notifications', require('./routes/notifications'));

// Pobierz statystyki platformy
app.get('/api/stats', async (req, res) => {
  try {
    const [listingsCount, usersCount, eventsCount, groupsCount] = await Promise.all([
      Listing.countDocuments(),
      User.countDocuments(),
      Event.countDocuments(),
      Group.countDocuments()
    ]);

    res.json({
      success: true,
      stats: {
        listings: listingsCount,
        users: usersCount,
        events: eventsCount,
        groups: groupsCount
      }
    });
  } catch (error) {
    console.error('Błąd pobierania statystyk:', error);
    res.status(500).json({ success: false, message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz wszystkie ogłoszenia
app.get('/api/listings', async (req, res) => {
  try {
    const listings = await Listing.find().populate('userId', 'firstName lastName username profileImage').sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz ogłoszenia użytkownika
app.get('/api/listings/my', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Brak tokenu autoryzacji' });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const userId = decoded.userId;

    // Paginacja
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Wyszukiwanie i filtrowanie
    const { search, minPrice, maxPrice, location } = req.query;

    let query = { userId };

    // Dodaj wyszukiwanie w tytule i opisie
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    // Dodaj filtrowanie po cenie
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Dodaj filtrowanie po lokalizacji
    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    const totalCount = await Listing.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    const listings = await Listing.find(query)
      .populate('userId', 'firstName lastName username profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      listings,
      totalCount,
      totalPages,
      currentPage: page,
      limit
    });
  } catch (error) {
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz ogłoszenia według kategorii
app.get('/api/listings/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { search, minPrice, maxPrice, location } = req.query;

    let query = { category };

    // Dodaj wyszukiwanie w tytule i opisie
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    // Dodaj filtrowanie po cenie
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Dodaj filtrowanie po lokalizacji
    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    const listings = await Listing.find(query)
      .populate('userId', 'firstName lastName username profileImage')
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Dodaj nowe ogłoszenie
app.post('/api/listings', upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, category, price, location, contact, userId } = req.body;

    if (!category) {
      return res.status(400).json({ message: 'Kategoria jest wymagana.' });
    }

    if (category === 'samochody') {
      const validationError = validateCarDetailsInput(req.body);
      if (validationError) {
        return res.status(400).json({ message: validationError });
      }
    }

    const carDetails = getCarDetailsFromBody(req.body);
    const images = req.files ? req.files.map(file => file.filename) : [];
    // Proste, dodatkowe pola filtrów dla innych kategorii
    const extraFields = {};
    if (category === 'czesci') {
      if (req.body.partType) extraFields.partType = req.body.partType;
      if (req.body.partCondition) extraFields.partCondition = req.body.partCondition;
    }
    if (category === 'akcesoria') {
      if (req.body.accessoryType) extraFields.accessoryType = req.body.accessoryType;
      if (req.body.accessoryCondition) extraFields.accessoryCondition = req.body.accessoryCondition;
    }
    if (category === 'uslugi') {
      if (req.body.serviceType) extraFields.serviceType = req.body.serviceType;
      if (req.body.serviceScope) extraFields.serviceScope = req.body.serviceScope;
    }

    const newListing = new Listing({
      title,
      description,
      category,
      price: parseFloat(price),
      location,
      contact,
      userId,
      images,
      ...(category === 'samochody' ? carDetails : {}),
      ...extraFields
    });

    const savedListing = await newListing.save();

    // Utwórz powiadomienia
    const ssePayload = { sendNotificationSSE, updateUnreadCountSSE };
    await notificationHelpers.listingConfirmation(userId, title, ssePayload);
    await notificationHelpers.newListingAlert(savedListing, ssePayload);

    res.status(201).json(savedListing);
  } catch (error) {
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz pojedyncze ogłoszenie
app.get('/api/listing/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('userId', 'firstName lastName username profileImage');
    if (!listing) {
      return res.status(404).json({ message: 'Ogłoszenie nie zostało znalezione' });
    }
    res.json(listing);
  } catch (error) {
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Edytuj ogłoszenie
app.put('/api/listing/:id', auth, upload.array('images', 5), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, price, location, contact, existingImages } = req.body;

    // Sprawdź czy ogłoszenie istnieje i czy użytkownik jest właścicielem
    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ message: 'Ogłoszenie nie zostało znalezione' });
    }

    if (listing.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Nie masz uprawnień do edycji tego ogłoszenia' });
    }

    const nextCategory = category || listing.category;
    let mergedCarPayload = {};

    if (nextCategory === 'samochody') {
      CAR_FIELDS.forEach((field) => {
        if (req.body[field] !== undefined && req.body[field] !== null) {
          mergedCarPayload[field] = req.body[field];
        } else if (listing[field] !== undefined && listing[field] !== null) {
          mergedCarPayload[field] = listing[field];
        }
      });

      const validationError = validateCarDetailsInput(mergedCarPayload);
      if (validationError) {
        return res.status(400).json({ message: validationError });
      }
    }

    const carDetails = nextCategory === 'samochody'
      ? getCarDetailsFromBody(mergedCarPayload)
      : {};

    // Przygotuj tablicę zdjęć
    let images = [];

    // Dodaj istniejące zdjęcia
    if (existingImages) {
      const existingImagesArray = Array.isArray(existingImages) ? existingImages : [existingImages];
      images = existingImagesArray.filter(img => img && img.trim());
    }

    // Dodaj nowe zdjęcia
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.filename);
      images = [...images, ...newImages];
    }

    const updatePayload = {
      title,
      description,
      category: nextCategory,
      price: parseFloat(price),
      location,
      contact,
      images
    };

    // Ustaw lub wyczyść szczegóły auta
    if (nextCategory === 'samochody') {
      Object.assign(updatePayload, carDetails);
    } else {
      CAR_FIELDS.forEach(field => {
        updatePayload[field] = undefined;
      });
    }

    // Ustaw lub wyczyść dodatkowe proste filtry dla innych kategorii
    if (nextCategory === 'czesci') {
      updatePayload.partType = req.body.partType || listing.partType || undefined;
      updatePayload.partCondition = req.body.partCondition || listing.partCondition || undefined;
      // wyczyść inne
      updatePayload.accessoryType = undefined;
      updatePayload.accessoryCondition = undefined;
      updatePayload.serviceType = undefined;
      updatePayload.serviceScope = undefined;
    } else if (nextCategory === 'akcesoria') {
      updatePayload.accessoryType = req.body.accessoryType || listing.accessoryType || undefined;
      updatePayload.accessoryCondition = req.body.accessoryCondition || listing.accessoryCondition || undefined;
      // wyczyść inne
      updatePayload.partType = undefined;
      updatePayload.partCondition = undefined;
      updatePayload.serviceType = undefined;
      updatePayload.serviceScope = undefined;
    } else if (nextCategory === 'uslugi') {
      updatePayload.serviceType = req.body.serviceType || listing.serviceType || undefined;
      updatePayload.serviceScope = req.body.serviceScope || listing.serviceScope || undefined;
      // wyczyść inne
      updatePayload.partType = undefined;
      updatePayload.partCondition = undefined;
      updatePayload.accessoryType = undefined;
      updatePayload.accessoryCondition = undefined;
    } else {
      // inne kategorie – wyczyść wszystkie dodatkowe filtry
      updatePayload.partType = undefined;
      updatePayload.partCondition = undefined;
      updatePayload.accessoryType = undefined;
      updatePayload.accessoryCondition = undefined;
      updatePayload.serviceType = undefined;
      updatePayload.serviceScope = undefined;
    }

    // Aktualizuj ogłoszenie
    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      updatePayload,
      { new: true }
    ).populate('userId', 'firstName lastName username profileImage');

    // Utwórz powiadomienie o potwierdzeniu edycji ogłoszenia
    await notificationHelpers.listingEditConfirmation(req.user.userId, title, { sendNotificationSSE, updateUnreadCountSSE });

    res.json(updatedListing);
  } catch (error) {
    console.error('Błąd podczas edycji ogłoszenia:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz profil użytkownika
app.get('/api/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('firstName lastName username email profileImage createdAt rating totalRatings');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Użytkownik nie został znaleziony' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz ogłoszenia użytkownika
app.get('/api/listings/user/:userId', async (req, res) => {
  try {
    const listings = await Listing.find({ userId: req.params.userId })
      .select('title price category images createdAt')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({ success: true, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Błąd serwera', error: error.message });
  }
});

// Wyszukaj użytkowników
app.get('/api/users/search', auth, async (req, res) => {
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

// Usuń ogłoszenie
app.delete('/api/listing/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Sprawdź czy ogłoszenie istnieje i czy użytkownik jest właścicielem
    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ message: 'Ogłoszenie nie zostało znalezione' });
    }

    if (listing.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Nie masz uprawnień do usunięcia tego ogłoszenia' });
    }

    const deletedListing = await Listing.findByIdAndDelete(id);

    // Utwórz powiadomienie o potwierdzeniu usunięcia ogłoszenia
    await notificationHelpers.listingDeleteConfirmation(req.user.userId, listing.title, { sendNotificationSSE, updateUnreadCountSSE });

    res.json({ message: 'Ogłoszenie zostało usunięte' });
  } catch (error) {
    console.error('Błąd podczas usuwania ogłoszenia:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Map do przechowywania połączeń SSE
const sseConnections = new Map();

// Endpoint SSE dla real-time powiadomień
app.get('/api/notifications/sse', (req, res) => {
  // Sprawdź token z query parameter
  const token = req.query.token;
  if (!token) {
    return res.status(401).json({ message: 'Brak tokenu autoryzacji' });
  }

  // Weryfikuj token
  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Nieprawidłowy token' });
    }

    const userId = decoded.userId;

    // Ustaw nagłówki SSE
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Wysyłaj ping co 30 sekund aby utrzymać połączenie
    const pingInterval = setInterval(() => {
      res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
    }, 30000);

    // Dodaj połączenie do mapy
    sseConnections.set(userId, res);

    // Wyślij początkową liczbę nieprzeczytanych powiadomień
    Notification.countDocuments({ userId, isRead: false })
      .then(count => {
        res.write(`data: ${JSON.stringify({ type: 'unread_count', count })}\n\n`);
      })
      .catch(err => console.error('Błąd pobierania liczby powiadomień:', err));

    // Obsługa zamknięcia połączenia
    req.on('close', () => {
      clearInterval(pingInterval);
      sseConnections.delete(userId);
    });
  });
});

// Funkcja do wysyłania powiadomień przez SSE
const sendNotificationSSE = (userId, notification) => {
  const connection = sseConnections.get(userId);
  if (connection) {
    connection.write(`data: ${JSON.stringify({ type: 'new_notification', notification })}\n\n`);
  }
};

// Funkcja do aktualizacji licznika nieprzeczytanych
const updateUnreadCountSSE = (userId) => {
  const connection = sseConnections.get(userId);
  if (connection) {
    Notification.countDocuments({ userId, isRead: false })
      .then(count => {
        connection.write(`data: ${JSON.stringify({ type: 'unread_count', count })}\n\n`);
      })
      .catch(err => console.error('Błąd aktualizacji licznika:', err));
  }
};

// Dodaj funkcje SSE do app.locals aby były dostępne w routes
app.locals.sseFunctions = { sendNotificationSSE, updateUnreadCountSSE };

// Serwuj statyczne pliki (zdjęcia)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Tworzenie folderu uploads jeśli nie istnieje
const fs = require('fs');
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

// ========== ENDPOINTY AI ==========

// Endpoint do sugerowania ceny auta
app.post('/api/ai/suggest-price', async (req, res) => {
  try {
    const { brand, model, year, mileage, engineCapacity, enginePower, fuelType, condition } = req.body;

    if (!brand || !model || !year) {
      return res.status(400).json({ message: 'Marka, model i rocznik są wymagane' });
    }

    const prompt = `Jesteś ekspertem od wyceny samochodów w Polsce. Na podstawie poniższych danych zaproponuj odpowiednią cenę w PLN.
    
Marka: ${brand}
Model: ${model}
Rocznik: ${year}
Przebieg: ${mileage || 'nieznany'} km
Pojemność silnika: ${engineCapacity || 'nieznana'} cm³
Moc silnika: ${enginePower || 'nieznana'} KM
Rodzaj paliwa: ${fuelType || 'nieznany'}
Stan: ${condition || 'nieznany'}

Odpowiedz TYLKO liczbą (bez żadnych dodatkowych słów, znaków, jednostek). Przykład odpowiedzi: 45000`;

    let completion;
    try {
      completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "Jesteś ekspertem od wyceny samochodów. Odpowiadaj TYLKO liczbą bez żadnych dodatkowych znaków."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 50
      });
    } catch (openaiError) {
      console.error('Błąd OpenAI API przy sugerowaniu ceny:', openaiError);
      const errorStatus = openaiError.status || openaiError.response?.status;

      let errorMsg = 'Nie udało się wygenerować sugestii ceny. Spróbuj ponownie za chwilę.';
      if (errorStatus === 429) {
        errorMsg = 'Przekroczono limit użycia AI. Sugerowanie ceny jest tymczasowo niedostępne. Możesz wprowadzić cenę ręcznie.';
      }

      return res.status(500).json({
        message: errorMsg,
        error: openaiError.message
      });
    }

    if (!completion || !completion.choices || !completion.choices[0]) {
      return res.status(500).json({ message: 'Nie udało się wygenerować sugestii ceny' });
    }

    const suggestedPrice = completion.choices[0].message.content.trim();
    const priceNumber = parseFloat(suggestedPrice.replace(/[^\d.]/g, ''));

    if (isNaN(priceNumber)) {
      return res.status(500).json({ message: 'Nie udało się wygenerować sugestii ceny' });
    }

    res.json({ suggestedPrice: Math.round(priceNumber) });
  } catch (error) {
    console.error('Błąd podczas sugerowania ceny:', error);
    res.status(500).json({ message: 'Błąd serwera AI', error: error.message });
  }
});



// Endpoint do chat z AI
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, conversationHistory = [], categoryPreference } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Wiadomość jest wymagana' });
    }

    // KROK 1: Analiza zapytania przez AI (Query Parser)
    let parsedQuery = {
      brand: null,
      model: null,
      minPrice: null,
      maxPrice: null,
      location: null,
      category: categoryPreference || null,
      keywords: [],
      intent: 'search',
      partType: null,
      partCondition: null,
      accessoryType: null,
      accessoryCondition: null,
      serviceType: null,
      serviceScope: null,
      eventType: null,
      eventDate: null,
      dateRange: { from: null, to: null },
      groupType: null
    };

    try {
      const parserPrompt = `Jesteś ekspertem NLP dla serwisu ogłoszeniowego MotoSport.
Zapytanie: "${message}"

Twoim zadaniem jest wyodrębnienie danych w formacie JSON.
Zasady:
- brand: marka pojazdu (np. Ford, BMW), znormalizowana (np. "forda" -> "Ford")
- model: model pojazdu (np. Focus, X5), znormalizowany
- minPrice: minimalna cena (liczba) lub null
- maxPrice: maksymalna cena (liczba) lub null. WAŻNE: Jeśli użytkownik pisze "darmowe", "bezpłatne", ustaw maxPrice: 0. Jeśli "do 50 zł", ustaw maxPrice: 50.
- location: miasto/lokalizacja (np. Kraków, Warszawa) lub null. WAŻNE: Zamień na mianownik (np. "w Krakowie" -> "Kraków", "z Warszawy" -> "Warszawa").
- category: jedna z: 'samochody', 'czesci', 'akcesoria', 'uslugi', 'wydarzenia', 'grupy' lub null. Jeśli zapytanie dotyczy części (część), ustaw 'czesci'. Jeśli akcesoriów (np. "kamera", "dywaniki", "wideorejestrator"), ustaw 'akcesoria'. Jeśli usług (np. "mechanik", "naprawa", "detailing"), ustaw 'uslugi'. Jeśli wydarzeń (zlot, wyścig), ustaw 'wydarzenia'. Jeśli grup (klub, forum), ustaw 'grupy'.
- keywords: lista kluczowych słów z zapytania, ZAMIENIONA NA MIANOWNIK (np. "wycieraczek" -> "wycieraczka", "ładowarki" -> "ładowarka", "uszkodzony" -> "uszkodzony", "mechanik" -> "mechanik", "detailing" -> "detailing").
- intent: 'search' (szukanie konkretnego), 'explore' (przeglądanie ogólne), 'question' (pytanie o radę)
- partType: rodzaj części (np. 'silnik', 'zawieszenie', 'hamulce', 'nadwozie', 'elektryka', 'koła', 'inne') lub null. ZAPISZ W MIANOWNIKU.
- partCondition: stan części ('nowa', 'używana', 'uszkodzona') lub null
- accessoryType: rodzaj akcesorium (np. 'elektronika', 'wyposażenie', 'gadżety', 'inne') lub null. ZAPISZ W MIANOWNIKU.
- accessoryCondition: stan akcesorium ('nowy', 'używany') lub null
- serviceType: rodzaj usługi (np. 'mechanika', 'blacharstwo', 'lakiernictwo', 'wulkanizacja', 'inne') lub null
- serviceScope: zakres usługi ('stacjonarna', 'mobilna', 'online') lub null
- eventType: rodzaj wydarzenia ('wyścig', 'meet', 'wystawa', 'warsztat', 'inne') lub null
- dateRange: obiekt { from: "YYYY-MM-DD", to: "YYYY-MM-DD" } lub null.
  - "w grudniu 2024" -> { from: "2024-12-01", to: "2024-12-31" }
  - "w tym roku" (zakładamy obecny rok) -> { from: "2025-01-01", to: "2025-12-31" }
  - "przyszły tydzień" -> wylicz daty
  - "15 czerwca" -> { from: "2025-06-15", to: "2025-06-15" } (zakładając najbliższy rok)
Odpowiedz TYLKO kodem JSON.`;

      const parserCompletion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Jesteś ekspertem NLP. Odpowiadasz tylko poprawnym JSONem." },
          { role: "user", content: parserPrompt }
        ],
        temperature: 0,
        max_tokens: 250
      });

      const parserResponse = parserCompletion.choices[0].message.content.trim();
      const jsonMatch = parserResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedQuery = { ...parsedQuery, ...JSON.parse(jsonMatch[0]) };
      }
    } catch (parserError) {
      console.error('Błąd parsera AI:', parserError);
      // Jeśli parser padł, przejdź do prostego regexa niżej
    }

    // Niezależnie od wyniku parsera, spróbuj uzupełnić brakujące dane z prostego ekstraktora
    const constraints = extractSearchConstraints(message);
    if (parsedQuery.minPrice == null && constraints.minPrice != null) {
      parsedQuery.minPrice = constraints.minPrice;
    }
    if (parsedQuery.maxPrice == null && constraints.maxPrice != null) {
      parsedQuery.maxPrice = constraints.maxPrice;
    }
    if (!parsedQuery.location && constraints.locationTokens.length > 0) {
      parsedQuery.location = constraints.locationTokens[0];
    }

    // Nadpisz kategorię jeśli user wybrał ją ręcznie
    if (categoryPreference) {
      parsedQuery.category = categoryPreference;
    }

    // Filtruj ogólne słowa kluczowe, które mogą zakłócić logikę
    const GENERIC_KEYWORDS = [
      'auto', 'samochód', 'samochod', 'samochody', 'pojazd', 'szukam', 'chcę', 'kupię',
      'wydarzenia', 'wydarzenie', 'event', 'eventy', 'nadchodzące', 'nadchodzace',
      'jakie', 'są', 'sa', 'czy', 'znajdz', 'znajdź', 'pokaz', 'pokaż',
      'dla', 'w', 'na', 'z', 'do', 'i', 'lub', 'albo',
      'wydarzeń', 'imprezy', 'imprez', 'spotkania', 'spotkań', 'targów', 'targi'
    ];
    parsedQuery.keywords = parsedQuery.keywords.filter(k => !GENERIC_KEYWORDS.includes(k.toLowerCase()));

    // --- STRICT FALLBACK: Jeśli parser nic nie znalazł (brak marki, ceny itp. i brak słów kluczowych),
    // a użytkownik wpisał coś, czego nie rozumiemy (np. "asjdfjk"), traktuj to jako ścisłe słowo kluczowe.
    const hasSpecificFilters = parsedQuery.brand || parsedQuery.model ||
      parsedQuery.minPrice != null || parsedQuery.maxPrice != null ||
      parsedQuery.partType || parsedQuery.accessoryType ||
      parsedQuery.serviceType || parsedQuery.eventType || parsedQuery.groupType ||
      (parsedQuery.dateRange && (parsedQuery.dateRange.from || parsedQuery.dateRange.to));

    if (!hasSpecificFilters && parsedQuery.keywords.length === 0 && message.trim().length > 0) {
      // Wyciągnij potencjalne słowa z surowej wiadomości
      const rawWords = message.split(/[\s,.;:!?-]+/).filter(w => w.length > 2);
      const fallbackKeywords = rawWords.filter(w => !GENERIC_KEYWORDS.includes(w.toLowerCase()));

      if (fallbackKeywords.length > 0) {
        parsedQuery.keywords = fallbackKeywords;
        console.log('Zastosowano Strict Fallback Keywords:', parsedQuery.keywords);
      }
    }

    // LOGIKA DIALOGU: Jeśli zapytanie jest zbyt ogólne, dopytaj użytkownika
    const isGenericCarSearch = parsedQuery.category === 'samochody' && !parsedQuery.brand && !parsedQuery.model && !parsedQuery.minPrice && !parsedQuery.maxPrice && parsedQuery.keywords.length === 0;

    if (isGenericCarSearch && conversationHistory.length < 2) {
      return res.json({
        response: "Chętnie pomogę Ci znaleźć samochód! 🚗\n\nPowiedz mi proszę:\n1. Jakiej marki lub modelu szukasz?\n2. Jaki masz budżet?\n3. W jakiej lokalizacji szukać?",
        matches: [],
        suggestions: [],
        conversationHistory: [
          ...conversationHistory,
          { role: "user", content: message },
          { role: "assistant", content: "Chętnie pomogę Ci znaleźć samochód! Jakiej marki lub modelu szukasz i jaki masz budżet?" }
        ]
      });
    }

    // KROK 2: Pobieranie danych z bazy
    // ZWIĘKSZONO LIMITY, aby nie gubić wyników przy filtrowaniu JS
    const [
      carListings,
      partsListings,
      accessoriesListings,
      servicesListings,
      events,
      groups,
      directMatchesRaw
    ] = await Promise.all([
      Listing.find({ category: 'samochody' }).sort({ createdAt: -1 }).limit(300),
      Listing.find({ category: 'czesci' }).sort({ createdAt: -1 }).limit(150),
      Listing.find({ category: 'akcesoria' }).sort({ createdAt: -1 }).limit(150),
      Listing.find({ category: 'uslugi' }).sort({ createdAt: -1 }).limit(150),
      Event.find({}).sort({ date: 1 }).limit(500),
      Group.find({}).sort({ memberCount: -1 }).limit(100),
      // DIRECT MATCH QUERY
      (async () => {
        // Przygotuj frazę do szukania bezpośredniego (usuń zbędne słowa)
        const stopWords = [
          'auto', 'samochód', 'samochod', 'samochody', 'pojazd', 'szukam', 'chcę', 'kupię',
          'wydarzenia', 'wydarzenie', 'event', 'eventy', 'nadchodzące', 'nadchodzace',
          'jakie', 'są', 'sa', 'czy', 'znajdz', 'znajdź', 'pokaz', 'pokaż',
          'dla', 'w', 'na', 'z', 'do', 'i', 'lub', 'albo', 'sprzedam', 'witam', 'hej', 'cześć'
        ];
        // Używamy prostego podziału i filtrowania
        const rawCleaned = message
          .split(/[\s,.;:!?-]+/)
          .filter(w => w.length > 2 && !stopWords.includes(w.toLowerCase()))
          .join(' ');

        if (rawCleaned.length < 3) return []; // Zbyt krótkie zapytanie na direct match

        const directQuery = {
          title: { $regex: rawCleaned, $options: 'i' },
          ...(parsedQuery.category ? { category: parsedQuery.category } : {})
        };

        // Pobierz i oznacz jako direct match
        const docs = await Listing.find(directQuery).limit(50);
        return docs.map(d => {
          d._forceInclude = true;
          return d;
        });
      })()
    ]);

    const serializeListing = (item) => ({
      id: item._id.toString(),
      title: item.title,
      description: item.description || '',
      price: item.price,
      location: item.location || '',
      image: item.images?.[0] || null, // Changed from 'images' to 'image' and take first one
      category: item.category,
      brand: item.brand,
      model: item.model,
      year: item.year,
      mileage: item.mileage,
      engineCapacity: item.engineCapacity,
      enginePower: item.enginePower,
      fuelType: item.fuelType,
      partType: item.partType,
      partCondition: item.partCondition,
      accessoryType: item.accessoryType,
      accessoryCondition: item.accessoryCondition,
      serviceType: item.serviceType,
      groupType: item.serviceType || item.eventType // Fallback? Logic check: groupType is for groups
    });

    // Helper do scalania i deduplikacji
    const mergeAndSerialize = (genericItems, directItems, catName) => {
      const directForCat = (directItems || []).filter(d => d.category === catName);

      // Map by ID to deduplicate
      const map = new Map();

      // Add generic first
      genericItems.forEach(item => map.set(item._id.toString(), item));

      // Add direct (overwriting or just ensuring existence)
      // If it exists, we want to make sure _forceInclude is preserved if present in direct
      directForCat.forEach(item => {
        const existing = map.get(item._id.toString());
        if (existing) {
          if (item._forceInclude) existing._forceInclude = true;
        } else {
          map.set(item._id.toString(), item);
        }
      });

      return Array.from(map.values()).map(item => {
        const serialized = serializeListing(item);
        if (item._forceInclude) serialized._forceInclude = true;
        return serialized;
      });
    };

    const allData = {
      samochody: mergeAndSerialize(carListings, directMatchesRaw, 'samochody'),
      czesci: mergeAndSerialize(partsListings, directMatchesRaw, 'czesci'),
      akcesoria: mergeAndSerialize(accessoriesListings, directMatchesRaw, 'akcesoria'),
      uslugi: mergeAndSerialize(servicesListings, directMatchesRaw, 'uslugi'),
      wydarzenia: events.map(e => ({
        ...e.toObject(),
        id: e._id.toString(),
        location: e.location?.name || e.locationName || e.address || '',
        address: e.location?.address || e.address || '',
        category: 'wydarzenia', // Ensure category is set
        eventType: e.category // Map internal category to eventType
      })),
      grupy: groups.map(g => ({
        ...g.toObject(),
        id: g._id.toString(),
        category: 'grupy',
        groupType: g.category // Map internal category to groupType
      }))
    };

    // KROK 3: Filtrowanie "Matches" (WYNIKI WYSZUKIWANIA)
    const matches = [];

    // Ulepszona normalizacja (usuwanie polskich znaków)
    const normalize = (str) => {
      if (!str) return '';
      return str.toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    };

    // Dodatkowa normalizacja lokalizacji (prostym zdjęciem końcówek fleksyjnych)
    const normalizeLocationBase = (str) => {
      const n = normalize(str);
      if (!n) return '';
      // Usuń typowe końcówki przypadków, żeby "poznaniu" dopasowało się do "poznan"
      const stripped = n.replace(/(ach|ami|owie|owa|owy|owego|owej|owi|em|om|ą|ę|ie|y|a|u)$/, '');
      return stripped.length >= 3 ? stripped : n;
    };

    const locationMatch = (loc, query) => {
      const a = normalize(loc);
      const b = normalize(query);
      if (!a || !b) return false;
      if (a.includes(b) || b.includes(a)) return true;
      const aBase = normalizeLocationBase(a);
      const bBase = normalizeLocationBase(b);
      return (aBase && bBase) && (aBase.includes(bBase) || bBase.includes(aBase));
    };

    // --- LOGIKA DLA CZĘŚCI ---
    if (parsedQuery.category === 'czesci') {
      // Usuń partType ze słów kluczowych
      if (parsedQuery.partType) {
        const pTypeNorm = normalize(parsedQuery.partType);
        parsedQuery.keywords = parsedQuery.keywords.filter(kw => !normalize(kw).includes(pTypeNorm) && !pTypeNorm.includes(normalize(kw)));
      }

      const partMatches = allData.czesci.filter(part => {
        if (part._forceInclude) return true;
        // 1. Filtr partType (jeśli podano)
        if (parsedQuery.partType) {
          const pType = normalize(part.partType || '');
          const qType = normalize(parsedQuery.partType);
          const title = normalize(part.title);
          // Sprawdź czy typ części jest w polu partType LUB w tytule
          if (!pType.includes(qType) && !qType.includes(pType) && !title.includes(qType)) return false;
        }

        // 2. Filtr partCondition (jeśli podano)
        if (parsedQuery.partCondition) {
          const pCond = normalize(part.partCondition || '');
          const qCond = normalize(parsedQuery.partCondition);
          if (!pCond.includes(qCond) && !qCond.includes(pCond)) return false;
        }

        // 3. Filtr lokalizacji (z obsługą odmiany)
        if (parsedQuery.location) {
          if (!locationMatch(part.location, parsedQuery.location)) return false;
        }

        // 4. Filtr ceny
        if (parsedQuery.minPrice != null && part.price < parsedQuery.minPrice) return false;
        if (parsedQuery.maxPrice != null && part.price > parsedQuery.maxPrice) return false;

        // 5. Słowa kluczowe ORAZ Marka/Model (dla części szukamy ich w tytule/opisie)
        const searchTerms = [...parsedQuery.keywords];
        if (parsedQuery.brand) searchTerms.push(parsedQuery.brand);
        if (parsedQuery.model) searchTerms.push(parsedQuery.model);

        if (searchTerms.length > 0) {
          const partText = normalize(`${part.title} ${part.description} ${part.brand || ''} ${part.model || ''}`);
          if (!searchTerms.every(term => partText.includes(normalize(term)))) return false;
        }

        return true;
      });

      if (partMatches.length > 0) {
        matches.push({
          type: 'czesci',
          title: `WYNIKI WYSZUKIWANIA CZĘŚCI: ${parsedQuery.brand || ''} ${parsedQuery.model || ''} ${parsedQuery.partType || ''}`.trim(),
          items: partMatches.slice(0, 50)
        });
      }

    }

    // --- LOGIKA DLA AKCESORIÓW ---
    if (parsedQuery.category === 'akcesoria') {
      const accMatches = allData.akcesoria.filter(acc => {
        if (acc._forceInclude) return true;
        if (parsedQuery.accessoryType) {
          const aType = normalize(acc.accessoryType || '');
          const qType = normalize(parsedQuery.accessoryType);
          const title = normalize(acc.title);
          if (!aType.includes(qType) && !qType.includes(aType) && !title.includes(qType)) return false;
        }
        if (parsedQuery.accessoryCondition) {
          const aCond = normalize(acc.accessoryCondition || '');
          const qCond = normalize(parsedQuery.accessoryCondition);
          if (!aCond.includes(qCond) && !qCond.includes(aCond)) return false;
        }
        if (parsedQuery.location) {
          if (!locationMatch(acc.location, parsedQuery.location)) return false;
        }
        if (parsedQuery.minPrice != null && acc.price < parsedQuery.minPrice) return false;
        if (parsedQuery.maxPrice != null && acc.price > parsedQuery.maxPrice) return false;

        // Słowa kluczowe (szukamy w tytule/opisie)
        if (parsedQuery.keywords.length > 0) {
          const accText = normalize(`${acc.title} ${acc.description}`);
          // Jeśli słowo kluczowe jest częścią typu akcesorium, to może być już obsłużone wyżej, ale dla pewności sprawdzamy tekst
          if (!parsedQuery.keywords.every(kw => accText.includes(normalize(kw)))) return false;
        }
        return true;
      });

      if (accMatches.length > 0) {
        matches.push({
          type: 'akcesoria',
          title: `WYNIKI WYSZUKIWANIA: ${parsedQuery.accessoryType || 'Akcesoria'}`,
          items: accMatches.slice(0, 50)
        });

      }


    }

    // --- LOGIKA DLA USŁUG ---
    if (parsedQuery.category === 'uslugi') {
      const servMatches = allData.uslugi.filter(serv => {
        if (serv._forceInclude) return true;
        if (parsedQuery.serviceType) {
          const sType = normalize(serv.serviceType || '');
          const qType = normalize(parsedQuery.serviceType);
          const title = normalize(serv.title);
          if (!sType.includes(qType) && !qType.includes(sType) && !title.includes(qType)) return false;
        }
        if (parsedQuery.serviceScope) {
          const sScope = normalize(serv.serviceScope || '');
          const qScope = normalize(parsedQuery.serviceScope);
          if (!sScope.includes(qScope) && !qScope.includes(sScope)) return false;
        }
        if (parsedQuery.location) {
          if (!locationMatch(serv.location, parsedQuery.location)) return false;
        }
        if (parsedQuery.minPrice != null && serv.price < parsedQuery.minPrice) return false;
        if (parsedQuery.maxPrice != null && serv.price > parsedQuery.maxPrice) return false;

        if (parsedQuery.keywords.length > 0) {
          const servText = normalize(`${serv.title} ${serv.description}`);
          if (!parsedQuery.keywords.every(kw => servText.includes(normalize(kw)))) return false;
        }
        return true;
      });

      if (servMatches.length > 0) {
        matches.push({
          type: 'uslugi',
          title: `WYNIKI WYSZUKIWANIA: ${parsedQuery.serviceType || 'Usługi'}`,
          items: servMatches.slice(0, 50)
        });
      }
    }

    // --- LOGIKA DLA WYDARZEŃ ---
    if (parsedQuery.category === 'wydarzenia') {
      const eventMatches = allData.wydarzenia.filter(evt => {
        // Note: Events are not in directMatchesRaw (unless we add them, but Listing model is only for listings)
        // If we want to support direct match for events, we need to query Event model too.
        // For now, user specific request regarding 'ogłoszenia' (Listings).
        if (parsedQuery.eventType) {
          const eType = normalize(evt.eventType || '');
          const qType = normalize(parsedQuery.eventType);
          const title = normalize(evt.title);
          if (!eType.includes(qType) && !qType.includes(eType) && !title.includes(qType)) return false;
        }
        if (parsedQuery.location) {
          const locText = evt.location || evt.address || '';
          if (!locationMatch(locText, parsedQuery.location)) return false;
        }

        // --- FILTROWANIE DATY ---
        if (parsedQuery.dateRange && (parsedQuery.dateRange.from || parsedQuery.dateRange.to)) {
          const eDate = new Date(evt.date); // obiekt Date
          if (parsedQuery.dateRange.from) {
            const fromDate = new Date(parsedQuery.dateRange.from);
            if (eDate < fromDate) return false;
          }
          if (parsedQuery.dateRange.to) {
            // Ustaw datę końcową na koniec dnia
            const toDate = new Date(parsedQuery.dateRange.to);
            toDate.setHours(23, 59, 59, 999);
            if (eDate > toDate) return false;
          }
        } else if (parsedQuery.eventDate) {
          // Fallback dla starego eventDate
          const eDateStr = new Date(evt.date).toISOString().split('T')[0];
          if (eDateStr !== parsedQuery.eventDate) return false;
        }

        // --- FILTROWANIE CENY ---
        // Jeśli darmowe (maxPrice === 0) -> isPaid musi być false LUB price === 0
        if (parsedQuery.maxPrice === 0) {
          if (evt.isPaid && evt.price > 0) return false;
        } else {
          // Standardowe filtrowanie ceny
          if (parsedQuery.minPrice != null && evt.price < parsedQuery.minPrice) return false;
          if (parsedQuery.maxPrice != null && evt.price > parsedQuery.maxPrice) return false;
        }

        if (parsedQuery.keywords.length > 0) {
          // Add location to search scope so if "Warszawa" is a keyword, it matches
          const evtText = normalize(`${evt.title} ${evt.description} ${evt.location || ''} ${evt.address || ''}`);
          if (!parsedQuery.keywords.some(kw => evtText.includes(normalize(kw)))) return false;
        }
        return true;
      });

      if (eventMatches.length > 0) {
        matches.push({
          type: 'wydarzenia',
          title: `WYNIKI WYSZUKIWANIA: ${parsedQuery.eventType || 'Wydarzenia'}`,
          items: eventMatches.slice(0, 20)
        });
      }
    }

    // --- LOGIKA DLA GRUP ---
    if (parsedQuery.category === 'grupy') {
      const groupMatches = allData.grupy.filter(grp => {
        // Same for groups
        if (parsedQuery.groupType) {
          const gType = normalize(grp.groupType || '');
          const qType = normalize(parsedQuery.groupType);
          const name = normalize(grp.name);
          if (!gType.includes(qType) && !qType.includes(gType) && !name.includes(qType)) return false;
        }
        if (parsedQuery.location) {
          const grpText = normalize(`${grp.name} ${grp.description}`);
          const qLoc = normalize(parsedQuery.location);
          if (!grpText.includes(qLoc)) return false;
        }
        if (parsedQuery.keywords.length > 0) {
          const grpText = normalize(`${grp.name} ${grp.description} ${grp.location || ''}`);
          if (!parsedQuery.keywords.every(kw => grpText.includes(normalize(kw)))) return false;
        }
        return true;
      });

      if (groupMatches.length > 0) {
        matches.push({
          type: 'grupy',
          title: `WYNIKI WYSZUKIWANIA: ${parsedQuery.groupType || 'Grupy'}`,
          items: groupMatches.slice(0, 50)
        });
      }
    }

    // Logika dla samochodów
    if (parsedQuery.category === 'samochody' || !parsedQuery.category) {
      const carMatches = allData.samochody.filter(car => {
        if (car._forceInclude) return true;
        if (parsedQuery.brand && !normalize(car.brand).includes(normalize(parsedQuery.brand))) return false;
        if (parsedQuery.model && !normalize(car.model).includes(normalize(parsedQuery.model))) return false;
        if (parsedQuery.minPrice != null && car.price < parsedQuery.minPrice) return false;
        if (parsedQuery.maxPrice != null && car.price > parsedQuery.maxPrice) return false;
        if (parsedQuery.location) {
          if (!locationMatch(car.location, parsedQuery.location)) return false;
        }
        if (!parsedQuery.brand && !parsedQuery.model && parsedQuery.keywords.length > 0) {
          const carText = normalize(`${car.title} ${car.description}`);
          if (!parsedQuery.keywords.every(kw => carText.includes(normalize(kw)))) return false;
        }
        return true;
      });

      if (carMatches.length > 0) {
        matches.push({
          type: 'samochody',
          title: `WYNIKI WYSZUKIWANIA: ${parsedQuery.brand || ''} ${parsedQuery.model || ''}`.trim(),
          items: carMatches.slice(0, 50)
        });
      }
    }

    // KROK 5: Generowanie odpowiedzi tekstowej AI
    const totalMatches = matches.reduce((acc, m) => acc + m.items.length, 0);

    const dateInfo = parsedQuery.dateRange
      ? `Zakres dat: ${parsedQuery.dateRange.from || '?'} → ${parsedQuery.dateRange.to || '?'}`
      : 'Zakres dat: brak (szukaj wszystkiego)';

    // --- DYNAMICZNE PODPOWIEDZI DLA BRAKU WYNIKÓW ---
    const getCategoryHints = (cat) => {
      switch (cat) {
        case 'samochody': return 'marka, model, zakres cenowy, rocznik, lokalizacja';
        case 'czesci': return 'typ części, marka/model pojazdu, cena';
        case 'akcesoria': return 'typ akcesorium (np. wideorejestrator, dywaniki), cena';
        case 'uslugi': return 'typ usługi (np. mechanik, wulkanizacja), lokalizacja';
        case 'wydarzenia': return 'typ wydarzenia (np. zlot, wyścig, targi), data (np. "w ten weekend", "w grudniu"), lokalizacja';
        case 'grupy': return 'typ grupy (np. klub, forum miłośników), model auta, lokalizacja';
        default: return 'konkretna kategoria, słowa kluczowe, lokalizacja';
      }
    };

    const activeCategory = parsedQuery.category || 'ogólne';
    const suggestedRefinements = getCategoryHints(activeCategory);

    const systemPrompt = totalMatches > 0
      ? `Jesteś asystentem MotoSport.
Twoim zadaniem jest podsumowanie wyników wyszukiwania.
Zasady:
- Odpowiadaj zwięźle, bez HTML.
- Jeśli znaleziono wyniki ("matches"), napisz: "Oto znalezione ogłoszenia dla [zapytanie]:" lub podobnie.
- Nie wymieniaj listy wyników w tekście, bo są wyświetlane poniżej.

Kontekst:
Znaleziono pasujących: ${totalMatches}.
Lokalizacja: ${parsedQuery.location || 'Cała Polska'}.
${dateInfo}
`
      : `Jesteś asystentem MotoSport.
Brak dopasowań w bazie do zapytania w kategorii: ${activeCategory.toUpperCase()}.
Zasady:
- Odpowiadaj uprzejmie, krótko i bez HTML.
- NIE wymyślaj ogłoszeń, których nie ma.
- Poinformuj użytkownika, że nie znaleziono wyników dla podanych kryteriów.
- Zasugeruj doprecyzowanie zapytania, wymieniając TYLKO pola istotne dla tej kategorii: ${suggestedRefinements}.
- Nie wspominaj o innych kategoriach, jeśli użytkownik jest w konkretnej (np. jeśli szuka auta, nie pisz o wydarzeniach).
- Przykład: "Nie znalazłem żadnych ogłoszeń. Spróbuj zmienić markę, model lub poszerzyć zakres cenowy."

Kontekst:
Lokalizacja: ${parsedQuery.location || 'Cała Polska'}.
${dateInfo}
`;

    const responseCompletion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 200
    });

    const aiResponse = responseCompletion.choices[0].message.content.trim();

    res.json({
      response: aiResponse,
      matches,
      conversationHistory: [
        ...conversationHistory,
        { role: "user", content: message },
        { role: "assistant", content: aiResponse }
      ]
    });

  } catch (error) {
    console.error('Błąd w /api/ai/chat:', error);
    res.status(500).json({
      message: 'Błąd serwera AI',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});
