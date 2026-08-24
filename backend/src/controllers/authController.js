const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { supabaseAdmin, mockDataStore } = require('../config/supabase');
const { isValidEmail, sanitizeInput } = require('../utils/validation');

const JWT_SECRET = process.env.JWT_SECRET || 'buildpro_engineering_secret_key_2026_nigeria';

// REGISTER CLIENT
exports.register = async (req, res, next) => {
  try {
    const { full_name, email, phone, password, address } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide full name, email, and password.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address format.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    // Check existing email in mock store or Supabase
    const existingUser = mockDataStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A user with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = {
      id: 'c' + Date.now().toString(16) + '0000000000',
      full_name: sanitizeInput(full_name),
      email: email.toLowerCase().trim(),
      phone: sanitizeInput(phone || ''),
      password_hash,
      role: 'client',
      address: sanitizeInput(address || ''),
      is_active: true,
      created_at: new Date().toISOString()
    };

    mockDataStore.users.push(newUser);

    // Generate JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, full_name: newUser.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password_hash: _, ...userWithoutPassword } = newUser;

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN CLIENT / ADMIN
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = mockDataStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password_hash: _, ...userWithoutPassword } = user;

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT USER PROFILE
exports.getProfile = async (req, res, next) => {
  try {
    const user = mockDataStore.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const { password_hash: _, ...userWithoutPassword } = user;
    return res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER PROFILE
exports.updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, address } = req.body;
    const user = mockDataStore.users.find(u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (full_name) user.full_name = sanitizeInput(full_name);
    if (phone) user.phone = sanitizeInput(phone);
    if (address) user.address = sanitizeInput(address);

    const { password_hash: _, ...userWithoutPassword } = user;
    return res.json({ success: true, message: 'Profile updated successfully.', user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

// SETUP / BOOTSTRAP SECURE FIRST ADMIN
exports.setupAdmin = async (req, res, next) => {
  try {
    const { setup_key, email, password, full_name } = req.body;

    if (setup_key !== 'BUILDPRO_SUPER_SECRET_SETUP_2026') {
      return res.status(403).json({ success: false, message: 'Unauthorized setup key.' });
    }

    const existingAdmin = mockDataStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password || 'Admin123!', salt);

    if (existingAdmin) {
      existingAdmin.role = 'admin';
      existingAdmin.password_hash = password_hash;
    } else {
      mockDataStore.users.push({
        id: 'a' + Date.now().toString(16) + '0000000000',
        full_name: full_name || 'BuildPro Admin',
        email: email.toLowerCase(),
        phone: '+234 800 000 0000',
        password_hash,
        role: 'admin',
        address: 'Head Office, Victoria Island, Lagos',
        is_active: true,
        created_at: new Date().toISOString()
      });
    }

    return res.json({ success: true, message: 'Admin account bootstrapped securely.' });
  } catch (error) {
    next(error);
  }
};
