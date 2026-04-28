"""
Real Estate AI — ML Microservice (FastAPI)
Main application entry point.
"""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()

from models.valuation_model import ValuationModel
from models.bubble_detector import BubbleDetector
from models.scenario_engine import ScenarioEngine
from inference.predictor import Predictor

app = FastAPI(
    title="Real Estate AI — ML Service",
    description="AI-powered property valuation, bubble detection, and scenario simulation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
predictor = Predictor()
bubble_detector = BubbleDetector()
scenario_engine = ScenarioEngine(predictor)


# ── Schemas ──────────────────────────────────────────────────

class PropertyFeatures(BaseModel):
    bedrooms: int = Field(ge=0, le=20)
    bathrooms: float = Field(ge=0, le=10)
    sqft: int = Field(gt=0)
    lot_size: int = Field(ge=0, default=0)
    year_built: int = Field(ge=1800, le=2030)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    interest_rate: float = Field(ge=0, le=30, default=6.5)
    inflation: float = Field(ge=-5, le=50, default=4.5)
    gdp_growth: float = Field(ge=-20, le=30, default=7.0)
    unemployment: float = Field(ge=0, le=100, default=7.5)
    median_income: float = Field(gt=0, default=600000)


class PredictionResponse(BaseModel):
    predicted_price: float
    confidence_interval_low: float
    confidence_interval_high: float
    model_version: str
    features_used: dict


class BatchPredictionRequest(BaseModel):
    properties: List[PropertyFeatures]


class BubbleScoreRequest(BaseModel):
    region: str
    avg_property_price: float
    median_income: float
    median_annual_rent: float
    price_growth_yoy: float


class BubbleScoreResponse(BaseModel):
    region: str
    bubble_score: float
    price_to_income_ratio: float
    price_to_rent_ratio: float
    price_growth_rate: float
    risk_level: str
    interpretation: str


class ScenarioRequest(BaseModel):
    bedrooms: int = Field(ge=0, le=20)
    bathrooms: float = Field(ge=0, le=10)
    sqft: int = Field(gt=0)
    lot_size: int = Field(ge=0, default=0)
    year_built: int = Field(ge=1800, le=2030)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    current_interest_rate: float = Field(ge=0, le=30, default=6.5)
    current_inflation: float = Field(ge=-5, le=50, default=4.5)
    gdp_growth: float = Field(ge=-20, le=30, default=7.0)
    unemployment: float = Field(ge=0, le=100, default=7.5)
    median_income: float = Field(gt=0, default=600000)
    interest_rate_delta: float = Field(ge=-10, le=10)
    inflation_delta: float = Field(ge=-10, le=10)


class ScenarioResponse(BaseModel):
    base_predicted_price: float
    scenario_predicted_price: float
    price_change_pct: float
    risk_assessment: str
    interest_rate_new: float
    inflation_new: float


# ── Endpoints ────────────────────────────────────────────────

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ml-service", "version": "1.0.0"}


@app.get("/model/info")
async def model_info():
    return predictor.get_model_info()


@app.post("/predict", response_model=PredictionResponse)
async def predict_price(features: PropertyFeatures):
    """Predict property price based on features and economic indicators."""
    try:
        result = predictor.predict(features.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/batch")
async def batch_predict(request: BatchPredictionRequest):
    """Batch predict prices for multiple properties."""
    try:
        results = []
        for prop in request.properties:
            result = predictor.predict(prop.model_dump())
            results.append(result)
        return {"predictions": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/bubble-score", response_model=BubbleScoreResponse)
async def calculate_bubble_score(request: BubbleScoreRequest):
    """Calculate bubble risk score for a region."""
    try:
        result = bubble_detector.calculate_score(
            region=request.region,
            avg_property_price=request.avg_property_price,
            median_income=request.median_income,
            median_annual_rent=request.median_annual_rent,
            price_growth_yoy=request.price_growth_yoy
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/bubble-score/{region}", response_model=BubbleScoreResponse)
async def get_bubble_score(region: str):
    """Get pre-computed bubble score for a region using mock data."""
    try:
        result = bubble_detector.get_precomputed_score(region)
        if not result:
            raise HTTPException(status_code=404, detail=f"No data for region: {region}")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/simulate", response_model=ScenarioResponse)
async def simulate_scenario(request: ScenarioRequest):
    """Run what-if scenario simulation."""
    try:
        result = scenario_engine.simulate(request.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("ML_SERVICE_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
