const express = require("express");

const {
  homeController,
  testController,
  loginController,
} = require("../controller/apiController");

const router = express.Router();

// Routes
router.get("/", homeController);

router.get("/api/test", testController);

router.post("/api/login", loginController);

module.exports = router;