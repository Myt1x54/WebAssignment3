import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import User from '@/models/User';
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

    // Only admin can view analytics
    if (auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admin can view analytics' },
        { status: 403 }
      );
    }

    await connectDB();

    // Total leads
    const totalLeads = await Lead.countDocuments();

    // Status distribution
    const statusDistribution = await Lead.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Priority distribution
    const priorityDistribution = await Lead.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Agent performance
    const agents = await User.find({ role: 'agent', isActive: true });
    const agentPerformance = await Promise.all(
      agents.map(async (agent) => {
        const leadsAssigned = await Lead.countDocuments({ assignedTo: agent._id });
        const leadsClosed = await Lead.countDocuments({
          assignedTo: agent._id,
          status: 'closed',
        });
        const leadsInProgress = await Lead.countDocuments({
          assignedTo: agent._id,
          status: { $in: ['contacted', 'qualified', 'proposal'] },
        });

        return {
          agentId: agent._id,
          agentName: agent.name,
          agentEmail: agent.email,
          leadsAssigned,
          leadsClosed,
          leadsInProgress,
          conversionRate: leadsAssigned > 0 ? ((leadsClosed / leadsAssigned) * 100).toFixed(2) : 0,
        };
      })
    );

    // Budget analysis
    const budgetAnalysis = await Lead.aggregate([
      {
        $group: {
          _id: null,
          totalBudgetValue: { $sum: '$budget' },
          averageBudget: { $avg: '$budget' },
          maxBudget: { $max: '$budget' },
          minBudget: { $min: '$budget' },
        },
      },
    ]);

    // Source distribution
    const sourceDistribution = await Lead.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          totalLeads,
          statusDistribution: statusDistribution.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          priorityDistribution: priorityDistribution.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          agentPerformance,
          budgetAnalysis: budgetAnalysis[0] || {},
          sourceDistribution: sourceDistribution.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
