require('dotenv').config();

const getMe = (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  res.json({ user: req.user });
};

const logout = (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
  });
};

const googleCallback = (req, res) => {
  res.redirect(`${process.env.CLIENT_URL}/dashboard`);
};

module.exports = { getMe, logout, googleCallback };
