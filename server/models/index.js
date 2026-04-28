/**
 * Sequelize Models — Index file
 */
const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

const sequelize = new Sequelize(
  process.env.DB_NAME || "realestate_ai",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "postgres",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",
    logging: false,
    pool: { max: 10, min: 2, idle: 10000 },
  }
);

// ── User ─────────────────────────────────────────────────────
const User = sequelize.define("User", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password_hash: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM("user", "admin", "analyst"), defaultValue: "user" },
}, { tableName: "users", underscored: true });

// ── Property ─────────────────────────────────────────────────
const Property = sequelize.define("Property", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  address: { type: DataTypes.STRING(500), allowNull: false },
  city: { type: DataTypes.STRING(100), allowNull: false },
  state: { type: DataTypes.STRING(100), allowNull: false },
  zip_code: DataTypes.STRING(20),
  bedrooms: { type: DataTypes.INTEGER, allowNull: false },
  bathrooms: { type: DataTypes.DECIMAL(3, 1), allowNull: false },
  sqft: { type: DataTypes.INTEGER, allowNull: false },
  lot_size: DataTypes.INTEGER,
  year_built: DataTypes.INTEGER,
  property_type: { type: DataTypes.ENUM("apartment", "house", "villa", "penthouse", "plot"), defaultValue: "apartment" },
  latitude: DataTypes.DECIMAL(10, 7),
  longitude: DataTypes.DECIMAL(10, 7),
}, { tableName: "properties", underscored: true });

// ── PropertyPrice ────────────────────────────────────────────
const PropertyPrice = sequelize.define("PropertyPrice", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  property_id: { type: DataTypes.UUID, allowNull: false },
  price: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  price_date: { type: DataTypes.DATEONLY, allowNull: false },
  source: { type: DataTypes.STRING(100), defaultValue: "synthetic" },
}, { tableName: "property_prices", underscored: true });

// ── EconomicIndicator ────────────────────────────────────────
const EconomicIndicator = sequelize.define("EconomicIndicator", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  indicator_type: { type: DataTypes.STRING(50), allowNull: false },
  value: { type: DataTypes.DECIMAL(10, 4), allowNull: false },
  region: { type: DataTypes.STRING(100), defaultValue: "India" },
  recorded_date: { type: DataTypes.DATEONLY, allowNull: false },
  source: { type: DataTypes.STRING(100), defaultValue: "synthetic" },
}, { tableName: "economic_indicators", underscored: true });

// ── RentData ─────────────────────────────────────────────────
const RentData = sequelize.define("RentData", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  city: { type: DataTypes.STRING(100), allowNull: false },
  state: { type: DataTypes.STRING(100), allowNull: false },
  median_rent: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  rent_date: { type: DataTypes.DATEONLY, allowNull: false },
  property_type: { type: DataTypes.STRING(50), defaultValue: "apartment" },
}, { tableName: "rent_data", underscored: true });

// ── BubbleScore ──────────────────────────────────────────────
const BubbleScore = sequelize.define("BubbleScore", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  region: { type: DataTypes.STRING(100), allowNull: false },
  bubble_score: { type: DataTypes.DECIMAL(4, 3), allowNull: false },
  price_to_income_ratio: DataTypes.DECIMAL(8, 4),
  price_to_rent_ratio: DataTypes.DECIMAL(8, 4),
  price_growth_rate: DataTypes.DECIMAL(8, 4),
  risk_level: { type: DataTypes.ENUM("safe", "warning", "danger"), defaultValue: "safe" },
}, { tableName: "bubble_scores", underscored: true });

// ── Prediction ───────────────────────────────────────────────
const Prediction = sequelize.define("Prediction", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  property_id: { type: DataTypes.UUID, allowNull: false },
  predicted_price: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  confidence_interval_low: DataTypes.DECIMAL(15, 2),
  confidence_interval_high: DataTypes.DECIMAL(15, 2),
  model_version: { type: DataTypes.STRING(50), defaultValue: "v1.0" },
  features_used: DataTypes.JSONB,
}, { tableName: "predictions", underscored: true });

// ── Scenario ─────────────────────────────────────────────────
const Scenario = sequelize.define("Scenario", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: DataTypes.UUID,
  base_property_id: DataTypes.UUID,
  base_price: DataTypes.DECIMAL(15, 2),
  interest_rate_delta: DataTypes.DECIMAL(5, 2),
  inflation_delta: DataTypes.DECIMAL(5, 2),
  predicted_price: DataTypes.DECIMAL(15, 2),
  price_change_pct: DataTypes.DECIMAL(8, 4),
  risk_change: DataTypes.STRING(20),
}, { tableName: "scenarios", underscored: true });

// ── Associations ─────────────────────────────────────────────
Property.hasMany(PropertyPrice, { foreignKey: "property_id", as: "prices" });
PropertyPrice.belongsTo(Property, { foreignKey: "property_id" });

Property.hasMany(Prediction, { foreignKey: "property_id", as: "predictions" });
Prediction.belongsTo(Property, { foreignKey: "property_id" });

module.exports = {
  sequelize,
  User,
  Property,
  PropertyPrice,
  EconomicIndicator,
  RentData,
  BubbleScore,
  Prediction,
  Scenario,
};
