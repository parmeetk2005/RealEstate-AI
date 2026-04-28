/**
 * ML Service Client — HTTP wrapper for FastAPI ML service calls
 */
const axios = require("axios");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

const mlClient = axios.create({
  baseURL: ML_SERVICE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

const mlService = {
  async predictPrice(features) {
    const { data } = await mlClient.post("/predict", features);
    return data;
  },

  async batchPredict(properties) {
    const { data } = await mlClient.post("/predict/batch", { properties });
    return data;
  },

  async getBubbleScore(region) {
    const { data } = await mlClient.get(`/bubble-score/${encodeURIComponent(region)}`);
    return data;
  },

  async calculateBubbleScore(params) {
    const { data } = await mlClient.post("/bubble-score", params);
    return data;
  },

  async simulateScenario(params) {
    const { data } = await mlClient.post("/simulate", params);
    return data;
  },

  async getModelInfo() {
    const { data } = await mlClient.get("/model/info");
    return data;
  },

  async healthCheck() {
    const { data } = await mlClient.get("/health");
    return data;
  },
};

module.exports = mlService;
