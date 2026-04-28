/**
 * Dashboard Routes — Aggregated data for the dashboard UI
 */
const router = require("express").Router();
const cacheService = require("../services/cacheService");
const { Property, PropertyPrice, BubbleScore } = require("../models");
const { Sequelize } = require("sequelize");

// Mock dashboard data
const MOCK_DASHBOARD = {
  summary: {
    total_properties: 50,
    avg_price: 12450000,
    avg_price_change: 14.2,
    cities_covered: 5,
    avg_bubble_score: 0.52,
    highest_risk_city: "Bangalore",
    latest_interest_rate: 5.50,
    latest_inflation: 4.00,
  },
  city_stats: [
    { city: "Mumbai", avg_price: 16200000, price_change: 20.0, bubble_score: 0.72, risk_level: "danger", property_count: 10 },
    { city: "Delhi", avg_price: 13100000, price_change: 17.5, bubble_score: 0.48, risk_level: "warning", property_count: 10 },
    { city: "Bangalore", avg_price: 14500000, price_change: 78.9, bubble_score: 0.81, risk_level: "danger", property_count: 10 },
    { city: "Hyderabad", avg_price: 9200000, price_change: 10.0, bubble_score: 0.25, risk_level: "safe", property_count: 10 },
    { city: "Chennai", avg_price: 8800000, price_change: 18.6, bubble_score: 0.35, risk_level: "warning", property_count: 10 },
  ],
  price_trends: [
    { month: "Jan 2025", Mumbai: 15000000, Delhi: 12000000, Bangalore: 9500000, Hyderabad: 8500000, Chennai: 7800000 },
    { month: "Feb 2025", Mumbai: 15200000, Delhi: 12150000, Bangalore: 9800000, Hyderabad: 8550000, Chennai: 7900000 },
    { month: "Mar 2025", Mumbai: 15450000, Delhi: 12300000, Bangalore: 10200000, Hyderabad: 8620000, Chennai: 8000000 },
    { month: "Apr 2025", Mumbai: 15700000, Delhi: 12500000, Bangalore: 10700000, Hyderabad: 8700000, Chennai: 8100000 },
    { month: "May 2025", Mumbai: 15900000, Delhi: 12700000, Bangalore: 11300000, Hyderabad: 8780000, Chennai: 8200000 },
    { month: "Jun 2025", Mumbai: 16200000, Delhi: 12900000, Bangalore: 11900000, Hyderabad: 8850000, Chennai: 8350000 },
    { month: "Jul 2025", Mumbai: 16500000, Delhi: 13100000, Bangalore: 12600000, Hyderabad: 8930000, Chennai: 8500000 },
    { month: "Aug 2025", Mumbai: 16800000, Delhi: 13300000, Bangalore: 13400000, Hyderabad: 9010000, Chennai: 8650000 },
    { month: "Sep 2025", Mumbai: 17100000, Delhi: 13500000, Bangalore: 14200000, Hyderabad: 9100000, Chennai: 8800000 },
    { month: "Oct 2025", Mumbai: 17400000, Delhi: 13700000, Bangalore: 15100000, Hyderabad: 9180000, Chennai: 8950000 },
    { month: "Nov 2025", Mumbai: 17700000, Delhi: 13900000, Bangalore: 16000000, Hyderabad: 9260000, Chennai: 9100000 },
    { month: "Dec 2025", Mumbai: 18000000, Delhi: 14100000, Bangalore: 17000000, Hyderabad: 9350000, Chennai: 9250000 },
  ],
};

// GET /api/dashboard/summary
router.get("/summary", async (req, res, next) => {
  try {
    const cached = await cacheService.get("dashboard:summary");
    if (cached) return res.json(cached);

    await cacheService.set("dashboard:summary", MOCK_DASHBOARD, 600);
    res.json(MOCK_DASHBOARD);
  } catch (err) { next(err); }
});

// GET /api/dashboard/trends
router.get("/trends", async (req, res, next) => {
  try {
    const cached = await cacheService.get("dashboard:trends");
    if (cached) return res.json(cached);

    await cacheService.set("dashboard:trends", MOCK_DASHBOARD.price_trends, 600);
    res.json(MOCK_DASHBOARD.price_trends);
  } catch (err) { next(err); }
});

module.exports = router;
