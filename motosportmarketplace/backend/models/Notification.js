const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: [
      'message',
      'message_request',
      'like',
      'comment',
      'event_reminder',
      'event_join',
      'event_comment',
      'event_update',
      'confirmation',
      'warning',
      'achievement',
      'new_listing',
      'new_event'
    ]
  },
  title: { 
    type: String, 
    required: true 
  },
  content: { 
    type: String, 
    required: true 
  },
  isRead: { 
    type: Boolean, 
    default: false 
  },
  relatedId: { 
    type: mongoose.Schema.Types.ObjectId 
  }, // ID wiadomości/ogłoszenia/postu
  relatedType: {
    type: String,
    enum: ['message', 'message_request', 'listing', 'post', 'event', 'group']
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Indeks dla szybkiego wyszukiwania
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);


