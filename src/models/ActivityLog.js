import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: [
        'lead_created',
        'lead_updated',
        'status_changed',
        'priority_changed',
        'assigned',
        'reassigned',
        'notes_added',
        'follow_up_set',
        'contacted',
        'deleted',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    changes: {
      from: mongoose.Schema.Types.Mixed,
      to: mongoose.Schema.Types.Mixed,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster queries
activityLogSchema.index({ leadId: 1, timestamp: -1 });

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
