const { redisClient } = require("../config/redis");

const rateLimiter = (limit, windowInSeconds) => {
  return async (req, res, next) => {
    try {
      const ip = req.ip;
      const route = `${req.method}:${req.path}`;

      const key = `rate_limit:${route}:${ip}`;

      // Increment route-specific counter
      const requests = await redisClient.incr(key);

      // Increment global request counter
      await redisClient.incr("api_guard:total_requests");

      let ttl = await redisClient.ttl(key);

      // First request -> start expiry window
      if (ttl === -1) {
        await redisClient.expire(key, windowInSeconds);
        ttl = windowInSeconds;
      }

      const remaining = Math.max(0, limit - requests);

      // Rate limit headers
      res.setHeader("X-RateLimit-Limit", limit);
      res.setHeader("X-RateLimit-Remaining", remaining);
      res.setHeader("X-RateLimit-Reset", ttl);

      // -------------------------
      // BLOCKED REQUEST
      // -------------------------

      if (requests > limit) {
        await redisClient.incr("api_guard:blocked_requests");

        res.setHeader("Retry-After", ttl);

        const log = {
          method: req.method,
          path: req.path,
          ip,
          status: 429,
          result: "BLOCKED",
          timestamp: new Date().toISOString(),
        };

        await redisClient.lPush(
          "api_guard:request_logs",
          JSON.stringify(log)
        );

        // Keep only latest 100 logs
        await redisClient.lTrim(
          "api_guard:request_logs",
          0,
          99
        );

        return res.status(429).json({
          success: false,
          message: "Too Many Requests. Please try again later.",
          limit,
          remaining: 0,
          retryAfter: ttl,
        });
      }

      // -------------------------
      // ALLOWED REQUEST
      // -------------------------

      await redisClient.incr("api_guard:allowed_requests");

      const log = {
        method: req.method,
        path: req.path,
        ip,
        status: 200,
        result: "ALLOWED",
        timestamp: new Date().toISOString(),
      };

      await redisClient.lPush(
        "api_guard:request_logs",
        JSON.stringify(log)
      );

      await redisClient.lTrim(
        "api_guard:request_logs",
        0,
        99
      );

      next();
    } catch (error) {
      console.error("Rate Limiter Error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal rate limiter error",
      });
    }
  };
};

module.exports = rateLimiter;