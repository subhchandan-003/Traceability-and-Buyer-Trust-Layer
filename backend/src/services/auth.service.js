const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwt: jwtConfig } = require('../config/env');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, jwtConfig.secret, {
    expiresIn: jwtConfig.accessTTL,
  });
  const refreshToken = jwt.sign({ userId, type: 'refresh' }, jwtConfig.secret, {
    expiresIn: jwtConfig.refreshTTL,
  });
  return { accessToken, refreshToken };
};

const login = async (email, password) => {
  const user = await User.findOne({ email }).populate('orgId');
  if (!user) throw new Error('Invalid credentials');
  if (user.status !== 'active') throw new Error('Account is not active');

  const valid = await user.comparePassword(password);
  if (!valid) throw new Error('Invalid credentials');

  const tokens = generateTokens(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, ...tokens };
};

const refresh = async (refreshToken) => {
  if (!refreshToken) throw new Error('Refresh token required');

  const decoded = jwt.verify(refreshToken, jwtConfig.secret);
  const user = await User.findById(decoded.userId);
  if (!user || user.refreshToken !== refreshToken) {
    throw new Error('Invalid refresh token');
  }

  const tokens = generateTokens(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return tokens;
};

const register = async ({ email, password, name, role, orgId }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new Error('Email already registered');

  const user = await User.create({
    email,
    passwordHash: password,
    name,
    role,
    orgId,
    status: 'active',
  });

  const tokens = generateTokens(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, ...tokens };
};

module.exports = { login, refresh, register, generateTokens };
