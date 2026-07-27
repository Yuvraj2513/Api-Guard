const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const apiRoutes = require("./routes/apiRoutes");
const { connectRedis } = require("./config/redis");

const app = express();

// Trust the first reverse proxy
app.set("trust proxy", 1);

// Middleware
app.use(express.json());

// Routes
app.use(apiRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();