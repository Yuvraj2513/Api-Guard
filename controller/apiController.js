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

module.exports = {
  homeController,
  testController,
  loginController,
};