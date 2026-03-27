const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['samochody', 'czesci', 'akcesoria', 'uslugi']
  },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  contact: { type: String, required: true },
  brand: { type: String, trim: true },
  model: { type: String, trim: true },
  year: { type: Number, min: 1900, max: 2100 },
  mileage: { type: Number, min: 0 },
  engineCapacity: { type: Number, min: 0 },
  enginePower: { type: Number, min: 0 },
  fuelType: {
    type: String,
    trim: true,
    enum: ['benzyna', 'diesel', 'hybryda', 'elektryczny', 'lpg', 'inne'],
    default: undefined
  },
  transmission: {
    type: String,
    trim: true,
    enum: ['manualna', 'automatyczna', 'inne'],
    default: undefined
  },
  bodyType: {
    type: String,
    trim: true,
    enum: ['sedan', 'kombi', 'hatchback', 'suv', 'coupe', 'kabriolet', 'pickup', 'inne'],
    default: undefined
  },
  steeringWheel: {
    type: String,
    trim: true,
    enum: ['lewa', 'prawa'],
    default: undefined
  },
  color: { type: String, trim: true },
  condition: {
    type: String,
    enum: ['uszkodzony', 'nieuszkodzony'],
    default: undefined
  },
  // Dodatkowe proste filtry dla innych kategorii
  // Części
  partType: { type: String, trim: true },
  partCondition: {
    type: String,
    enum: ['nowa', 'używana', 'uzywana', 'uszkodzona'],
    default: undefined
  },
  // Akcesoria
  accessoryType: { type: String, trim: true },
  accessoryCondition: {
    type: String,
    enum: ['nowy', 'używany', 'uzywany'],
    default: undefined
  },
  // Usługi
  serviceType: { type: String, trim: true },
  serviceScope: {
    type: String,
    enum: ['stacjonarna', 'mobilna', 'online'],
    default: undefined
  },
  images: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Listing', listingSchema);

