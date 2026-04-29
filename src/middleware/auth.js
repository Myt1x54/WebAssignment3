import { verifyToken, extractTokenFromHeader } from '@/lib/jwt';
import connectDB from '@/lib/db';
import User from '@/models/User';

export async function authMiddleware(req) {
  try {
    const token = extractTokenFromHeader(req.headers.get('authorization'));

    if (!token) {
      return {
        authenticated: false,
        error: 'No token provided',
        status: 401,
      };
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return {
        authenticated: false,
        error: 'Invalid token',
        status: 401,
      };
    }

    await connectDB();
    const user = await User.findById(decoded.userId);

    if (!user) {
      return {
        authenticated: false,
        error: 'User not found',
        status: 401,
      };
    }

    return {
      authenticated: true,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    return {
      authenticated: false,
      error: error.message,
      status: 500,
    };
  }
}

export function requireAuth(handler) {
  return async (req) => {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return new Response(
        JSON.stringify({ error: auth.error }),
        { status: auth.status, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return handler(req, auth.user);
  };
}

export function requireRole(...roles) {
  return (handler) => {
    return async (req, user) => {
      if (!roles.includes(user.role)) {
        return new Response(
          JSON.stringify({ error: 'Insufficient permissions' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return handler(req, user);
    };
  };
}
