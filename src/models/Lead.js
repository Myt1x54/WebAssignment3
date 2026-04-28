import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide lead name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide email'],
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide phone number'],
      trim: true,
    },
    propertyInterest: {
      type: String,
      enum: ['residential', 'commercial', 'land'],
      required: true,
    },
    budget: {
      type: Number,
      required: [true, 'Please provide budget'],
      min: 0,
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'proposal', 'closed', 'lost'],
      default: 'new',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    notes: {
      type: String,
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    source: {
      type: String,
      enum: ['facebook_ads', 'walk_in', 'website', 'referral', 'other'],
      default: 'other',
    },
    lastContactedAt: {
      type: Date,
      default: null,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    isOverdue: {
      type: Boolean,
      default: false,
    },
    tags: [String],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Middleware to calculate score before saving
leadSchema.pre('save', function (next) {
  if (!this.isNew && !this.isModified('budget')) {
    return next();
  }

  // Calculate priority based on budget
  if (this.budget > 20000000) {
    this.priority = 'high';
    this.score = 80 + Math.floor(Math.random() * 20);
  } else if (this.budget >= 10000000) {
    this.priority = 'medium';
    this.score = 50 + Math.floor(Math.random() * 30);
  } else {
    this.priority = 'low';
    this.score = Math.floor(Math.random() * 40);
  }

  next();
});

export default mongoose.models.Lead || mongoose.model('Lead', leadSchema);
