"""
Training script — Trains valuation model from database data.
Usage: python -m training.train
"""
import numpy as np
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from models.valuation_model import ValuationModel
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


def generate_training_data(n_samples=1000):
    """Generate synthetic training data when DB is not available."""
    np.random.seed(42)

    X = np.column_stack([
        np.random.randint(1, 5, n_samples),
        np.random.uniform(1, 4, n_samples),
        np.random.randint(500, 3000, n_samples),
        np.random.randint(0, 1000, n_samples),
        np.random.randint(2000, 2024, n_samples),
        np.random.uniform(12.8, 19.2, n_samples),
        np.random.uniform(72.8, 80.3, n_samples),
        np.random.uniform(5.0, 8.0, n_samples),
        np.random.uniform(3.0, 7.0, n_samples),
        np.random.uniform(5.0, 9.0, n_samples),
        np.random.uniform(5.0, 10.0, n_samples),
        np.random.uniform(400000, 800000, n_samples),
    ])

    y = (
        2000000
        + X[:, 0] * 1500000
        + X[:, 1] * 800000
        + X[:, 2] * 5000
        + X[:, 3] * 2000
        + (X[:, 4] - 2000) * 100000
        + (X[:, 5] - 15) * 500000
        - X[:, 7] * 300000
        - X[:, 8] * 200000
        + X[:, 9] * 150000
        - X[:, 10] * 180000
        + X[:, 11] * 5
        + np.random.normal(0, 500000, n_samples)
    )
    y = np.maximum(y, 1000000)

    return X, y


def train():
    """Train and evaluate the valuation model."""
    print("=" * 60)
    print("Real Estate AI — Model Training")
    print("=" * 60)

    # Generate data
    print("\n[1/4] Generating training data...")
    X, y = generate_training_data(1000)
    print(f"  Dataset: {X.shape[0]} samples, {X.shape[1]} features")

    # Split
    print("\n[2/4] Splitting data (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"  Train: {X_train.shape[0]}, Test: {X_test.shape[0]}")

    # Train
    print("\n[3/4] Training GradientBoostingRegressor...")
    model = ValuationModel()
    model.scaler.fit(X_train)
    X_train_scaled = model.scaler.transform(X_train)
    X_test_scaled = model.scaler.transform(X_test)
    model.model.fit(X_train_scaled, y_train)
    model.is_trained = True

    # Evaluate
    print("\n[4/4] Evaluating model...")
    y_pred = model.model.predict(X_test_scaled)

    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))

    # Cross-validation
    cv_scores = cross_val_score(model.model, X_train_scaled, y_train, cv=5, scoring="r2")

    print(f"\n  R² Score:       {r2:.4f}")
    print(f"  MAE:            ₹{mae:,.0f}")
    print(f"  RMSE:           ₹{rmse:,.0f}")
    print(f"  CV R² (5-fold): {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

    # Save
    model.save()
    print(f"\n  Model saved to: {os.path.join(model.__class__.__name__, 'trained_models/')}")
    print("=" * 60)
    print("Training complete!")


if __name__ == "__main__":
    train()
