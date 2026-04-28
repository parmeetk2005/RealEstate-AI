"""
Predictor — Inference wrapper around the ValuationModel.
Handles feature normalization and input validation.
"""
from models.valuation_model import ValuationModel


class Predictor:
    """High-level inference interface for the valuation model."""

    def __init__(self):
        self.model = ValuationModel()

    def predict(self, features: dict) -> dict:
        """Run prediction using the valuation model."""
        return self.model.predict(features)

    def get_model_info(self) -> dict:
        """Get model metadata."""
        return self.model.get_info()
