import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ActivityLog from '@/models/ActivityLog';
import Lead from '@/models/Lead';
import { authMiddleware } from '@/middleware/auth';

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

    // Check if lead exists and user has permission
    const lead = await Lead.findById(params.id);
    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && lead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to view this lead\'s activities' },
        { status: 403 }
      );
    }

    // Get paginated activities
    const page = parseInt(new URL(req.url).searchParams.get('page') || '1');
    const limit = parseInt(new URL(req.url).searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const activities = await ActivityLog.find({ leadId: params.id })
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ActivityLog.countDocuments({ leadId: params.id });

    return NextResponse.json(
      {
        success: true,
        data: activities,
        pagination: {
          total,
          pages: Math.ceil(total / limit),
          currentPage: page,
          limit,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Activity log error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
