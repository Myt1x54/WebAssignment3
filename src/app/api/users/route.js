import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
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

    // Only admin can list users
    if (auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admin can list users' },
        { status: 403 }
      );
    }

    await connectDB();

    const url = new URL(req.url);
    const role = url.searchParams.get('role');

    let filter = { isActive: true };
    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter).select('_id name email phone role createdAt');

    return NextResponse.json(
      {
        success: true,
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
