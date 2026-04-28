"""
Valuation Model — Property Price Prediction using Gradient Boosting.
Uses scikit-learn GradientBoostingRegressor as an XGBoost-equivalent baseline.
"""
import numpy as np
import os
import joblib
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler


MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "trained_models")
os.makedirs(MODEL_DIR, exist_ok=True)


class ValuationModel:
    """Property valuation model using Gradient Boosting Regression."""

    FEATURE_NAMES = [
        "bedrooms", "bathrooms", "sqft", "lot_size", "year_built",
        "latitude", "longitude", "interest_rate", "inflation",
        "gdp_growth", "unemployment", "median_income"
    ]

    def __init__(self):
        self.model = GradientBoostingRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.1,
            min_samples_split=5,
            min_samples_leaf=3,
            subsample=0.8,
            random_state=42
        )
        self.scaler = StandardScaler()
        self.is_trained = False
        self.model_version = "v1.0-gb"
        self.metrics = {}
        self._try_load()

    def _try_load(self):
        """Attempt to load a pre-trained model."""
        model_path = os.path.join(MODEL_DIR, "valuation_model.joblib")
        scaler_path = os.path.join(MODEL_DIR, "valuation_scaler.joblib")
        if os.path.exists(model_path) and os.path.exists(scaler_path):
            self.model = joblib.load(model_path)
            self.scaler = joblib.load(scaler_path)
            self.is_trained = True

    def _build_synthetic_model(self):
        """Build a synthetic model for MVP when no training data is available."""
        np.random.seed(42)
        n_samples = 500

        # Generate realistic synthetic training data
        X = np.column_stack([
            np.random.randint(1, 5, n_samples),          # bedrooms
            np.random.uniform(1, 4, n_samples),           # bathrooms
            np.random.randint(500, 3000, n_samples),      # sqft
            np.random.randint(0, 1000, n_samples),        # lot_size
            np.random.randint(2000, 2024, n_samples),     # year_built
            np.random.uniform(12.8, 19.2, n_samples),     # latitude (India)
            np.random.uniform(72.8, 80.3, n_samples),     # longitude (India)
            np.random.uniform(5.0, 8.0, n_samples),       # interest_rate
            np.random.uniform(3.0, 7.0, n_samples),       # inflation
            np.random.uniform(5.0, 9.0, n_samples),       # gdp_growth
            np.random.uniform(5.0, 10.0, n_samples),      # unemployment
            np.random.uniform(400000, 800000, n_samples),  # median_income
        ])

        # Price formula: base + features impact
        y = (
            2000000                                    # base price ₹20L
            + X[:, 0] * 1500000                       # bedrooms
            + X[:, 1] * 800000                         # bathrooms
            + X[:, 2] * 5000                           # sqft (₹5000/sqft)
            + X[:, 3] * 2000                           # lot_size
            + (X[:, 4] - 2000) * 100000                # newer = pricier
            + (X[:, 5] - 15) * 500000                  # location latitude effect
            - X[:, 7] * 300000                         # higher interest = lower price
            - X[:, 8] * 200000                         # higher inflation = lower price
            + X[:, 9] * 150000                         # higher GDP = higher price
            - X[:, 10] * 180000                        # higher unemployment = lower price
            + X[:, 11] * 5                             # income effect
            + np.random.normal(0, 500000, n_samples)   # noise
        )
        y = np.maximum(y, 1000000)  # floor at ₹10L

        self.scaler.fit(X)
        X_scaled = self.scaler.transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True
        self.save()

    def train(self, X, y):
        """Train the model on provided data."""
        self.scaler.fit(X)
        X_scaled = self.scaler.transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True

    def predict(self, features_dict: dict) -> dict:
        """Predict price from a features dictionary."""
        if not self.is_trained:
            self._build_synthetic_model()

        feature_values = [features_dict.get(f, 0) for f in self.FEATURE_NAMES]
        X = np.array([feature_values])
        X_scaled = self.scaler.transform(X)
        predicted = self.model.predict(X_scaled)[0]

        # Confidence interval (±10% for MVP)
        margin = predicted * 0.10
        return {
            "predicted_price": round(float(predicted), 2),
            "confidence_interval_low": round(float(predicted - margin), 2),
            "confidence_interval_high": round(float(predicted + margin), 2),
            "model_version": self.model_version,
            "features_used": features_dict,
        }

    def save(self):
        """Persist model to disk."""
        joblib.dump(self.model, os.path.join(MODEL_DIR, "valuation_model.joblib"))
        joblib.dump(self.scaler, os.path.join(MODEL_DIR, "valuation_scaler.joblib"))

    def load(self):
        """Load model from disk."""
        self._try_load()

    def get_info(self) -> dict:
        return {
            "model_type": "GradientBoostingRegressor",
            "version": self.model_version,
            "is_trained": self.is_trained,
            "features": self.FEATURE_NAMES,
            "n_estimators": 200,
            "max_depth": 5,
        }
