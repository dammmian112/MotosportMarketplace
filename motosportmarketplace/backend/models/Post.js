const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  images: [{
    type: String
  }],
  videos: [{
    type: String
  }],
  hashtags: [{
    type: String,
    trim: true
  }],
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  carRating: {
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalRatings: {
      type: Number,
      default: 0
    },
    ratings: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  comments: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      content: {
        type: String,
        required: true,
        maxlength: 500
      },
      parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
      },
      replies: [{
        type: mongoose.Schema.Types.ObjectId
      }],
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware do automatycznego obliczania średniej oceny
postSchema.pre('save', function(next) {
  if (this.carRating.ratings.length > 0) {
    const totalRating = this.carRating.ratings.reduce((sum, rating) => sum + rating.rating, 0);
    this.carRating.rating = totalRating / this.carRating.ratings.length;
    this.carRating.totalRatings = this.carRating.ratings.length;
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
