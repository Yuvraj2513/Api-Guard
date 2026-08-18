const { redisClient } = require("../config/redis");

const homeController = (req, res) => {
  res.send("API Guard Server Running...");
};

const testController = (req, res) => {
  res.json({
    success: true,
    message: "Test API working successfully",
  });
};

const loginController = (req, res) => {
  const { email, password } = req.body;

  res.json({
    success: true,
    message: "Login API hit successfully",
    userData: {
      email,
      password,
    },
  });
};

const visitController = async (req, res) => {
  try {
    const totalVisits = await redisClient.incr("visit_count");

    res.json({
      success: true,
      message: "Visit counted successfully",
      totalVisits,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const ttlController = async (req, res) => {
  try {
    const totalVisits = await redisClient.incr("ttl_visit_count");

    const ttl = await redisClient.ttl("ttl_visit_count");

    if (ttl === -1) {
      await redisClient.expire("ttl_visit_count", 60);
    }

    res.json({
      success: true,
      totalVisits,
      ttl,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const statsController = async (req, res) => {
  try {
    const totalRequests =
      Number(await redisClient.get("api_guard:total_requests")) || 0;

    const allowedRequests =
      Number(await redisClient.get("api_guard:allowed_requests")) || 0;

    const blockedRequests =
      Number(await redisClient.get("api_guard:blocked_requests")) || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalRequests,
        allowedRequests,
        blockedRequests,
      },
    });
  } catch (error) {
    console.error("Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch API Guard statistics",
    });
  }
};

const logsController = async (req, res) => {
  try {
    const logs = await redisClient.lRange(
      "api_guard:request_logs",
      0,
      19
    );

    const parsedLogs = logs.map((log) => JSON.parse(log));

    return res.status(200).json({
      success: true,
      count: parsedLogs.length,
      logs: parsedLogs,
    });
  } catch (error) {
    console.error("Logs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch request logs",
    });
  }
};

const analyticsController = async (req, res) => {
  try {
    // Get recent request logs
    const logs = await redisClient.lRange(
      "api_guard:request_logs",
      0,
      199
    );

    const parsedLogs = logs.map((log) => JSON.parse(log));

    // Group requests by hour
    const analytics = {};

    parsedLogs.forEach((log) => {
      const date = new Date(log.timestamp);

      const hour = date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (!analytics[hour]) {
        analytics[hour] = {
          time: hour,
          total: 0,
          allowed: 0,
          blocked: 0,
        };
      }

      analytics[hour].total += 1;

      if (log.result === "ALLOWED") {
        analytics[hour].allowed += 1;
      } else if (log.result === "BLOCKED") {
        analytics[hour].blocked += 1;
      }
    });

    const chartData = Object.values(analytics).reverse();

    return res.status(200).json({
      success: true,
      count: parsedLogs.length,
      analytics: chartData,
    });
  } catch (error) {
    console.error("Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch analytics data",
    });
  }
};

module.exports = {
  homeController,
  testController,
  loginController,
  visitController,
  ttlController,
  statsController,
  logsController,
  analyticsController,
};