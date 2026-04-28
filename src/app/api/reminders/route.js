import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import { authMiddleware } from '@/middleware/auth';

export async function GET(req) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await connectDB();

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Build filter
    let filter = {
      $or: [
        { followUpDate: { $lt: now } }, // Overdue follow-ups
        { lastContactedAt: { $lt: sevenDaysAgo } }, // No activity for 7 days
      ],
    };

    // If agent, only show their leads
    if (auth.user.role === 'agent') {
      filter.assignedTo = auth.user.id;
    }

    const reminders = await Lead.find(filter)
      .populate('assignedTo', 'name email')
      .sort({ followUpDate: 1 })
      .select(
        'name email phone status priority followUpDate lastContactedAt assignedTo'
      );

    // Categorize reminders
    const categorized = {
      overdue: [],
      pending: [],
      inactive: [],
    };

    reminders.forEach((lead) => {
      if (lead.followUpDate && lead.followUpDate < now) {
        categorized.overdue.push({
          ...lead.toObject(),
          daysOverdue: Math.floor(
            (now - lead.followUpDate) / (1000 * 60 * 60 * 24)
          ),
        });
      } else if (lead.followUpDate) {
        categorized.pending.push({
          ...lead.toObject(),
          daysUntilFollowUp: Math.floor(
            (lead.followUpDate - now) / (1000 * 60 * 60 * 24)
          ),
        });
      } else if (lead.lastContactedAt && lead.lastContactedAt < sevenDaysAgo) {
        categorized.inactive.push({
          ...lead.toObject(),
          daysSinceContact: Math.floor(
            (now - lead.lastContactedAt) / (1000 * 60 * 60 * 24)
          ),
        });
      }
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          totalReminders: reminders.length,
          ...categorized,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Reminders error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
