const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { notificationHelpers } = require('../utils/notificationHelpers');

// Pobierz prośby o wiadomości
router.get('/requests', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Pobierz prośby otrzymane (gdzie userId jest odbiorcą)
    const receivedRequests = await Message.find({
      receiver: userId,
      isRequest: true
    })
    .populate('sender', 'firstName lastName username profileImage')
    .populate('receiver', 'firstName lastName username profileImage')
    .sort({ createdAt: -1 });

    // Pobierz prośby wysłane (gdzie userId jest nadawcą)
    const sentRequests = await Message.find({
      sender: userId,
      isRequest: true
    })
    .populate('sender', 'firstName lastName username profileImage')
    .populate('receiver', 'firstName lastName username profileImage')
    .sort({ createdAt: -1 });

    // Funkcja do grupowania próśb
    const groupRequests = (requests) => {
      const groupedRequests = new Map();
      
      requests.forEach(request => {
        const groupId = request.requestGroupId?.toString() || request._id.toString();
        
        if (!groupedRequests.has(groupId)) {
          groupedRequests.set(groupId, {
            id: request._id,
            text: request.content,
            isOwn: false,
            isRequest: true,
            timestamp: request.createdAt.toISOString(),
            sender: request.sender,
            receiver: request.receiver,
            messageCount: 1,
            allMessages: [{
              content: request.content,
              timestamp: request.createdAt.toISOString(),
              senderId: request.sender._id
            }]
          });
        } else {
          const existing = groupedRequests.get(groupId);
          existing.messageCount++;
          existing.allMessages.push({
            content: request.content,
            timestamp: request.createdAt.toISOString(),
            senderId: request.sender._id
          });
          // Użyj najnowszej wiadomości jako głównej
          if (request.createdAt > new Date(existing.timestamp)) {
            existing.text = request.content;
            existing.timestamp = request.createdAt.toISOString();
          }
        }
      });

      return Array.from(groupedRequests.values()).map(group => ({
        ...group,
        allMessages: group.allMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      }));
    };

    const formattedReceivedRequests = groupRequests(receivedRequests);
    const formattedSentRequests = groupRequests(sentRequests);

    res.json({
      received: formattedReceivedRequests,
      sent: formattedSentRequests
    });
  } catch (error) {
    console.error('Błąd podczas pobierania próśb:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz konwersacje użytkownika
router.get('/conversations', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Znajdź wszystkie wiadomości gdzie użytkownik jest nadawcą lub odbiorcą (bez próśb)
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
      isRequest: false
    })
    .populate('sender', 'firstName lastName username profileImage')
    .populate('receiver', 'firstName lastName username profileImage')
    .sort({ createdAt: -1 });

    // Grupuj wiadomości według konwersacji
    const conversations = {};
    
    messages.forEach(message => {
      const otherUser = message.sender._id.toString() === userId ? message.receiver : message.sender;
      const conversationKey = otherUser._id.toString();
      
      if (!conversations[conversationKey]) {
        conversations[conversationKey] = {
          id: conversationKey,
          user: otherUser,
          lastMessage: message.content,
          timestamp: message.createdAt.toISOString(),
          messages: [],
          hasUnreadMessages: false,
          unreadCount: 0
        };
      }
      
      conversations[conversationKey].messages.push({
        id: message._id,
        text: message.content,
        isOwn: message.sender._id.toString() === userId,
        timestamp: message.createdAt.toISOString()
      });
      
      // Sprawdź czy są nieprzeczytane wiadomości od tego użytkownika
      if (message.receiver._id.toString() === userId && !message.isRead) {
        conversations[conversationKey].hasUnreadMessages = true;
        conversations[conversationKey].unreadCount++;
      }
    });

    // Konwertuj na tablicę i posortuj według ostatniej wiadomości
    const conversationsArray = Object.values(conversations).sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    res.json(conversationsArray);
  } catch (error) {
    console.error('Błąd podczas pobierania konwersacji:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz wiadomości dla konkretnej konwersacji
router.get('/conversation/:otherUserId', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const otherUserId = req.params.otherUserId;

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId }
      ],
      isRequest: false
    })
    .populate('sender', 'firstName lastName username profileImage')
    .populate('receiver', 'firstName lastName username profileImage')
    .sort({ createdAt: 1 });

    const formattedMessages = messages.map(message => ({
      id: message._id,
      text: message.content,
      isOwn: message.sender._id.toString() === userId,
      timestamp: message.createdAt.toISOString()
    }));

    res.json(formattedMessages);
  } catch (error) {
    console.error('Błąd podczas pobierania wiadomości:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Wyślij prośbę o wiadomość
router.post('/request', auth, async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.userId;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Treść wiadomości jest wymagana' });
    }

    // Sprawdź czy już istnieje konwersacja między tymi użytkownikami
    const existingConversation = await Message.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ],
      isRequest: false
    });

    if (existingConversation) {
      // Jeśli konwersacja już istnieje, wyślij normalną wiadomość
      const newMessage = new Message({
        sender: senderId,
        receiver: receiverId,
        content: content.trim(),
        isRequest: false
      });

      const savedMessage = await newMessage.save();
      
      // Populate dane użytkowników
      await savedMessage.populate('sender', 'firstName lastName username profileImage');
      await savedMessage.populate('receiver', 'firstName lastName username profileImage');

      // Utwórz powiadomienie dla odbiorcy
      const sender = await User.findById(senderId);
      if (sender) {
        const senderName = `${sender.firstName} ${sender.lastName}`;
        // Przekaż funkcje SSE z server.js
        const sseFunctions = req.app.locals.sseFunctions;
        await notificationHelpers.newMessage(receiverId, senderName, sseFunctions);
      }

      const formattedMessage = {
        id: savedMessage._id,
        text: savedMessage.content,
        isOwn: true,
        timestamp: savedMessage.createdAt.toISOString()
      };

      return res.status(201).json({ 
        ...formattedMessage, 
        message: 'Wiadomość została wysłana bezpośrednio do konwersacji' 
      });
    }

    // Sprawdź czy już istnieje aktywna prośba między tymi użytkownikami
    const existingRequest = await Message.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ],
      isRequest: true
    });

    let requestGroupId;
    if (existingRequest) {
      // Użyj istniejącego requestGroupId lub ID pierwszej wiadomości jako grupy
      requestGroupId = existingRequest.requestGroupId || existingRequest._id;
    } else {
      // Utwórz nową grupę próśb
      requestGroupId = new mongoose.Types.ObjectId();
    }

    // Jeśli nie ma konwersacji, wyślij prośbę
    const newMessage = new Message({
      sender: senderId,
      receiver: receiverId,
      content: content.trim(),
      isRequest: true,
      requestGroupId: requestGroupId
    });

    const savedMessage = await newMessage.save();
    
    // Populate dane użytkowników
    await savedMessage.populate('sender', 'firstName lastName username profileImage');
    await savedMessage.populate('receiver', 'firstName lastName username profileImage');

    // Utwórz powiadomienie dla odbiorcy tylko dla nowej prośby (nie dla dodawania do istniejącej)
    if (!existingRequest) {
      const sender = await User.findById(senderId);
      if (sender) {
        const senderName = `${sender.firstName} ${sender.lastName}`;
        // Przekaż funkcje SSE z server.js
        const sseFunctions = req.app.locals.sseFunctions;
        await notificationHelpers.newMessageRequest(receiverId, senderName, sseFunctions);
      }
    }

    const formattedMessage = {
      id: savedMessage._id,
      text: savedMessage.content,
      isOwn: true,
      isRequest: true,
      timestamp: savedMessage.createdAt.toISOString()
    };

    res.status(201).json({ 
      ...formattedMessage, 
      message: existingRequest ? 'Wiadomość została dodana do istniejącej prośby' : 'Prośba o wiadomość została wysłana' 
    });
  } catch (error) {
    console.error('Błąd podczas wysyłania prośby o wiadomość:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Akceptuj prośbę o wiadomość
router.put('/accept-request/:messageId', auth, async (req, res) => {
  try {
    const messageId = req.params.messageId;
    const userId = req.user.userId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Wiadomość nie została znaleziona' });
    }

    if (message.receiver.toString() !== userId) {
      return res.status(403).json({ message: 'Nie masz uprawnień do akceptacji tej prośby' });
    }

    // Znajdź wszystkie wiadomości z tej grupy próśb
    const requestGroupId = message.requestGroupId || message._id;
    const allRequestMessages = await Message.find({
      $or: [
        { requestGroupId: requestGroupId },
        { _id: requestGroupId }
      ],
      isRequest: true
    }).sort({ createdAt: 1 }); // Sortuj chronologicznie

    // Konwertuj wszystkie wiadomości z prośby na normalne wiadomości
    for (const requestMessage of allRequestMessages) {
      requestMessage.isRequest = false;
      requestMessage.requestGroupId = null;
      await requestMessage.save();
    }

    res.json({ 
      message: 'Prośba została zaakceptowana',
      convertedMessages: allRequestMessages.length
    });
  } catch (error) {
    console.error('Błąd podczas akceptacji prośby:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Odrzuć prośbę o wiadomość
router.delete('/reject-request/:messageId', auth, async (req, res) => {
  try {
    const messageId = req.params.messageId;
    const userId = req.user.userId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Wiadomość nie została znaleziona' });
    }

    if (message.receiver.toString() !== userId) {
      return res.status(403).json({ message: 'Nie masz uprawnień do odrzucenia tej prośby' });
    }

    // Znajdź wszystkie wiadomości z tej grupy próśb
    const requestGroupId = message.requestGroupId || message._id;
    const allRequestMessages = await Message.find({
      $or: [
        { requestGroupId: requestGroupId },
        { _id: requestGroupId }
      ],
      isRequest: true
    });

    // Usuń wszystkie wiadomości z prośby
    await Message.deleteMany({
      $or: [
        { requestGroupId: requestGroupId },
        { _id: requestGroupId }
      ],
      isRequest: true
    });

    res.json({ 
      message: 'Prośba została odrzucona',
      deletedMessages: allRequestMessages.length
    });
  } catch (error) {
    console.error('Błąd podczas odrzucania prośby:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Wyślij wiadomość
router.post('/send', auth, async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.userId;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Treść wiadomości jest wymagana' });
    }

    const newMessage = new Message({
      sender: senderId,
      receiver: receiverId,
      content: content.trim()
    });

    const savedMessage = await newMessage.save();
    
    // Populate dane użytkowników
    await savedMessage.populate('sender', 'firstName lastName username profileImage');
    await savedMessage.populate('receiver', 'firstName lastName username profileImage');

    // Utwórz powiadomienie dla odbiorcy
    const sender = await User.findById(senderId);
    if (sender) {
      const senderName = `${sender.firstName} ${sender.lastName}`;
      // Przekaż funkcje SSE z server.js
      const sseFunctions = req.app.locals.sseFunctions;
      await notificationHelpers.newMessage(receiverId, senderName, sseFunctions);
    }

    const formattedMessage = {
      id: savedMessage._id,
      text: savedMessage.content,
      isOwn: true,
      timestamp: savedMessage.createdAt.toISOString()
    };

    res.status(201).json(formattedMessage);
  } catch (error) {
    console.error('Błąd podczas wysyłania wiadomości:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Oznacz wiadomości jako przeczytane
router.put('/read/:senderId', auth, async (req, res) => {
  try {
    const receiverId = req.user.userId;
    const senderId = req.params.senderId;

    const result = await Message.updateMany(
      { sender: senderId, receiver: receiverId, isRead: false },
      { isRead: true }
    );

    res.json({ message: 'Wiadomości oznaczone jako przeczytane', updatedCount: result.modifiedCount });
  } catch (error) {
    console.error('Błąd podczas oznaczania wiadomości jako przeczytane:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

// Pobierz liczbę nieprzeczytanych wiadomości
router.get('/unread-count', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Licz nieprzeczytane wiadomości (bez próśb)
    const unreadCount = await Message.countDocuments({
      receiver: userId,
      isRead: false,
      isRequest: false
    });

    res.json({ count: unreadCount });
  } catch (error) {
    console.error('Błąd podczas liczenia nieprzeczytanych wiadomości:', error);
    res.status(500).json({ message: 'Błąd serwera', error: error.message });
  }
});

module.exports = router;
