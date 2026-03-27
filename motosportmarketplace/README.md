# Dokumentacja Techniczna - MotoSport Platform

## 📋 Spis Treści
1. [Technologie](#technologie)
2. [Struktura Projektu](#struktura-projektu)
3. [Backend - Opis Plików](#backend---opis-plików)
4. [Frontend - Opis Plików](#frontend---opis-plików)
5. [Stylowanie i Wygląd Sekcji](#stylowanie-i-wygląd-sekcji)

---

## 🛠 Technologie

### Backend
- **Node.js** - Środowisko uruchomieniowe JavaScript
- **Express.js** - Framework webowy dla Node.js
- **MongoDB** - Baza danych NoSQL
- **Mongoose** - ODM (Object Data Modeling) dla MongoDB
- **Multer** - Middleware do obsługi uploadu plików (zdjęcia)
- **JWT (jsonwebtoken)** - Autoryzacja i uwierzytelnianie użytkowników
- **bcryptjs** - Hashowanie haseł
- **express-validator** - Walidacja danych wejściowych
- **dotenv** - Zarządzanie zmiennymi środowiskowymi
- **CORS** - Cross-Origin Resource Sharing

### Frontend
- **React 18** - Biblioteka JavaScript do budowy interfejsu użytkownika
- **React Router DOM 6** - Routing i nawigacja między stronami
- **Styled Components 6** - CSS-in-JS dla stylowania komponentów
- **Axios** - Biblioteka HTTP do komunikacji z API
- **@lottiefiles/dotlottie-react** - Animacje Lottie
- **React Scripts** - Narzędzia do budowania aplikacji React

---

## 📁 Struktura Projektu

```
MotoSport/j/
├── backend/          # Serwer Node.js/Express
│   ├── config.env    # Zmienne środowiskowe
│   ├── middleware/   # Middleware (autoryzacja)
│   ├── models/       # Schematy Mongoose (User, Group, Event, itp.)
│   ├── routes/       # Endpointy API
│   ├── server.js     # Główny plik serwera
│   ├── uploads/      # Przechowywanie zdjęć
│   └── utils/        # Funkcje pomocnicze
├── frontend/         # Aplikacja React
│   ├── public/       # Statyczne pliki (ikony, obrazy)
│   └── src/
│       ├── components/  # Komponenty React
│       ├── context/     # Context API (AuthContext)
│       ├── App.js       # Główny komponent aplikacji
│       ├── index.js    # Punkt wejścia aplikacji
│       └── index.css    # Globalne style CSS
└── package.json      # Konfiguracja root projektu
```

---

## 🔧 Backend - Opis Plików

### `server.js`
**Lokalizacja:** `/backend/server.js`

**Funkcja:** Główny plik serwera Express, który inicjalizuje aplikację, konfiguruje middleware, definiuje endpointy API i zarządza połączeniem z MongoDB.

**Zawiera:**
- Konfigurację Express i middleware (CORS, JSON parser, Multer)
- Schemat ogłoszeń (Listing) w MongoDB
- Endpointy API dla:
  - Statystyk platformy (`/api/stats`)
  - Ogłoszeń (`/api/listings`, `/api/listings/:category`, `/api/listings/my`)
  - Szczegółów ogłoszenia (`/api/listing/:id`)
  - Profilu użytkownika (`/api/user/:id`)
  - Wyszukiwania użytkowników (`/api/users/search`)
- SSE (Server-Sent Events) dla real-time powiadomień
- Serwowanie statycznych plików (zdjęcia z folderu `uploads/`)

**Zmiana stylu:** Brak - to plik backendowy, nie zawiera stylów.

---

### `middleware/auth.js`
**Lokalizacja:** `/backend/middleware/auth.js`

**Funkcja:** Middleware do autoryzacji użytkowników. Weryfikuje token JWT i dołącza informacje o użytkowniku do obiektu `req`.

**Zawiera:**
- `auth` - Middleware dla zwykłych użytkowników
- `adminAuth` - Middleware dla administratorów

**Zmiana stylu:** Brak - to middleware backendowy.

---

### `models/User.js`
**Lokalizacja:** `/backend/models/User.js`

**Funkcja:** Schemat Mongoose dla użytkowników. Definiuje strukturę danych użytkownika, metody hashowania haseł i generowania tokenów JWT.

**Zawiera:**
- Pola: `username`, `email`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `profileImage`, `rating`, `totalRatings`, `totalReviews`, `isVerified`, `role`, `notifications`
- Pre-save hook do hashowania haseł
- Metody: `comparePassword()`, `generateAuthToken()`, `toJSON()`

**Zmiana stylu:** Brak - to model danych.

---

### `models/Group.js`
**Lokalizacja:** `/backend/models/Group.js`

**Funkcja:** Schemat Mongoose dla grup. Definiuje strukturę danych grup (społeczności użytkowników).

**Zawiera:**
- Pola: `name`, `description` (opcjonalne), `creator`, `admins`, `members`, `category`, `image`, `isPublic`, `isApproved`, `memberCount`
- Indeksy dla wydajności: `category`, `creator`, `members.user`

**Zmiana stylu:** Brak - to model danych.

---

### `models/Event.js`
**Lokalizacja:** `/backend/models/Event.js`

**Funkcja:** Schemat Mongoose dla wydarzeń. Definiuje strukturę danych wydarzeń motoryzacyjnych.

**Zawiera:**
- Pola: `title`, `description`, `date`, `location` (name, address, coordinates), `organizer`, `participants`, `image`, `gallery`, `isPaid`, `price`, `maxParticipants`, `category`, `status`, `comments`, `updates`

**Zmiana stylu:** Brak - to model danych.

---

### `models/Message.js`
**Lokalizacja:** `/backend/models/Message.js`

**Funkcja:** Schemat Mongoose dla wiadomości prywatnych między użytkownikami.

**Zmiana stylu:** Brak - to model danych.

---

### `models/Notification.js`
**Lokalizacja:** `/backend/models/Notification.js`

**Funkcja:** Schemat Mongoose dla powiadomień użytkowników.

**Zmiana stylu:** Brak - to model danych.

---

### `models/Post.js`
**Lokalizacja:** `/backend/models/Post.js`

**Funkcja:** Schemat Mongoose dla postów w grupach.

**Zmiana stylu:** Brak - to model danych.

---

### `models/Review.js`
**Lokalizacja:** `/backend/models/Review.js`

**Funkcja:** Schemat Mongoose dla recenzji użytkowników.

**Zmiana stylu:** Brak - to model danych.

---

### `models/ObservedItem.js`
**Lokalizacja:** `/backend/models/ObservedItem.js`

**Funkcja:** Schemat Mongoose dla obserwowanych elementów (ogłoszenia, grupy, wydarzenia).

**Zmiana stylu:** Brak - to model danych.

---

### `routes/auth.js`
**Lokalizacja:** `/backend/routes/auth.js`

**Funkcja:** Router Express dla autoryzacji - rejestracja, logowanie, zarządzanie profilem.

**Zawiera:**
- `POST /register` - Rejestracja użytkownika z walidacją
- `POST /login` - Logowanie użytkownika
- `GET /profile` - Pobranie profilu użytkownika
- `PUT /profile` - Aktualizacja profilu
- `PUT /change-password` - Zmiana hasła

**Zmiana stylu:** Brak - to endpointy API.

---

### `routes/user.js`
**Lokalizacja:** `/backend/routes/user.js`

**Funkcja:** Router Express dla operacji związanych z użytkownikami, grupami, wydarzeniami, recenzjami i obserwowanymi elementami.

**Zawiera:**
- Upload zdjęcia profilowego
- Zarządzanie grupami (tworzenie, edycja, usuwanie, dołączanie, opuszczanie)
- Zarządzanie wydarzeniami (tworzenie, edycja, usuwanie, dołączanie, komentarze)
- System recenzji użytkowników
- Obserwowane elementy (dodawanie/usuwanie)
- Wyszukiwanie użytkowników
- Ustawienia powiadomień

**Zmiana stylu:** Brak - to endpointy API.

---

### `routes/messages.js`
**Lokalizacja:** `/backend/routes/messages.js`

**Funkcja:** Router Express dla wiadomości prywatnych między użytkownikami.

**Zmiana stylu:** Brak - to endpointy API.

---

### `routes/posts.js`
**Lokalizacja:** `/backend/routes/posts.js`

**Funkcja:** Router Express dla postów w grupach.

**Zmiana stylu:** Brak - to endpointy API.

---

### `routes/notifications.js`
**Lokalizacja:** `/backend/routes/notifications.js`

**Funkcja:** Router Express dla powiadomień użytkowników.

**Zmiana stylu:** Brak - to endpointy API.

---

### `utils/notificationHelpers.js`
**Lokalizacja:** `/backend/utils/notificationHelpers.js`

**Funkcja:** Funkcje pomocnicze do tworzenia różnych typów powiadomień (wiadomości, komentarze, wydarzenia, potwierdzenia).

**Zawiera:**
- `createNotification()` - Uniwersalna funkcja tworzenia powiadomień
- `notificationHelpers` - Obiekt z funkcjami dla różnych typów powiadomień:
  - `newMessage()` - Nowa wiadomość
  - `newMessageRequest()` - Prośba o wiadomość
  - `newComment()` - Nowy komentarz
  - `eventJoin()` - Dołączenie do wydarzenia
  - `eventComment()` - Komentarz w wydarzeniu
  - `listingConfirmation()` - Potwierdzenie dodania ogłoszenia
  - I wiele innych...

**Zmiana stylu:** Brak - to funkcje pomocnicze.

---

### `config.env`
**Lokalizacja:** `/backend/config.env`

**Funkcja:** Plik konfiguracyjny ze zmiennymi środowiskowymi (MongoDB URI, JWT Secret, Port).

**Zmiana stylu:** Brak - to plik konfiguracyjny.

---

## 🎨 Frontend - Opis Plików

### `App.js`
**Lokalizacja:** `/frontend/src/App.js`

**Funkcja:** Główny komponent aplikacji React. Definiuje routing i strukturę aplikacji.

**Zawiera:**
- `BrowserRouter` - Router React Router DOM
- `AuthProvider` - Provider kontekstu autoryzacji
- `Header` - Komponent nagłówka (widoczny na wszystkich stronach)
- `Footer` - Komponent stopki (widoczny na wszystkich stronach)
- Definicje tras:
  - `/` - Strona główna (Home)
  - `/dodaj` - Dodawanie ogłoszenia (AddListing)
  - `/ogloszenie/:id` - Szczegóły ogłoszenia (ListingDetail)
  - `/kategoria/:category` - Lista ogłoszeń w kategorii (CategoryListings)
  - `/my-listings` - Moje ogłoszenia (MyListings)
  - `/user/:id` - Profil użytkownika (UserProfile)
  - `/login` - Logowanie (Login)
  - `/register` - Rejestracja (Register)
  - `/profile` - Profil użytkownika (Profile)
  - `/events` - Lista wydarzeń (Events)
  - `/groups` - Lista grup (Groups)
  - `/groups/:groupId` - Feed grupy (GroupFeed)
  - `/events/:eventId` - Szczegóły wydarzenia (EventDetail)
  - `/messages` - Wiadomości (Messages)
  - `/reviews` - Recenzje (Reviews)
  - `/watched` - Obserwowane (Watched)

**Zmiana stylu:** 
- `AppContainer` - Tło aplikacji (`background-color: var(--color-bg)`)
- `MainContent` - Padding-top dla głównej zawartości (`padding-top: 70px`)

---

### `index.js`
**Lokalizacja:** `/frontend/src/index.js`

**Funkcja:** Punkt wejścia aplikacji React. Renderuje główny komponent `App` do elementu `root`.

**Zawiera:**
- Import `index.css` dla globalnych stylów
- Renderowanie `App` w trybie Strict Mode

**Zmiana stylu:** Brak - to plik renderujący.

---

### `index.css`
**Lokalizacja:** `/frontend/src/index.css`

**Funkcja:** Globalne style CSS dla całej aplikacji.

**Zawiera:**
- Reset CSS (`* { margin: 0; padding: 0; box-sizing: border-box; }`)
- Zmienne CSS (`:root`):
  - `--color-bg: #000000`
  - `--color-primary: #FFFFFF`
  - `--color-text: #FFFFFF`
  - `--color-text-light: #CCCCCC`
  - `--shadow: 0 2px 10px rgba(255, 255, 255, 0.1)`
- Style dla `body` (font-family: Inter)
- Style dla Material Icons
- Style dla formularzy (`.form-group`, `.form-group input`, `.form-group select`)
- Style dla przycisków (`.btn-primary`, `.btn-secondary`)
- Style dla kart (`.card`)
- Style dla grid (`.grid-2`, `.grid-3`, `.grid-4`)

**Zmiana stylu:** Tutaj zmienia się globalny wygląd aplikacji (kolory, czcionki, style formularzy).

---

### `context/AuthContext.js`
**Lokalizacja:** `/frontend/src/context/AuthContext.js`

**Funkcja:** Context API dla zarządzania stanem autoryzacji użytkownika w całej aplikacji.

**Zawiera:**
- Stan: `user`, `token`, `loading`
- Funkcje: `login()`, `register()`, `logout()`, `updateProfile()`, `changePassword()`, `refreshUserProfile()`
- Automatyczne ustawianie nagłówka Authorization w Axios
- Zapisywanie tokenu w localStorage

**Zmiana stylu:** Brak - to Context API.

---

### `components/Header.js`
**Lokalizacja:** `/frontend/src/components/Header.js`

**Funkcja:** Komponent nagłówka aplikacji (navbar) widoczny na wszystkich stronach.

**Zawiera:**
- Logo aplikacji (obrazek + tekst)
- Nawigacja (linki do różnych sekcji)
- Menu użytkownika (profil, wiadomości, powiadomienia, wylogowanie)
- Ikona powiadomień z licznikiem nieprzeczytanych

**Zmiana stylu:**
- `HeaderContainer` - Tło nagłówka (`background: #000000`), pozycja fixed, z-index, border-bottom
- `Logo` - Styl logo i linku
- `LogoImage` - Wysokość logo (`height: 35px`)
- `NavLink` - Style linków nawigacyjnych (kolor, hover, active)
- `UserMenu` - Menu użytkownika (dropdown)
- Responsywność dla urządzeń mobilnych

---

### `components/Footer.js`
**Lokalizacja:** `/frontend/src/components/Footer.js`

**Funkcja:** Komponent stopki aplikacji widoczny na wszystkich stronach.

**Zawiera:**
- Sekcje: "Strona", "Konto", "Informacje", "Kontakt"
- Linki do różnych sekcji aplikacji
- Informacje kontaktowe (email, telefon, adres)

**Zmiana stylu:**
- `FooterContainer` - Tło stopki (`background: #000000`), padding, border-top (`border-top: 3px solid #FF0B55`)
- `FooterSectionTitle` - Tytuły sekcji (kolor `#FF0B55`, font-weight: 700, uppercase)
- `FooterLink` - Style linków (kolor `#CCCCCC`, hover)
- `FooterText` - Style tekstu kontaktowego
- Responsywność dla urządzeń mobilnych

---

### `components/Home.js`
**Lokalizacja:** `/frontend/src/components/Home.js`

**Funkcja:** Komponent strony głównej aplikacji. Wyświetla sekcje: hero, kategorie, najnowsze ogłoszenia, nadchodzące wydarzenia, popularne grupy, CTA, "Jak to działa", statystyki.

**Zawiera:**
- Hero Section - Animacja Lottie i tekst powitalny
- Sekcja kategorii - Karty kategorii (Samochody, Części, Akcesoria, Usługi)
- Najnowsze ogłoszenia - Karuzela z najnowszymi ogłoszeniami
- Nadchodzące wydarzenia - Karuzela z nadchodzącymi wydarzeniami
- Popularne grupy - Lista 6 najpopularniejszych grup
- CTA Section - "Rozpocznij już dziś" z przyciskami
- Sekcja "Jak to działa" - 3 kroki (Zarejestruj się, Dodaj ogłoszenie, Znajdź swoje auto)
- Sekcja statystyk - Liczniki (ogłoszenia, użytkownicy, wydarzenia, grupy)

**Zmiana stylu:**
- `HomeContainer` - Tło strony (`background: #000000`)
- `HeroSection` - Sekcja hero (padding, overflow)
- `HeroContent` - Grid layout (2 kolumny na desktop)
- `HeroText` - Style tekstu hero (font-size: 5rem, kolor `#FF0B55` dla highlight)
- `CategoryCard` - Style kart kategorii (hover, border-radius)
- `CarouselContainer` - Style karuzeli (overflow, pozycjonowanie)
- `CarouselTrack` - Track karuzeli (transform, transition)
- `EventCard` - Style kart wydarzeń
- `GroupCard` - Style kart grup
- `StatsSection` - Sekcja statystyk (tło `#000000`, padding)
- Responsywność dla urządzeń mobilnych

---

### `components/AddListing.js`
**Lokalizacja:** `/frontend/src/components/AddListing.js`

**Funkcja:** Formularz dodawania nowego ogłoszenia.

**Zawiera:**
- Formularz z polami: tytuł, opis (rich text editor), kategoria, cena, lokalizacja, kontakt, zdjęcia (max 5)
- Rich text editor dla opisu (formatowanie tekstu)
- Upload wielu zdjęć
- Automatyczne wybieranie kategorii z URL (query parameter `?category=...`)

**Zmiana stylu:**
- `AddListingContainer` - Tło strony (`background: #000000`, padding)
- `FormContainer` - Kontener formularza (border: `3px solid #FFFFFF`, padding)
- `Title` - Tytuł strony (font-size: 3rem, uppercase, Montserrat)
- `FormRow` - Grid layout dla pól formularza (2 kolumny)
- `SubmitButton` - Przycisk submit (tło `#FF0B55`, hover: `#FFFFFF`)
- `EditorContainer` - Kontener rich text editora
- `Toolbar` - Toolbar editora (przyciski formatowania)
- `EditorContent` - Zawartość editora (contentEditable div)
- Responsywność dla urządzeń mobilnych

---

### `components/ListingDetail.js`
**Lokalizacja:** `/frontend/src/components/ListingDetail.js`

**Funkcja:** Strona szczegółów pojedynczego ogłoszenia.

**Zawiera:**
- Wyświetlanie pełnych informacji o ogłoszeniu
- Galeria zdjęć
- Informacje o sprzedawcy
- Przycisk "Obserwuj" (HeartButton)
- Przycisk kontaktu
- Edycja/usuwanie (jeśli użytkownik jest właścicielem)

**Zmiana stylu:**
- `DetailContainer` - Tło strony (`background: #000000`, padding)
- `DetailContent` - Layout strony (grid lub flex)
- `ImageGallery` - Galeria zdjęć (carousel)
- `ListingInfo` - Informacje o ogłoszeniu (tytuł, cena, opis)
- `SellerInfo` - Informacje o sprzedawcy (karta z avatarem)
- Style przycisków i linków
- Responsywność dla urządzeń mobilnych

---

### `components/CategoryListings.js`
**Lokalizacja:** `/frontend/src/components/CategoryListings.js`

**Funkcja:** Lista ogłoszeń w danej kategorii (samochody, części, akcesoria, usługi).

**Zawiera:**
- Nagłówek kategorii z opisem
- Formularz wyszukiwania i filtrowania (tytuł, min/max cena, lokalizacja)
- Lista ogłoszeń (jedno pod drugim, layout poziomy: zdjęcie 50% szerokości, tekst 50%)
- Przycisk "Dodaj ogłoszenie" z automatycznym wyborem kategorii
- Paginacja

**Zmiana stylu:**
- `CategoryContainer` - Tło strony (`background: #000000`, padding)
- `CategoryHeader` - Nagłówek kategorii (text-align: center, czerwona linia nad tytułem)
- `CategoryTitle` - Tytuł kategorii (font-size: 4rem, uppercase, Montserrat)
- `SearchSection` - Sekcja wyszukiwania (tło z blur, border, padding)
- `ListingsGrid` - Grid ogłoszeń (`display: flex`, `flex-direction: column`, `gap: 40px`)
- `NewListingCard` - Karta ogłoszenia (height: `400px`, `flex-direction: row`)
- `CardImage` - Zdjęcie ogłoszenia (`width: 50%`, `height: 100%`, `border-right`)
- `CardContent` - Zawartość karty (`width: 50%`, `padding: 25px 30px`)
- `CardTitle`, `CardPrice`, `CardLocation`, `CardCategory`, `CardDescription`, `CardDate` - Style poszczególnych elementów karty
- Responsywność dla urządzeń mobilnych

---

### `components/MyListings.js`
**Lokalizacja:** `/frontend/src/components/MyListings.js`

**Funkcja:** Strona "Moje ogłoszenia" - lista ogłoszeń zalogowanego użytkownika.

**Zawiera:**
- Formularz wyszukiwania i filtrowania (tytuł, min/max cena, lokalizacja)
- Lista ogłoszeń użytkownika (ten sam layout co CategoryListings)
- Paginacja
- Statystyki (liczba ogłoszeń)
- Przycisk "Dodaj ogłoszenie"

**Zmiana stylu:**
- `MyListingsContainer` - Tło strony (`background: #000000`, padding)
- `SearchSection` - Sekcja wyszukiwania (tło z blur, border, padding)
- `ListingsGrid` - Grid ogłoszeń (ten sam layout co CategoryListings)
- `NewListingCard`, `CardImage`, `CardContent` - Style identyczne jak w CategoryListings
- `Pagination` - Style paginacji (przyciski numerów stron)
- Responsywność dla urządzeń mobilnych

---

### `components/ListingCard.js`
**Lokalizacja:** `/frontend/src/components/ListingCard.js`

**Funkcja:** Komponent karty ogłoszenia (używany w karuzeli na stronie głównej).

**Zawiera:**
- Miniaturka zdjęcia
- Tytuł, cena, lokalizacja, kategoria
- Przycisk "Obserwuj" (HeartButton)

**Zmiana stylu:**
- `ListingCard` - Karta ogłoszenia (background, border, padding, hover effect)
- `CardImage` - Zdjęcie ogłoszenia (height, object-fit)
- `CardContent` - Zawartość karty (padding)
- `CardTitle`, `CardPrice`, `CardLocation`, `CardCategory` - Style elementów
- Responsywność dla urządzeń mobilnych

---

### `components/Groups.js`
**Lokalizacja:** `/frontend/src/components/Groups.js`

**Funkcja:** Strona listy grup i tworzenia nowych grup.

**Zawiera:**
- Lista wszystkich grup
- Modal tworzenia grupy (nazwa, kategoria, obraz, publiczna/prywatna)
- Modal edycji grupy
- Filtrowanie grup po kategorii
- Wyszukiwanie grup

**Zmiana stylu:**
- `GroupsContainer` - Tło strony (`background: #000000`, padding)
- `GroupsHeader` - Nagłówek strony (tytuł, przycisk dodawania)
- `GroupsGrid` - Grid grup (grid layout)
- `GroupCard` - Karta grupy (border, padding, hover effect)
- `GroupImage` - Zdjęcie grupy (width, height, object-fit)
- `Modal` - Style modala (overlay, tło, padding, border)
- `FormGroup`, `Label`, `Input`, `Select` - Style formularza
- `SubmitButton` - Przycisk submit (tło `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/GroupFeed.js`
**Lokalizacja:** `/frontend/src/components/GroupFeed.js`

**Funkcja:** Strona feedu grupy - wyświetla posty członków grupy.

**Zawiera:**
- Hero Section - Duże zdjęcie grupy, tytuł, liczba członków, kategoria, przycisk "Obserwuj"
- Formularz tworzenia posta (rich text editor)
- Lista postów członków grupy
- Edycja/usuwanie postów (jeśli użytkownik jest autorem)
- Komentarze do postów

**Zmiana stylu:**
- `FeedContainer` - Tło strony (`background: #000000`, padding)
- `GroupHero` - Hero section grupy (height, position relative, overflow)
- `GroupHeroImage` - Duże zdjęcie grupy (width: 100%, height, object-fit: cover)
- `GroupHeroContent` - Zawartość hero (overlay z informacjami)
- `CreatePostSection` - Sekcja tworzenia posta (border, padding, background)
- `EditorContainer`, `Toolbar`, `EditorContent` - Rich text editor dla postów
- `PostCard` - Karta posta (border, padding, margin-bottom)
- `PostText` - Tekst posta (renderowanie HTML z `dangerouslySetInnerHTML`)
- Style dla HTML w postach (p, ul, ol, li, strong, em, u)
- Responsywność dla urządzeń mobilnych

---

### `components/Events.js`
**Lokalizacja:** `/frontend/src/components/Events.js`

**Funkcja:** Strona listy wydarzeń i tworzenia nowych wydarzeń.

**Zawiera:**
- Lista wszystkich wydarzeń
- Modal tworzenia wydarzenia (tytuł, opis z rich text editor, data, lokalizacja, obraz, kategoria, cena)
- Modal edycji wydarzenia
- Filtrowanie wydarzeń po kategorii
- Wyszukiwanie wydarzeń

**Zmiana stylu:**
- `EventsContainer` - Tło strony (`background: #000000`, padding)
- `EventsHeader` - Nagłówek strony (tytuł, przycisk dodawania)
- `EventsGrid` - Grid wydarzeń (grid layout)
- `EventCard` - Karta wydarzenia (border, padding, hover effect)
- `EventImage` - Zdjęcie wydarzenia (width, height, object-fit)
- `Modal` - Style modala (overlay, tło, padding, border)
- `FormGroup`, `Label`, `Input`, `Select`, `TextArea` - Style formularza
- `EditorContainer`, `Toolbar`, `EditorContent` - Rich text editor dla opisu wydarzenia
- `SubmitButton` - Przycisk submit (tło `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/EventDetail.js`
**Lokalizacja:** `/frontend/src/components/EventDetail.js`

**Funkcja:** Strona szczegółów pojedynczego wydarzenia.

**Zawiera:**
- Wyświetlanie pełnych informacji o wydarzeniu
- Zdjęcie główne i galeria
- Informacje o organizatorze
- Przycisk "Dołącz"/"Zrezygnuj"
- Komentarze i odpowiedzi
- Aktualizacje wydarzenia

**Zmiana stylu:**
- `DetailContainer` - Tło strony (`background: #000000`, padding)
- `DetailContent` - Layout strony (grid lub flex)
- `EventImage` - Zdjęcie wydarzenia (width, height, object-fit)
- `EventInfo` - Informacje o wydarzeniu (tytuł, data, lokalizacja, opis)
- `DescriptionText` - Opis wydarzenia (renderowanie HTML z `dangerouslySetInnerHTML`)
- Style dla HTML w opisie (p, ul, ol, li, strong, em, u)
- `CommentsSection` - Sekcja komentarzy (border, padding)
- `CommentCard` - Karta komentarza (border, padding, margin-bottom)
- Responsywność dla urządzeń mobilnych

---

### `components/Login.js`
**Lokalizacja:** `/frontend/src/components/Login.js`

**Funkcja:** Formularz logowania użytkownika.

**Zawiera:**
- Pola: email, hasło
- Przycisk "Zaloguj się"
- Link do rejestracji

**Zmiana stylu:**
- `LoginContainer` - Tło strony (`background: #000000`, padding, min-height: 100vh)
- `LoginForm` - Formularz logowania (max-width, margin auto, padding, border: `3px solid #FFFFFF`)
- `Title` - Tytuł strony (font-size: 2.5rem, uppercase, Montserrat)
- `FormGroup`, `Label`, `Input` - Style formularza
- `SubmitButton` - Przycisk submit (tło `#FF0B55`, hover: `#FFFFFF`)
- `Link` - Link do rejestracji (kolor `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/Register.js`
**Lokalizacja:** `/frontend/src/components/Register.js`

**Funkcja:** Formularz rejestracji użytkownika.

**Zawiera:**
- Pola: username, email, hasło, potwierdzenie hasła, imię, nazwisko, telefon, zdjęcie profilowe
- Upload zdjęcia profilowego
- Przycisk "Zarejestruj się"
- Link do logowania

**Zmiana stylu:**
- `RegisterContainer` - Tło strony (`background: #000000`, padding, min-height: 100vh)
- `RegisterForm` - Formularz rejestracji (max-width, margin auto, padding, border: `3px solid #FFFFFF`)
- `Title` - Tytuł strony (font-size: 2.5rem, uppercase, Montserrat)
- `FormRow` - Grid layout dla pól (2 kolumny na desktop)
- `FormGroup`, `Label`, `Input`, `FileInput` - Style formularza
- `SubmitButton` - Przycisk submit (tło `#FF0B55`, hover: `#FFFFFF`)
- `Link` - Link do logowania (kolor `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/Profile.js`
**Lokalizacja:** `/frontend/src/components/Profile.js`

**Funkcja:** Strona profilu zalogowanego użytkownika - edycja danych osobowych.

**Zawiera:**
- Wyświetlanie danych użytkownika
- Formularz edycji profilu (imię, nazwisko, telefon, zdjęcie profilowe)
- Zmiana hasła
- Ustawienia powiadomień

**Zmiana stylu:**
- `ProfileContainer` - Tło strony (`background: #000000`, padding)
- `ProfileHeader` - Nagłówek profilu (zdjęcie, imię, nazwisko)
- `ProfileForm` - Formularz profilu (border, padding)
- `FormGroup`, `Label`, `Input`, `FileInput` - Style formularza
- `SubmitButton` - Przycisk submit (tło `#FF0B55`)
- `Avatar` - Zdjęcie profilowe (width, height, border-radius)
- Responsywność dla urządzeń mobilnych

---

### `components/UserProfile.js`
**Lokalizacja:** `/frontend/src/components/UserProfile.js`

**Funkcja:** Strona profilu innego użytkownika (publiczny profil).

**Zawiera:**
- Informacje o użytkowniku (imię, nazwisko, zdjęcie, ocena)
- Lista ogłoszeń użytkownika
- Przycisk "Oceń użytkownika"
- Przycisk "Wyślij wiadomość"

**Zmiana stylu:**
- `ProfileContainer` - Tło strony (`background: #000000`, padding)
- `ProfileHeader` - Nagłówek profilu (zdjęcie, imię, nazwisko, ocena)
- `ListingsGrid` - Grid ogłoszeń użytkownika
- `ListingCard` - Karta ogłoszenia (border, padding, hover effect)
- `RatingSection` - Sekcja oceny (border, padding)
- `ActionButton` - Przyciski akcji (tło `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/Messages.js`
**Lokalizacja:** `/frontend/src/components/Messages.js`

**Funkcja:** Strona wiadomości prywatnych między użytkownikami.

**Zawiera:**
- Lista konwersacji
- Wysyłanie nowych wiadomości
- Wyświetlanie wiadomości w konwersacji
- Wyszukiwanie użytkowników do rozmowy

**Zmiana stylu:**
- `MessagesContainer` - Tło strony (`background: #000000`, padding)
- `MessagesList` - Lista konwersacji (border, padding)
- `ConversationCard` - Karta konwersacji (border, padding, hover effect)
- `MessageArea` - Obszar wiadomości (flex layout)
- `MessageList` - Lista wiadomości (scroll, padding)
- `MessageBubble` - Bańka wiadomości (border-radius, padding, background)
- `MessageInput` - Pole tekstowe wiadomości (border, padding)
- Responsywność dla urządzeń mobilnych

---

### `components/Notifications.js`
**Lokalizacja:** `/frontend/src/components/Notifications.js`

**Funkcja:** Komponent powiadomień (dropdown w headerze i pełna strona).

**Zawiera:**
- Lista powiadomień użytkownika
- Oznaczanie jako przeczytane
- Usuwanie powiadomień
- Licznik nieprzeczytanych powiadomień

**Zmiana stylu:**
- `NotificationsDropdown` - Dropdown powiadomień (position absolute, background, border, padding)
- `NotificationItem` - Pozycja powiadomienia (border-bottom, padding, hover effect)
- `NotificationIcon` - Ikona powiadomień z licznikiem (badge)
- Responsywność dla urządzeń mobilnych

---

### `components/Reviews.js`
**Lokalizacja:** `/frontend/src/components/Reviews.js`

**Funkcja:** Strona recenzji użytkowników.

**Zawiera:**
- Lista recenzji użytkowników
- Formularz dodawania recenzji
- Filtrowanie i sortowanie recenzji

**Zmiana stylu:**
- `ReviewsContainer` - Tło strony (`background: #000000`, padding)
- `ReviewsList` - Lista recenzji (flex layout)
- `ReviewCard` - Karta recenzji (border, padding, margin-bottom)
- `RatingStars` - Gwiazdki oceny (kolor, rozmiar)
- `Form` - Formularz recenzji (border, padding)
- `SubmitButton` - Przycisk submit (tło `#FF0B55`)
- Responsywność dla urządzeń mobilnych

---

### `components/Watched.js`
**Lokalizacja:** `/frontend/src/components/Watched.js`

**Funkcja:** Strona obserwowanych elementów (ogłoszenia, grupy, wydarzenia).

**Zawiera:**
- Lista obserwowanych ogłoszeń
- Lista obserwowanych grup
- Lista obserwowanych wydarzeń
- Usuwanie z obserwowanych

**Zmiana stylu:**
- `WatchedContainer` - Tło strony (`background: #000000`, padding)
- `WatchedSection` - Sekcja obserwowanych (margin-bottom)
- `WatchedGrid` - Grid obserwowanych elementów
- `WatchedCard` - Karta obserwowanego elementu (border, padding, hover effect)
- Responsywność dla urządzeń mobilnych

---

### `components/HeartButton.js`
**Lokalizacja:** `/frontend/src/components/HeartButton.js`

**Funkcja:** Komponent przycisku "Obserwuj" (serce) - dodawanie/usuwanie z obserwowanych.

**Zawiera:**
- Ikona serca (wypełniona/pusta)
- Funkcja dodawania/usuwania z obserwowanych
- Animacja kliknięcia

**Zmiana stylu:**
- `HeartButton` - Przycisk serca (border, padding, background transparent, cursor pointer)
- `HeartIcon` - Ikona serca (kolor `#FF0B55`, rozmiar, transition)
- Hover effect (scale, opacity)
- Active state (wypełnione serce)

---

### `components/CategoryCard.js`
**Lokalizacja:** `/frontend/src/components/CategoryCard.js`

**Funkcja:** Komponent karty kategorii używany na stronie głównej.

**Zawiera:**
- Obraz kategorii
- Tytuł kategorii
- Opis kategorii
- Link do kategorii

**Zmiana stylu:**
- `CategoryCard` - Karta kategorii (border, padding, hover effect, transition)
- `CategoryImage` - Obraz kategorii (width, height, object-fit, border-radius)
- `CategoryTitle` - Tytuł kategorii (font-size, font-weight, color)
- `CategoryDescription` - Opis kategorii (font-size, color, line-height)
- Responsywność dla urządzeń mobilnych

---

## 🎨 Stylowanie i Wygląd Sekcji

### Gdzie zmieniać wygląd poszczególnych sekcji:

#### **Strona Główna (`Home.js`)**
- **Hero Section:** `HeroSection`, `HeroContent`, `HeroText` - linie 13-100
- **Sekcja Kategorii:** `CategoriesSection`, `CategoryCard` - linie ~200-300
- **Najnowsze Ogłoszenia:** `LatestListingsSection`, `CarouselContainer`, `CarouselTrack` - linie ~300-500
- **Nadchodzące Wydarzenia:** `EventsSection`, `EventCard` - linie ~500-700
- **Popularne Grupy:** `PopularGroupsSection`, `GroupCard` - linie ~700-900
- **CTA Section:** `CTASection` - linie ~900-1000
- **Jak to działa:** `HowItWorksSection` - linie ~1000-1100
- **Statystyki:** `StatsSection` - linie ~1100-1200

#### **Nagłówek (`Header.js`)**
- **Logo:** `Logo`, `LogoImage`, `LogoText` - linie 32-69
- **Nawigacja:** `Nav`, `NavLink` - linie 71-100
- **Menu użytkownika:** `UserMenu`, `UserMenuButton` - linie ~100-200

#### **Stopka (`Footer.js`)**
- **Kontener stopki:** `FooterContainer` - linie 5-11
- **Sekcje:** `FooterSection`, `FooterSectionTitle` - linie 26-42
- **Linki:** `FooterLink` - linie 44-50

#### **Kategorie Ogłoszeń (`CategoryListings.js`)**
- **Nagłówek:** `CategoryHeader`, `CategoryTitle` - linie 13-44
- **Wyszukiwanie:** `SearchSection` - linie 81-88
- **Karty ogłoszeń:** `NewListingCard`, `CardImage`, `CardContent` - linie ~200-400

#### **Moje Ogłoszenia (`MyListings.js`)**
- **Wyszukiwanie:** `SearchSection` - linie ~100-200
- **Karty ogłoszeń:** `NewListingCard`, `CardImage`, `CardContent` - linie ~200-500
- **Paginacja:** `Pagination` - linie ~500-600

#### **Dodawanie Ogłoszenia (`AddListing.js`)**
- **Formularz:** `FormContainer`, `Form` - linie 14-47
- **Pola formularza:** `FormGroup`, `Label`, `Input` - linie 88-200
- **Rich Text Editor:** `EditorContainer`, `Toolbar`, `EditorContent` - linie ~200-400

#### **Szczegóły Ogłoszenia (`ListingDetail.js`)**
- **Galeria:** `ImageGallery` - linie ~100-200
- **Informacje:** `ListingInfo` - linie ~200-400
- **Sprzedawca:** `SellerInfo` - linie ~400-500

#### **Grupy (`Groups.js`)**
- **Lista grup:** `GroupsGrid`, `GroupCard` - linie ~200-400
- **Modal tworzenia:** `Modal`, `FormGroup` - linie ~400-800

#### **Feed Grupy (`GroupFeed.js`)**
- **Hero Section:** `GroupHero`, `GroupHeroImage`, `GroupHeroContent` - linie ~100-300
- **Tworzenie posta:** `CreatePostSection`, `EditorContainer` - linie ~300-500
- **Posty:** `PostCard`, `PostText` - linie ~500-700

#### **Wydarzenia (`Events.js`)**
- **Lista wydarzeń:** `EventsGrid`, `EventCard` - linie ~200-400
- **Modal tworzenia:** `Modal`, `EditorContainer` - linie ~400-800

#### **Szczegóły Wydarzenia (`EventDetail.js`)**
- **Zdjęcie:** `EventImage` - linie ~100-200
- **Informacje:** `EventInfo`, `DescriptionText` - linie ~200-500
- **Komentarze:** `CommentsSection`, `CommentCard` - linie ~500-700

#### **Logowanie (`Login.js`)**
- **Formularz:** `LoginForm` - linie ~50-100
- **Pola:** `FormGroup`, `Input` - linie ~100-200
- **Przycisk:** `SubmitButton` - linie ~200-250

#### **Rejestracja (`Register.js`)**
- **Formularz:** `RegisterForm` - linie ~50-100
- **Pola:** `FormRow`, `FormGroup`, `Input` - linie ~100-300
- **Upload zdjęcia:** `FileInput` - linie ~300-400

#### **Profil (`Profile.js`)**
- **Nagłówek:** `ProfileHeader`, `Avatar` - linie ~100-200
- **Formularz:** `ProfileForm` - linie ~200-400

#### **Wiadomości (`Messages.js`)**
- **Lista konwersacji:** `MessagesList`, `ConversationCard` - linie ~100-300
- **Obszar wiadomości:** `MessageArea`, `MessageList` - linie ~300-500
- **Bańki wiadomości:** `MessageBubble` - linie ~500-600

#### **Powiadomienia (`Notifications.js`)**
- **Dropdown:** `NotificationsDropdown` - linie ~50-150
- **Pozycje:** `NotificationItem` - linie ~150-250

#### **Recenzje (`Reviews.js`)**
- **Lista:** `ReviewsList`, `ReviewCard` - linie ~100-300
- **Formularz:** `Form`, `RatingStars` - linie ~300-500

#### **Obserwowane (`Watched.js`)**
- **Sekcje:** `WatchedSection` - linie ~100-200
- **Karty:** `WatchedCard` - linie ~200-400

---

## 🎨 Kolory i Style Globalne

### Kolory główne (definiowane w `index.css`):
- **Tło:** `#000000` (czarny)
- **Tekst:** `#FFFFFF` (biały)
- **Tekst jasny:** `#CCCCCC` (szary)
- **Akcent:** `#FF0B55` (różowy/czerwony)
- **Cień:** `rgba(255, 255, 255, 0.1)`

### Czcionki:
- **Główna:** `"Inter", sans-serif` - dla większości tekstu
- **Nagłówki:** `"Montserrat", sans-serif` - dla tytułów i nagłówków

### Style wspólne:
- **Border:** `3px solid #FFFFFF` - dla formularzy i kontenerów
- **Border-radius:** `8px` (domyślnie) - dla przycisków i kart
- **Padding:** Zazwyczaj `20px`, `40px`, `60px` w zależności od sekcji
- **Gap:** `20px`, `30px`, `40px` dla grid i flex

---

## 📱 Responsywność

Wszystkie komponenty mają media queries dla urządzeń mobilnych:
- **Desktop:** `> 1024px` (domyślne style)
- **Tablet:** `768px - 1024px` (dostosowane style)
- **Mobile:** `< 768px` (zoptymalizowane style)

W media queries zmienia się:
- Grid layout na single column
- Font-size (mniejsze)
- Padding (mniejsze)
- Wysokość elementów
- Ukrywanie niektórych elementów (np. tekstu logo w headerze)

---

## 🔍 Uwagi dla Deweloperów

1. **Styled Components:** Wszystkie style są zdefiniowane w komponentach używając `styled-components`. Nie ma zewnętrznych plików CSS (oprócz `index.css` dla globalnych stylów).

2. **Rich Text Editor:** Używany jest `contentEditable` div z funkcjami `document.execCommand` dla formatowania tekstu w opisach ogłoszeń, wydarzeń i postach.

3. **Upload zdjęć:** Używany jest Multer na backendzie i `FormData` na frontendzie do przesyłania plików.

4. **Autoryzacja:** Token JWT przechowywany jest w `localStorage` i automatycznie dodawany do nagłówków Axios.

5. **Real-time:** Powiadomienia działają przez SSE (Server-Sent Events) dla real-time updates.

6. **Paginacja:** Implementowana po stronie backendu (MongoDB skip/limit) i frontendu (przyciski numerów stron).

---

## 📝 Podsumowanie

Ten dokument zawiera kompleksowy opis wszystkich plików w projekcie MotoSport Platform, ich funkcji, zawartości i miejsc gdzie można zmieniać wygląd poszczególnych sekcji. Aplikacja jest zbudowana w architekturze MERN (MongoDB, Express, React, Node.js) z użyciem Styled Components do stylowania.

Dla każdej zmiany wizualnej należy edytować odpowiedni komponent React i jego styled components. Wszystkie style są zdefiniowane w samych komponentach, co ułatwia ich lokalizację i modyfikację.

