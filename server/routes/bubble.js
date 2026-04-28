/**
 * Bubble Routes — Bubble risk scoring endpoints
 */
const router = require("express").Router();
const mlService = require("../services/mlService");
const cacheService = require("../services/cacheService");
const { BubbleScore } = require("../models");

// Mock data fallback
const MOCK_BUBBLE_DATA = [
  { region: "Mumbai", bubble_score: 0.72, price_to_income_ratio: 25.0, price_to_rent_ratio: 33.3, price_growth_rate: 0.20, risk_level: "danger", interpretation: "High bubble risk detected. Prices appear disconnected from fundamentals." },
  { region: "Delhi", bubble_score: 0.48, price_to_income_ratio: 20.7, price_to_rent_ratio: 30.9, price_growth_rate: 0.175, risk_level: "warning", interpretation: "Some indicators show overheating. Monitor closely for bubble formation." },
  { region: "Bangalore", bubble_score: 0.81, price_to_income_ratio: 22.6, price_to_rent_ratio: 37.2, price_growth_rate: 0.79, risk_level: "danger", interpretation: "High bubble risk detected. Prices appear disconnected from fundamentals." },
  { region: "Hyderabad", bubble_score: 0.25, price_to_income_ratio: 17.0, price_to_rent_ratio: 32.5, price_growth_rate: 0.10, risk_level: "safe", interpretation: "Market fundamentals are healthy. Low risk of a housing bubble." },
  { region: "Chennai", bubble_score: 0.35, price_to_income_ratio: 18.5, price_to_rent_ratio: 27.5, price_growth_rate: 0.15, risk_level: "warning", interpretation: "Some indicators show overheating. Monitor closely for bubble formation." },
];

// GET /api/bubble/all
router.get("/all", async (req, res, next) => {
  try {
    const cached = await cacheService.get("bubble:all");
    if (cached) return res.json(cached);

    try {
      const scores = await Promise.all(
        ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"].map(r => mlService.getBubbleScore(r))
      );
      await cacheService.set("bubble:all", scores, 3600);
      return res.json(scores);
    } catch {
      await cacheService.set("bubble:all", MOCK_BUBBLE_DATA, 3600);
      return res.json(MOCK_BUBBLE_DATA);
    }
  } catch (err) { next(err); }
});

// GET /api/bubble/:region
router.get("/:region", async (req, res, next) => {
  try {
    const region = req.params.region;
    const cached = await cacheService.get(`bubble:${region}`);
    if (cached) return res.json(cached);

    try {
      const result = await mlService.getBubbleScore(region);
      await cacheService.set(`bubble:${region}`, result, 3600);
      return res.json(result);
    } catch {
      const mock = MOCK_BUBBLE_DATA.find(d => d.region.toLowerCase() === region.toLowerCase());
      if (mock) return res.json(mock);
      return res.status(404).json({ error: `No data for region: ${region}` });
    }
  } catch (err) { next(err); }
});

module.exports = router;
