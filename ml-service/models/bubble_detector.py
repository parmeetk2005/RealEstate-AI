"""
Bubble Detector — Housing bubble risk scoring engine.
Computes bubble_score (0-1) from price-to-income, price-to-rent, and growth rate.
"""
import numpy as np


# Pre-computed mock data for Indian cities
PRECOMPUTED_SCORES = {
    "Mumbai": {
        "avg_property_price": 18000000,
        "median_income": 720000,
        "median_annual_rent": 552000,
        "price_growth_yoy": 0.20,
    },
    "Delhi": {
        "avg_property_price": 14100000,
        "median_income": 680000,
        "median_annual_rent": 432000,
        "price_growth_yoy": 0.175,
    },
    "Bangalore": {
        "avg_property_price": 17000000,
        "median_income": 750000,
        "median_annual_rent": 408000,
        "price_growth_yoy": 0.79,
    },
    "Hyderabad": {
        "avg_property_price": 9350000,
        "median_income": 550000,
        "median_annual_rent": 282000,
        "price_growth_yoy": 0.10,
    },
    "Chennai": {
        "avg_property_price": 9250000,
        "median_income": 500000,
        "median_annual_rent": 324000,
        "price_growth_yoy": 0.186,
    },
}

# Baseline thresholds (India-specific)
BASELINE_PTI = 15.0   # healthy price-to-income ratio
BASELINE_PTR = 25.0   # healthy price-to-rent ratio
GROWTH_THRESHOLD = 0.10  # >10% YoY is concerning

# Risk interpretation
RISK_THRESHOLDS = {
    "safe": (0, 0.3),
    "warning": (0.3, 0.6),
    "danger": (0.6, 1.0),
}


class BubbleDetector:
    """Housing bubble detection engine using fundamental ratios."""

    def __init__(self):
        self.weights = {
            "price_to_income": 0.35,
            "price_to_rent": 0.35,
            "price_growth": 0.30,
        }

    def _normalize_pti(self, pti: float) -> float:
        """Normalize price-to-income ratio to 0-1 score."""
        if pti <= BASELINE_PTI:
            return 0.0
        deviation = (pti - BASELINE_PTI) / BASELINE_PTI
        return min(float(np.clip(deviation, 0, 1)), 1.0)

    def _normalize_ptr(self, ptr: float) -> float:
        """Normalize price-to-rent ratio to 0-1 score."""
        if ptr <= BASELINE_PTR:
            return 0.0
        deviation = (ptr - BASELINE_PTR) / BASELINE_PTR
        return min(float(np.clip(deviation, 0, 1)), 1.0)

    def _normalize_growth(self, growth: float) -> float:
        """Normalize YoY growth rate to 0-1 score."""
        if growth <= GROWTH_THRESHOLD:
            return 0.0
        # Scale: 10% -> 0, 30%+ -> 1
        score = (growth - GROWTH_THRESHOLD) / 0.20
        return min(float(np.clip(score, 0, 1)), 1.0)

    def _get_risk_level(self, score: float) -> str:
        for level, (low, high) in RISK_THRESHOLDS.items():
            if low <= score < high:
                return level
        return "danger"

    def _get_interpretation(self, score: float, risk_level: str) -> str:
        if risk_level == "safe":
            return "Market fundamentals are healthy. Low risk of a housing bubble."
        elif risk_level == "warning":
            return "Some indicators show overheating. Monitor closely for bubble formation."
        else:
            return "High bubble risk detected. Prices appear disconnected from fundamentals."

    def calculate_score(
        self,
        region: str,
        avg_property_price: float,
        median_income: float,
        median_annual_rent: float,
        price_growth_yoy: float
    ) -> dict:
        """Calculate bubble score from raw inputs."""
        pti = avg_property_price / median_income if median_income > 0 else 0
        ptr = avg_property_price / median_annual_rent if median_annual_rent > 0 else 0

        pti_score = self._normalize_pti(pti)
        ptr_score = self._normalize_ptr(ptr)
        growth_score = self._normalize_growth(price_growth_yoy)

        bubble_score = (
            self.weights["price_to_income"] * pti_score
            + self.weights["price_to_rent"] * ptr_score
            + self.weights["price_growth"] * growth_score
        )
        bubble_score = round(min(max(bubble_score, 0), 1), 3)
        risk_level = self._get_risk_level(bubble_score)

        return {
            "region": region,
            "bubble_score": bubble_score,
            "price_to_income_ratio": round(pti, 4),
            "price_to_rent_ratio": round(ptr, 4),
            "price_growth_rate": round(price_growth_yoy, 4),
            "risk_level": risk_level,
            "interpretation": self._get_interpretation(bubble_score, risk_level),
        }

    def get_precomputed_score(self, region: str) -> dict | None:
        """Get bubble score from pre-computed mock data."""
        data = PRECOMPUTED_SCORES.get(region)
        if not data:
            return None
        return self.calculate_score(
            region=region,
            avg_property_price=data["avg_property_price"],
            median_income=data["median_income"],
            median_annual_rent=data["median_annual_rent"],
            price_growth_yoy=data["price_growth_yoy"],
        )

    def get_all_scores(self) -> list:
        """Get bubble scores for all pre-computed regions."""
        return [self.get_precomputed_score(r) for r in PRECOMPUTED_SCORES]
