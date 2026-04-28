/**
 * Economic Indicators Routes
 */
const router = require("express").Router();
const { EconomicIndicator } = require("../models");
const cacheService = require("../services/cacheService");

// Mock economic data fallback
const MOCK_INDICATORS = {
  interest_rate: [
    { recorded_date: "2025-01-01", value: 6.50 }, { recorded_date: "2025-02-01", value: 6.50 },
    { recorded_date: "2025-03-01", value: 6.25 }, { recorded_date: "2025-04-01", value: 6.25 },
    { recorded_date: "2025-05-01", value: 6.00 }, { recorded_date: "2025-06-01", value: 6.00 },
    { recorded_date: "2025-07-01", value: 6.00 }, { recorded_date: "2025-08-01", value: 5.75 },
    { recorded_date: "2025-09-01", value: 5.75 }, { recorded_date: "2025-10-01", value: 5.50 },
    { recorded_date: "2025-11-01", value: 5.50 }, { recorded_date: "2025-12-01", value: 5.50 },
  ],
  inflation: [
    { recorded_date: "2025-01-01", value: 5.20 }, { recorded_date: "2025-02-01", value: 5.10 },
    { recorded_date: "2025-03-01", value: 4.90 }, { recorded_date: "2025-04-01", value: 4.80 },
    { recorded_date: "2025-05-01", value: 4.70 }, { recorded_date: "2025-06-01", value: 4.60 },
    { recorded_date: "2025-07-01", value: 4.50 }, { recorded_date: "2025-08-01", value: 4.40 },
    { recorded_date: "2025-09-01", value: 4.30 }, { recorded_date: "2025-10-01", value: 4.20 },
    { recorded_date: "2025-11-01", value: 4.10 }, { recorded_date: "2025-12-01", value: 4.00 },
  ],
  gdp_growth: [
    { recorded_date: "2025-01-01", value: 7.20 }, { recorded_date: "2025-04-01", value: 7.30 },
    { recorded_date: "2025-07-01", value: 7.10 }, { recorded_date: "2025-10-01", value: 7.40 },
  ],
  unemployment: [
    { recorded_date: "2025-01-01", value: 7.80 }, { recorded_date: "2025-04-01", value: 7.60 },
    { recorded_date: "2025-07-01", value: 7.50 }, { recorded_date: "2025-10-01", value: 7.30 },
  ],
};

// GET /api/economic/indicators
router.get("/indicators", async (req, res, next) => {
  try {
    const cached = await cacheService.get("economic:all");
    if (cached) return res.json(cached);

    try {
      const indicators = await EconomicIndicator.findAll({
        order: [["recorded_date", "ASC"]],
      });
      if (indicators.length > 0) {
        await cacheService.set("economic:all", indicators, 600);
        return res.json(indicators);
      }
    } catch { /* fallback */ }

    await cacheService.set("economic:all", MOCK_INDICATORS, 600);
    res.json(MOCK_INDICATORS);
  } catch (err) { next(err); }
});

// GET /api/economic/indicators/:type
router.get("/indicators/:type", async (req, res, next) => {
  try {
    const type = req.params.type;
    try {
      const indicators = await EconomicIndicator.findAll({
        where: { indicator_type: type },
        order: [["recorded_date", "ASC"]],
      });
      if (indicators.length > 0) return res.json(indicators);
    } catch { /* fallback */ }

    const data = MOCK_INDICATORS[type];
    if (!data) return res.status(404).json({ error: `Unknown indicator type: ${type}` });
    res.json(data);
  } catch (err) { next(err); }
});

module.exports = router;
