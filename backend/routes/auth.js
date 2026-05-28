import express from 'express';
import passport from 'passport';
import { User } from '../models/index.js';
import { validate, registerValidation, loginValidation } from '../middleware/validation.js';

const router = express.Router();

// Register
router.post('/register', validate(registerValidation), async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const newUser = await User.create({
      email: normalizedEmail,
      password,
      name
    });

    // Auto log-in after registration
    req.login(newUser, (err) => {
      if (err) return next(err);
      
      const userData = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name
      };
      return res.status(201).json({ message: 'User registered successfully.', user: userData });
    });
  } catch (err) {
    next(err);
  }
});

// Login
router.post('/login', validate(loginValidation), (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(400).json({ message: info ? info.message : 'Login failed.' });
    }
    req.login(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      
      const userData = {
        id: user.id,
        email: user.email,
        name: user.name
      };
      return res.status(200).json({ message: 'Logged in successfully.', user: userData });
    });
  })(req, res, next);
});

// Logout
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((destroyErr) => {
      if (destroyErr) return next(destroyErr);
      res.clearCookie('connect.sid'); // Clean the session cookie
      return res.status(200).json({ message: 'Logged out successfully.' });
    });
  });
});

// Get current user profile
router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    return res.status(200).json({ user: req.user });
  }
  return res.status(401).json({ message: 'Not authenticated.' });
});

export default router;
