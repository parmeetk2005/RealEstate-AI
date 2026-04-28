/**
 * Predictions Routes — Proxy to ML service for price predictions
 */
const router = require("express").Router();
const mlService = require("../services/mlService");
const cacheService = require("../services/cacheService");
const { Prediction, Property } = require("../models");
const { optionalAuth } = require("../middleware/auth");

// POST /api/predictions
router.post("/", optionalAuth, async (req, res, next) => {
  try {
    const result = await mlService.predictPrice(req.body);

    // Store prediction in DB if property_id provided
    if (req.body.property_id) {
      try {
        await Prediction.create({
          property_id: req.body.property_id,
          predicted_price: result.predicted_price,
          confidence_interval_low: result.confidence_interval_low,
          confidence_interval_high: result.confidence_interval_high,
          model_version: result.model_version,
          features_used: result.features_used,
        });
      } catch (dbErr) {
        console.warn("Could not save prediction to DB:", dbErr.message);
      }
    }

    res.json(result);
  } catch (err) {
    // Fallback: return a mock prediction if ML service is down
    if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND") {
      const sqft = req.body.sqft || 1000;
      const bedrooms = req.body.bedrooms || 2;
      const mockPrice = 3000000 + sqft * 5000 + bedrooms * 1500000;
      return res.json({
        predicted_price: mockPrice,
        confidence_interval_low: mockPrice * 0.9,
        confidence_interval_high: mockPrice * 1.1,
        model_version: "fallback-v1.0",
        features_used: req.body,
        _note: "ML service unavailable, using fallback estimation",
      });
    }
    next(err);
  }
});

// GET /api/predictions/:propertyId
router.get("/:propertyId", optionalAuth, async (req, res, next) => {
  try {
    const predictions = await Prediction.findAll({
      where: { property_id: req.params.propertyId },
      order: [["predicted_at", "DESC"]],
      limit: 10,
    });
    res.json(predictions);
  } catch (err) { next(err); }
});

module.exports = router;
