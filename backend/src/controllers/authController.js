const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Ipo = require('../models/Ipo');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || 'dev_jwt_secret_change_me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        watchlist: user.watchlist,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        watchlist: user.watchlist,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchlist');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleWatchlist = async (req, res) => {
  try {
    const { ipoId } = req.params;
    const ipoExists = await Ipo.exists({ _id: ipoId });
    if (!ipoExists) {
      return res.status(404).json({ message: 'IPO not found' });
    }

    const user = await User.findById(req.user._id);
    const index = user.watchlist.findIndex((id) => id.toString() === ipoId);

    if (index === -1) {
      user.watchlist.push(ipoId);
    } else {
      user.watchlist.splice(index, 1);
    }

    await user.save();
    await user.populate('watchlist');

    res.json({
      inWatchlist: index === -1,
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
