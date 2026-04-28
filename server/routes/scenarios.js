/**
 * Scenarios Routes — What-if simulation proxy
 */
const router = require("express").Router();
const mlService = require("../services/mlService");
const { Scenario } = require("../models");
const { optionalAuth } = require("../middleware/auth");

// POST /api/scenarios
router.post("/", optionalAuth, async (req, res, next) => {
  try {
    let result;
    try {
      result = await mlService.simulateScenario(req.body);
    } catch {
      // Fallback estimation if ML service is down
      const sqft = req.body.sqft || 1000;
      const bedrooms = req.body.bedrooms || 2;
      const basePrice = 3000000 + sqft * 5000 + bedrooms * 1500000;
      const irDelta = req.body.interest_rate_delta || 0;
      const infDelta = req.body.inflation_delta || 0;
      const priceImpact = basePrice * (-0.05 * irDelta + -0.03 * infDelta);
      const scenarioPrice = basePrice + priceImpact;
      const changePct = ((scenarioPrice - basePrice) / basePrice) * 100;

      result = {
        base_predicted_price: Math.round(basePrice),
        scenario_predicted_price: Math.round(scenarioPrice),
        price_change_pct: Math.round(changePct * 100) / 100,
        risk_assessment: changePct < -5 ? "moderate_risk_decline" : changePct < 0 ? "slight_decline" : "stable",
        interest_rate_new: (req.body.current_interest_rate || 6.5) + irDelta,
        inflation_new: (req.body.current_inflation || 4.5) + infDelta,
        _note: "ML service unavailable, using fallback estimation",
      };
    }

    // Save scenario to DB
    if (req.user) {
      try {
        await Scenario.create({
          user_id: req.user.id,
          base_property_id: req.body.base_property_id || null,
          base_price: result.base_predicted_price,
          interest_rate_delta: req.body.interest_rate_delta,
          inflation_delta: req.body.inflation_delta,
          predicted_price: result.scenario_predicted_price,
          price_change_pct: result.price_change_pct,
          risk_change: result.risk_assessment,
        });
      } catch (dbErr) {
        console.warn("Could not save scenario:", dbErr.message);
      }
    }

    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;
