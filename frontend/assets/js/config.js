/**
 * BUILDPRO ENGINEERING & CONSTRUCTION PLATFORM
 * Centralized Configuration & Currency Utility
 */

const COMPANY_NAME = "BUILDPRO ENGINEERING & CONSTRUCTION";
const COMPANY_TAGLINE = "Building Your Vision. Engineering Your Future.";
const COMPANY_PHONE = "+234 801 234 5678";
const COMPANY_EMAIL = "info@buildpro.ng";
const COMPANY_ADDRESS = "Plot 10, Victoria Island, Lagos, Nigeria";

// API Base Endpoint
const API_BASE_URL = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? 'http://localhost:5000/api'
  : '/api';

/**
 * Reusable Nigerian Naira (NGN / ₦) Formatter
 * Formats all financial figures dynamically into Nigerian currency.
 */
function formatNaira(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(num);
}

// Make globally accessible
window.COMPANY_NAME = COMPANY_NAME;
window.API_BASE_URL = API_BASE_URL;
window.formatNaira = formatNaira;
