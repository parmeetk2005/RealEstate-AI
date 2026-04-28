"""
Scenario Engine — What-if analysis for interest rate and inflation changes.
"""


class ScenarioEngine:
    """Simulates impact of macroeconomic changes on property prices."""

    def __init__(self, predictor):
        self.predictor = predictor

    def simulate(self, params: dict) -> dict:
        """
        Run a scenario simulation.
        Takes current property features + interest_rate_delta + inflation_delta,
        computes base prediction and scenario prediction, returns comparison.
        """
        # Build base features
        base_features = {
            "bedrooms": params["bedrooms"],
            "bathrooms": params["bathrooms"],
            "sqft": params["sqft"],
            "lot_size": params.get("lot_size", 0),
            "year_built": params["year_built"],
            "latitude": params["latitude"],
            "longitude": params["longitude"],
            "interest_rate": params["current_interest_rate"],
            "inflation": params["current_inflation"],
            "gdp_growth": params.get("gdp_growth", 7.0),
            "unemployment": params.get("unemployment", 7.5),
            "median_income": params.get("median_income", 600000),
        }

        # Base prediction
        base_result = self.predictor.predict(base_features)
        base_price = base_result["predicted_price"]

        # Scenario features with deltas applied
        scenario_features = base_features.copy()
        interest_rate_delta = params["interest_rate_delta"]
        inflation_delta = params["inflation_delta"]
        scenario_features["interest_rate"] += interest_rate_delta
        scenario_features["inflation"] += inflation_delta

        # Clamp to valid ranges
        scenario_features["interest_rate"] = max(0, scenario_features["interest_rate"])
        scenario_features["inflation"] = max(-5, scenario_features["inflation"])

        # Scenario prediction
        scenario_result = self.predictor.predict(scenario_features)
        scenario_price = scenario_result["predicted_price"]

        # Calculate change
        price_change_pct = ((scenario_price - base_price) / base_price) * 100 if base_price > 0 else 0

        # Risk assessment
        if price_change_pct < -10:
            risk = "high_risk_decline"
        elif price_change_pct < -5:
            risk = "moderate_risk_decline"
        elif price_change_pct < 0:
            risk = "slight_decline"
        elif price_change_pct < 5:
            risk = "stable"
        elif price_change_pct < 10:
            risk = "moderate_growth"
        else:
            risk = "rapid_growth"

        return {
            "base_predicted_price": round(base_price, 2),
            "scenario_predicted_price": round(scenario_price, 2),
            "price_change_pct": round(price_change_pct, 4),
            "risk_assessment": risk,
            "interest_rate_new": round(scenario_features["interest_rate"], 2),
            "inflation_new": round(scenario_features["inflation"], 2),
        }
