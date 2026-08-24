/**
 * Validation utilities for incoming HTTP requests
 */

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function isValidPhone(phone) {
  if (!phone) return true; // optional
  const clean = phone.replace(/[\s\-\+\(\)]/g, '');
  return clean.length >= 10 && clean.length <= 15;
}

function sanitizeInput(str) {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

module.exports = {
  isValidEmail,
  isValidPhone,
  sanitizeInput
};
