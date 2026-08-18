const express = require("express");
const rateLimiter = require("../middleware/rateLimiter");

const {
  homeController,
  testController,
  loginController,
  visitController,
  ttlController,
  statsController,
  logsController,
  analyticsController,
} = require("../controller/apiController");

const router = express.Router();

// Public routes
router.get("/", homeController);

router.get("/api/test", testController);

router.get("/api/stats", statsController);

router.get("/api/logs", logsController);

router.get("/api/analytics", analyticsController);

// Login: maximum 3 requests per 60 seconds
router.post(
  "/api/login",
  rateLimiter(3, 60),
  loginController
);

// Visit: maximum 5 requests per 60 seconds
router.get(
  "/api/visit",
  rateLimiter(5, 60),
  visitController
);

// TTL testing route
router.get("/api/ttl", ttlController);

module.exports = router;