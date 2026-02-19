import mongoose from 'mongoose';

const lineItemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
  },
  serialNumber: {
    type: String,
  },
  notes: {
    type: String,
  },
});

const deliveryNoteSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true,
  },
  deliveryNoteNumber: {
    type: String,
    required: true,
    unique: true,
  },
  deliveryDate: {
    type: Date,
    default: Date.now,
  },
  expectedDeliveryDate: {
    type: Date,
  },
  items: [lineItemSchema],
  status: {
    type: String,
    enum: ['pending', 'in-transit', 'delivered', 'returned', 'cancelled'],
    default: 'pending',
  },
  deliveryAddress: {
    street: String,
    city: String,
    zipCode: String,
    country: String,
  },
  carrier: {
    type: String,
  },
  trackingNumber: {
    type: String,
  },
  signatureDate: {
    type: Date,
  },
  recipientName: {
    type: String,
  },
  notes: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('DeliveryNote', deliveryNoteSchema);
