const authService = require('../services/authService');

async function login(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const { token, user } = await authService.loginUser(email, password);
    res.status(200).json({ token, user });
  } catch (error) {
    // Forward to the global error handler, but set a specific status code if it's an auth error
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    next(error);
  }
}

module.exports = { login };
