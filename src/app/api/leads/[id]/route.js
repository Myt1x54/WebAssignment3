import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import ActivityLog from '@/models/ActivityLog';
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
    const lead = await Lead.findById(params.id).populate('assignedTo', 'name email phone');

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    // Check permissions
    const assignedToId = lead.assignedTo?._id
      ? lead.assignedTo._id.toString()
      : lead.assignedTo?.toString();

    if (auth.user.role === 'agent' && assignedToId !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to view this lead' },
        { status: 403 }
      );
    }

    // Get activity logs
    const activities = await ActivityLog.find({ leadId: params.id })
      .populate('userId', 'name email')
      .sort({ timestamp: -1 });

    return NextResponse.json(
      {
        success: true,
        data: {
          lead,
          activities,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get lead error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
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

    // Check permissions
    const assignedToId = lead.assignedTo?._id
      ? lead.assignedTo._id.toString()
      : lead.assignedTo?.toString();

    if (auth.user.role === 'agent' && assignedToId !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to update this lead' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const updates = {};
    const allowedFields = ['status', 'notes', 'followUpDate', 'tags', 'lastContactedAt'];

    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    });

    // Record activity
    if (body.status && body.status !== lead.status) {
      await ActivityLog.create({
        leadId: params.id,
        userId: auth.user.id,
        action: 'status_changed',
        description: `Status changed from ${lead.status} to ${body.status}`,
        changes: {
          from: lead.status,
          to: body.status,
        },
      });
    }

    if (body.notes !== undefined && body.notes !== lead.notes) {
      await ActivityLog.create({
        leadId: params.id,
        userId: auth.user.id,
        action: 'notes_added',
        description: 'Notes updated',
        changes: {
          from: lead.notes,
          to: body.notes,
        },
      });
    }

    const updatedLead = await Lead.findByIdAndUpdate(
      params.id,
      updates,
      { new: true, runValidators: false }
    ).populate('assignedTo', 'name email phone');

    return NextResponse.json(
      {
        success: true,
        message: 'Lead updated successfully',
        data: updatedLead,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update lead error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    // Only admin can delete
    if (auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admin can delete leads' },
        { status: 403 }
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

    // Record activity
    await ActivityLog.create({
      leadId: params.id,
      userId: auth.user.id,
      action: 'deleted',
      description: 'Lead deleted',
    });

    await Lead.deleteOne({ _id: params.id });

    return NextResponse.json(
      {
        success: true,
        message: 'Lead deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete lead error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
