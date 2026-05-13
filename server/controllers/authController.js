const passport = require('passport');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'layoutsync_secret', {
    expiresIn: '30d',
  });
};

const isDemoAuthEnabled = () => {
  if (process.env.AUTH_MODE === 'google') return false;
  if (process.env.AUTH_MODE === 'demo') return true;
  return process.env.NODE_ENV !== 'production';
};

const issueAuthCookie = (res, userId) => {
  const token = generateToken(userId);
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
};

const upsertDemoUser = async (role) => {
  const selectedRole = role === 'Manager' ? 'Manager' : 'Engineer';
  const email = selectedRole === 'Manager' ? 'manager@layoutsync.local' : 'engineer@layoutsync.local';
  const profile = {
    googleId: `demo-${selectedRole.toLowerCase()}`,
    displayName: `Demo ${selectedRole}`,
    email,
    avatar: '',
    role: selectedRole,
  };

  const user = await User.findOneAndUpdate(
    { email },
    profile,
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return user;
};

exports.googleAuth = (req, res, next) => {
  const role = req.query.role;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const loginUrl = `${clientUrl}/login`;

  if (role !== 'Manager' && role !== 'Engineer') {
    return res.redirect(loginUrl);
  }

  if (isDemoAuthEnabled() && req.query.provider === 'demo') {
    return exports.demoLogin(req, res, next);
  }

  req.session.oauthRole = role;
  req.session.save((sessionError) => {
    if (sessionError) {
      return next(sessionError);
    }

    return passport.authenticate('google', {
      scope: ['profile', 'email'],
      failureRedirect: loginUrl
    })(req, res, next);
  });
};

exports.demoLogin = async (req, res, next) => {
  try {
    const role = req.query.role;
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const loginUrl = `${clientUrl}/login`;

    if (!isDemoAuthEnabled()) {
      return res.status(403).json({ message: 'Demo auth is disabled' });
    }

    if (role !== 'Manager' && role !== 'Engineer') {
      return res.redirect(loginUrl);
    }

    const user = await upsertDemoUser(role);
    issueAuthCookie(res, user._id);

    const redirectPath = user.role === 'Manager' ? '/dashboard' : '/portal';
    return res.redirect(`${clientUrl}${redirectPath}`);
  } catch (error) {
    return next(error);
  }
};

exports.googleCallback = (req, res, next) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const loginUrl = `${clientUrl}/login`;

  passport.authenticate('google', { failureRedirect: loginUrl }, (err, user) => {
    if (err || !user) return res.redirect(loginUrl);

    issueAuthCookie(res, user._id);

    const redirectPath = user.role === 'Manager' ? '/dashboard' : '/portal';
    res.redirect(`${clientUrl}${redirectPath}`);
  })(req, res, next);
};

exports.getMe = async (req, res) => {
  res.json({
    _id: req.user._id,
    displayName: req.user.displayName,
    email: req.user.email,
    avatar: req.user.avatar,
    role: req.user.role,
    weeklyCapacity: req.user.weeklyCapacity,
    currentLoad: req.user.currentLoad
  });
};

exports.getSession = async (req, res) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.json({ user: null });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'layoutsync_secret');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.json({ user: null });
    }

    res.json({
      user: {
        _id: user._id,
        displayName: user.displayName,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        weeklyCapacity: user.weeklyCapacity,
        currentLoad: user.currentLoad,
      }
    });
  } catch {
    res.json({ user: null });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};