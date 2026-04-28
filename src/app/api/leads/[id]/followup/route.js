import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import ActivityLog from '@/models/ActivityLog';
import { authMiddleware } from '@/middleware/auth';

// Get follow-up status for a lead
export async function GET(req, { params }) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await connectDB();
    const lead = await Lead.findById(params.id);

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && lead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to view this lead' },
        { status: 403 }
      );
    }

    const now = new Date();
    const isOverdue = lead.followUpDate && lead.followUpDate < now;
    const daysSinceContact = lead.lastContactedAt
      ? Math.floor((now - lead.lastContactedAt) / (1000 * 60 * 60 * 24))
      : null;

    return NextResponse.json(
      {
        success: true,
        data: {
          followUpDate: lead.followUpDate,
          lastContactedAt: lead.lastContactedAt,
          isOverdue,
          daysSinceContact,
          needsFollowUp: !lead.followUpDate || isOverdue || (daysSinceContact && daysSinceContact > 7),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Follow-up status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Set or update follow-up date
export async function POST(req, { params }) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await connectDB();
    const lead = await Lead.findById(params.id);

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && lead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to update this lead' },
        { status: 403 }
      );
    }

    const { followUpDate } = await req.json();

    if (!followUpDate) {
      return NextResponse.json(
        { error: 'Follow-up date is required' },
        { status: 400 }
      );
    }

    const newFollowUpDate = new Date(followUpDate);
    const oldFollowUpDate = lead.followUpDate;

    // Update lead
    lead.followUpDate = newFollowUpDate;
    lead.lastContactedAt = new Date();
    await lead.save();

    // Record activity
    await ActivityLog.create({
      leadId: params.id,
      userId: auth.user.id,
      action: 'follow_up_set',
      description: `Follow-up scheduled for ${newFollowUpDate.toLocaleDateString()}`,
      changes: {
        from: oldFollowUpDate,
        to: newFollowUpDate,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Follow-up date set successfully',
        data: {
          followUpDate: lead.followUpDate,
          lastContactedAt: lead.lastContactedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Set follow-up error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
