// In-memory store for rate limiting
const requestCounts = {};

export function rateLimitMiddleware(limitPerMinute) {
  return (handler) => {
    return async (req, user) => {
      const now = Date.now();
      const key = `${user?.id || req.headers.get('x-forwarded-for') || 'anonymous'}`;
      const windowStart = now - 60000; // 1 minute window

      if (!requestCounts[key]) {
        requestCounts[key] = [];
      }

      // Remove old requests outside the window
      requestCounts[key] = requestCounts[key].filter((time) => time > windowStart);

      // Check if limit exceeded
      if (requestCounts[key].length >= limitPerMinute) {
        return new Response(
          JSON.stringify({
            error: `Rate limit exceeded. Max ${limitPerMinute} requests per minute.`,
          }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Add current request
      requestCounts[key].push(now);

      return handler(req, user);
    };
  };
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  const windowStart = now - 60000;

  Object.keys(requestCounts).forEach((key) => {
    requestCounts[key] = requestCounts[key].filter((time) => time > windowStart);
    if (requestCounts[key].length === 0) {
      delete requestCounts[key];
    }
  });
}, 60000); // Cleanup every minute
