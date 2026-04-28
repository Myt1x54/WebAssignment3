import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import User from '@/models/User';
import ActivityLog from '@/models/ActivityLog';
import { authMiddleware } from '@/middleware/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req, { params }) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    // Only admin can assign leads
    if (auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admin can assign leads' },
        { status: 403 }
      );
    }

    await connectDB();
    const { agentId } = await req.json();

    if (!agentId) {
      return NextResponse.json(
        { error: 'Agent ID is required' },
        { status: 400 }
      );
    }

    const lead = await Lead.findById(params.id);
    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    // Verify agent exists
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    const previousAgentId = lead.assignedTo;

    // Update lead assignment
    lead.assignedTo = agentId;
    await lead.save();

    // Record activity
    await ActivityLog.create({
      leadId: params.id,
      userId: auth.user.id,
      action: previousAgentId ? 'reassigned' : 'assigned',
      description: previousAgentId
        ? `Lead reassigned from another agent to ${agent.name}`
        : `Lead assigned to ${agent.name}`,
      changes: {
        from: previousAgentId || null,
        to: agentId,
      },
    });

    // Send email notification to agent
    try {
      await sendEmail(agent.email, agent.name, 'leadAssignment', lead.name, agent.name);
    } catch (emailError) {
      console.error('Email notification error:', emailError);
      // Continue even if email fails
    }

    const updatedLead = await lead.populate('assignedTo', 'name email phone');

    return NextResponse.json(
      {
        success: true,
        message: 'Lead assigned successfully',
        data: updatedLead,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Assign lead error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
