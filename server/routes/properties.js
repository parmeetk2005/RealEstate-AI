/**
 * Properties Routes — CRUD for properties
 */
const router = require("express").Router();
const { Property, PropertyPrice } = require("../models");
const { optionalAuth } = require("../middleware/auth");
const cacheService = require("../services/cacheService");

// GET /api/properties
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const { city, type, minPrice, maxPrice, page = 1, limit = 20 } = req.query;
    const where = {};
    if (city) where.city = city;
    if (type) where.property_type = type;

    const cached = await cacheService.get(`properties:${JSON.stringify(req.query)}`);
    if (cached) return res.json(cached);

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const result = await Property.findAndCountAll({
      where,
      include: [{ model: PropertyPrice, as: "prices", limit: 1, order: [["price_date", "DESC"]] }],
      limit: parseInt(limit),
      offset,
      order: [["created_at", "DESC"]],
    });

    const response = {
      properties: result.rows,
      total: result.count,
      page: parseInt(page),
      totalPages: Math.ceil(result.count / parseInt(limit)),
    };

    await cacheService.set(`properties:${JSON.stringify(req.query)}`, response, 300);
    res.json(response);
  } catch (err) { next(err); }
});

// GET /api/properties/:id
router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const property = await Property.findByPk(req.params.id, {
      include: [{ model: PropertyPrice, as: "prices", order: [["price_date", "ASC"]] }],
    });
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.json(property);
  } catch (err) { next(err); }
});

// POST /api/properties
router.post("/", async (req, res, next) => {
  try {
    const property = await Property.create(req.body);
    res.status(201).json(property);
  } catch (err) { next(err); }
});

module.exports = router;
