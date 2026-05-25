const express = require("express");
const dotenv = require("dotenv");

const apiRoutes = require("./routes/apiRoutes");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Routes Middleware
app.use(apiRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});