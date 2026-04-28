/**
 * Shared Constants
 */
const BUBBLE_THRESHOLDS = {
  SAFE: { min: 0, max: 0.3 },
  WARNING: { min: 0.3, max: 0.6 },
  DANGER: { min: 0.6, max: 1.0 },
};

const PROPERTY_TYPES = ["apartment", "house", "villa", "penthouse", "plot"];

const REGIONS = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"];

const INDICATOR_TYPES = ["interest_rate", "inflation", "gdp_growth", "unemployment", "median_income"];

const API_PATHS = {
  AUTH: "/api/auth",
  PROPERTIES: "/api/properties",
  PREDICTIONS: "/api/predictions",
  BUBBLE: "/api/bubble",
  SCENARIOS: "/api/scenarios",
  ECONOMIC: "/api/economic",
  DASHBOARD: "/api/dashboard",
};

module.exports = {
  BUBBLE_THRESHOLDS,
  PROPERTY_TYPES,
  REGIONS,
  INDICATOR_TYPES,
  API_PATHS,
};
