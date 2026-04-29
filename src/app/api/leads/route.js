import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import { authMiddleware } from '@/middleware/auth';
import { validateLeadData } from '@/middleware/validation';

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

    // Get query parameters
    const url = new URL(req.url);
    const status = url.searchParams.get('status');
    const priority = url.searchParams.get('priority');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build filter
    let filter = {};

    // If agent, only show assigned leads
    if (auth.user.role === 'agent') {
      filter.assignedTo = auth.user.id;
    }

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    // Fetch leads
    const leads = await Lead.find(filter)
      .populate('assignedTo', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Lead.countDocuments(filter);

    return NextResponse.json(
      {
        success: true,
        data: leads,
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
    console.error('Get leads error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    // Only admin can create leads
    if (auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admins can create leads' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await req.json();

    // Validate data
    const validation = await validateLeadData(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    // Create lead
    const lead = await Lead.create({
      name: body.name,
      email: body.email.toLowerCase(),
      phone: body.phone,
      propertyInterest: body.propertyInterest,
      budget: body.budget,
      notes: body.notes || '',
      source: body.source || 'other',
      tags: body.tags || [],
    });

    // Populate and return
    const populatedLead = await lead.populate('assignedTo', 'name email phone');

    return NextResponse.json(
      {
        success: true,
        message: 'Lead created successfully',
        data: populatedLead,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create lead error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
