const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    required: false,
    trim: true,
    maxlength: 500,
    default: ''
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    role: {
      type: String,
      enum: ['member', 'moderator'],
      default: 'member'
    }
  }],
  category: {
    type: String,
    enum: ['bmw', 'mercedes', 'audi', 'volkswagen', 'porsche', 'general', 'other'],
    default: 'general'
  },
  image: {
    type: String,
    default: ''
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  memberCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indeksy dla lepszej wydajności
groupSchema.index({ category: 1 });
groupSchema.index({ creator: 1 });
groupSchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Group', groupSchema);
