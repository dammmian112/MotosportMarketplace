const Notification = require('../models/Notification');
const User = require('../models/User');

// Helper do tworzenia powiadomień z SSE
const createNotification = async (userId, type, title, content, relatedId = null, relatedType = null, sseFunctions = null) => {
  try {
    console.log('Tworzenie powiadomienia:', { userId, type, title, content, relatedId, relatedType });
    
    const notification = new Notification({
      userId,
      type,
      title,
      content,
      relatedId,
      relatedType
    });
    
    await notification.save();
    console.log('Powiadomienie zapisane w bazie danych:', notification._id);
    
    // Wyślij powiadomienie przez SSE jeśli funkcje są dostępne
    if (sseFunctions && sseFunctions.sendNotificationSSE) {
      console.log('Wysyłanie powiadomienia przez SSE');
      sseFunctions.sendNotificationSSE(userId, notification);
    } else {
      console.log('Funkcje SSE niedostępne');
    }
    
    // Aktualizuj licznik nieprzeczytanych przez SSE
    if (sseFunctions && sseFunctions.updateUnreadCountSSE) {
      console.log('Aktualizacja licznika nieprzeczytanych');
      sseFunctions.updateUnreadCountSSE(userId);
    }
    
    return notification;
  } catch (error) {
    console.error('Błąd tworzenia powiadomienia:', error);
    return null;
  }
};

// Funkcje dla różnych typów powiadomień
const notificationHelpers = {
  // Nowa wiadomość
  newMessage: async (receiverId, senderName, sseFunctions = null) => {
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(receiverId);
    if (!user || !user.notifications.messages) {
      return null; // Użytkownik ma wyłączone powiadomienia o wiadomościach
    }

    return await createNotification(
      receiverId,
      'message',
      'Nowa wiadomość',
      `${senderName} napisał do Ciebie wiadomość`,
      null,
      'message',
      sseFunctions
    );
  },

  // Nowa prośba o wiadomość
  newMessageRequest: async (receiverId, senderName, sseFunctions = null) => {
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(receiverId);
    if (!user || !user.notifications.messageRequests) {
      return null; // Użytkownik ma wyłączone powiadomienia o prośbach
    }

    return await createNotification(
      receiverId,
      'message_request',
      'Nowa prośba o wiadomość',
      `${senderName} wysłał do Ciebie prośbę o wiadomość`,
      null,
      'message_request',
      sseFunctions
    );
  },


  // Nowy komentarz w grupie
  newComment: async (postAuthorId, commenterName, postTitle, sseFunctions = null) => {
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(postAuthorId);
    if (!user || !user.notifications.comments) {
      return null; // Użytkownik ma wyłączone powiadomienia o komentarzach
    }

    return await createNotification(
      postAuthorId,
      'comment',
      'Nowy komentarz',
      `${commenterName} skomentował Twój post "${postTitle}"`,
      null,
      'post',
      sseFunctions
    );
  },

  // Dołączenie do wydarzenia
  eventJoin: async (userId, eventTitle, participantName, sseFunctions = null) => {
    console.log('eventJoin wywołane:', { userId, eventTitle, participantName });
    
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(userId);
    if (!user) {
      console.log('Użytkownik nie znaleziony:', userId);
      return null;
    }
    
    if (!user.notifications.events) {
      console.log('Użytkownik ma wyłączone powiadomienia o wydarzeniach:', userId);
      return null; // Użytkownik ma wyłączone powiadomienia o wydarzeniach
    }

    console.log('Tworzenie powiadomienia o dołączeniu do wydarzenia');
    return await createNotification(
      userId,
      'event_join',
      'Nowy uczestnik wydarzenia',
      `${participantName} dołączył do wydarzenia "${eventTitle}"`,
      null,
      'event',
      sseFunctions
    );
  },

  // Komentarz w wydarzeniu
  eventComment: async (userId, eventTitle, commenterName, sseFunctions = null) => {
    console.log('eventComment wywołane:', { userId, eventTitle, commenterName });
    
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(userId);
    if (!user) {
      console.log('Użytkownik nie znaleziony:', userId);
      return null;
    }
    
    if (!user.notifications.events) {
      console.log('Użytkownik ma wyłączone powiadomienia o wydarzeniach:', userId);
      return null; // Użytkownik ma wyłączone powiadomienia o wydarzeniach
    }

    console.log('Tworzenie powiadomienia o komentarzu w wydarzeniu');
    return await createNotification(
      userId,
      'event_comment',
      'Nowy komentarz w wydarzeniu',
      `${commenterName} skomentował wydarzenie "${eventTitle}"`,
      null,
      'event',
      sseFunctions
    );
  },

  // Zmiana w wydarzeniu
  eventUpdate: async (userId, eventTitle, changeDescription, sseFunctions = null) => {
    console.log('eventUpdate wywołane:', { userId, eventTitle, changeDescription });
    
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(userId);
    if (!user) {
      console.log('Użytkownik nie znaleziony:', userId);
      return null;
    }
    
    if (!user.notifications.events) {
      console.log('Użytkownik ma wyłączone powiadomienia o wydarzeniach:', userId);
      return null; // Użytkownik ma wyłączone powiadomienia o wydarzeniach
    }

    console.log('Tworzenie powiadomienia o zmianie w wydarzeniu');
    return await createNotification(
      userId,
      'event_update',
      'Zmiana w wydarzeniu',
      `Wydarzenie "${eventTitle}" zostało zaktualizowane: ${changeDescription}`,
      null,
      'event',
      sseFunctions
    );
  },

  // Odpowiedź na komentarz
  commentReply: async (userId, eventTitle, replierName, sseFunctions = null) => {
    console.log('commentReply wywołane:', { userId, eventTitle, replierName });
    
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(userId);
    if (!user) {
      console.log('Użytkownik nie znaleziony:', userId);
      return null;
    }
    
    if (!user.notifications.events) {
      console.log('Użytkownik ma wyłączone powiadomienia o wydarzeniach:', userId);
      return null; // Użytkownik ma wyłączone powiadomienia o wydarzeniach
    }

    console.log('Tworzenie powiadomienia o odpowiedzi na komentarz');
    return await createNotification(
      userId,
      'comment',
      'Odpowiedź na komentarz',
      `${replierName} odpowiedział na Twój komentarz w wydarzeniu "${eventTitle}"`,
      null,
      'event',
      sseFunctions
    );
  },

  // Potwierdzenie dodania ogłoszenia
  listingConfirmation: async (userId, listingTitle, sseFunctions = null) => {
    // Sprawdź ustawienia powiadomień użytkownika
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null; // Użytkownik ma wyłączone powiadomienia o potwierdzeniach
    }

    return await createNotification(
      userId,
      'confirmation',
      'Ogłoszenie zostało dodane',
      `Twoje ogłoszenie "${listingTitle}" zostało pomyślnie dodane`,
      null,
      'listing',
      sseFunctions
    );
  },

  // Potwierdzenie edycji ogłoszenia
  listingEditConfirmation: async (userId, listingTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Ogłoszenie zostało zaktualizowane',
      `Twoje ogłoszenie "${listingTitle}" zostało pomyślnie zaktualizowane`,
      null,
      'listing',
      sseFunctions
    );
  },

  // Potwierdzenie usunięcia ogłoszenia
  listingDeleteConfirmation: async (userId, listingTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Ogłoszenie zostało usunięte',
      `Twoje ogłoszenie "${listingTitle}" zostało pomyślnie usunięte`,
      null,
      'listing',
      sseFunctions
    );
  },

  // Potwierdzenie utworzenia grupy
  groupCreateConfirmation: async (userId, groupName, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Grupa została utworzona',
      `Twoja grupa "${groupName}" została pomyślnie utworzona`,
      null,
      'group',
      sseFunctions
    );
  },

  // Potwierdzenie edycji grupy
  groupEditConfirmation: async (userId, groupName, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Grupa została zaktualizowana',
      `Twoja grupa "${groupName}" została pomyślnie zaktualizowana`,
      null,
      'group',
      sseFunctions
    );
  },

  // Potwierdzenie usunięcia grupy
  groupDeleteConfirmation: async (userId, groupName, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Grupa została usunięta',
      `Twoja grupa "${groupName}" została pomyślnie usunięta`,
      null,
      'group',
      sseFunctions
    );
  },

  // Potwierdzenie utworzenia wydarzenia
  eventCreateConfirmation: async (userId, eventTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Wydarzenie zostało utworzone',
      `Twoje wydarzenie "${eventTitle}" zostało pomyślnie utworzone`,
      null,
      'event',
      sseFunctions
    );
  },

  // Potwierdzenie edycji wydarzenia
  eventEditConfirmation: async (userId, eventTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Wydarzenie zostało zaktualizowane',
      `Twoje wydarzenie "${eventTitle}" zostało pomyślnie zaktualizowane`,
      null,
      'event',
      sseFunctions
    );
  },

  // Potwierdzenie usunięcia wydarzenia
  eventDeleteConfirmation: async (userId, eventTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Wydarzenie zostało usunięte',
      `Twoje wydarzenie "${eventTitle}" zostało pomyślnie usunięte`,
      null,
      'event',
      sseFunctions
    );
  },

  // Potwierdzenie rezygnacji z wydarzenia
  eventLeaveConfirmation: async (userId, eventTitle, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Zrezygnowano z wydarzenia',
      `Zrezygnowałeś z udziału w wydarzeniu "${eventTitle}"`,
      null,
      'event',
      sseFunctions
    );
  },

  // Potwierdzenie dodania do obserwowanych
  watchConfirmation: async (userId, itemType, itemName, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    const typeNames = {
      'listing': 'ogłoszenie',
      'group': 'grupę',
      'event': 'wydarzenie'
    };

    return await createNotification(
      userId,
      'confirmation',
      'Dodano do obserwowanych',
      `${typeNames[itemType] ? typeNames[itemType].charAt(0).toUpperCase() + typeNames[itemType].slice(1) : 'Element'} "${itemName}" zostało dodane do obserwowanych`,
      null,
      itemType,
      sseFunctions
    );
  },

  // Potwierdzenie utworzenia posta
  postCreateConfirmation: async (userId, groupName, sseFunctions = null) => {
    const user = await User.findById(userId);
    if (!user || !user.notifications.confirmations) {
      return null;
    }

    return await createNotification(
      userId,
      'confirmation',
      'Post został dodany',
      `Twój post w grupie "${groupName}" został pomyślnie dodany`,
      null,
      'post',
      sseFunctions
    );
  },

  // Powiadomienie o nowej ofercie
  newListingAlert: async (listing, sseFunctions = null) => {
    try {
      if (!listing || !listing.title) {
        return null;
      }

      const recipients = await User.find({
        _id: { $ne: listing.userId },
        $or: [
          { 'notifications.newListings': { $exists: false } },
          { 'notifications.newListings': true }
        ]
      }).select('_id');

      for (const recipient of recipients) {
        await createNotification(
          recipient._id,
          'new_listing',
          'Nowa oferta w MotoSport',
          `Dodano ogłoszenie "${listing.title}" w kategorii ${listing.category || 'motoryzacja'}`,
          listing._id,
          'listing',
          sseFunctions
        );
      }
    } catch (error) {
      console.error('Błąd wysyłania powiadomień o nowej ofercie:', error);
    }
  },

  // Powiadomienie o nowym wydarzeniu
  newEventAlert: async (event, sseFunctions = null) => {
    try {
      if (!event || !event.title) {
        return null;
      }

      const organizerId = event.organizer ? event.organizer.toString() : null;

      const recipients = await User.find({
        ...(organizerId ? { _id: { $ne: organizerId } } : {}),
        $or: [
          { 'notifications.newEvents': { $exists: false } },
          { 'notifications.newEvents': true }
        ]
      }).select('_id');

      for (const recipient of recipients) {
        await createNotification(
          recipient._id,
          'new_event',
          'Nowe wydarzenie motoryzacyjne',
          `Pojawiło się wydarzenie "${event.title}"`,
          event._id,
          'event',
          sseFunctions
        );
      }
    } catch (error) {
      console.error('Błąd wysyłania powiadomień o nowym wydarzeniu:', error);
    }
  },

};

module.exports = { createNotification, notificationHelpers };
