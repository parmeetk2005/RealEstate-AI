-- Real Estate AI — Database Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    address VARCHAR(500) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20),
    bedrooms INTEGER NOT NULL,
    bathrooms NUMERIC(3,1) NOT NULL,
    sqft INTEGER NOT NULL,
    lot_size INTEGER,
    year_built INTEGER,
    property_type VARCHAR(50) DEFAULT 'apartment',
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE property_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    price NUMERIC(15,2) NOT NULL,
    price_date DATE NOT NULL,
    source VARCHAR(100) DEFAULT 'synthetic',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE economic_indicators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    indicator_type VARCHAR(50) NOT NULL,
    value NUMERIC(10,4) NOT NULL,
    region VARCHAR(100) DEFAULT 'India',
    recorded_date DATE NOT NULL,
    source VARCHAR(100) DEFAULT 'synthetic',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE rent_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    median_rent NUMERIC(12,2) NOT NULL,
    rent_date DATE NOT NULL,
    property_type VARCHAR(50) DEFAULT 'apartment',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bubble_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    region VARCHAR(100) NOT NULL,
    bubble_score NUMERIC(4,3) NOT NULL,
    price_to_income_ratio NUMERIC(8,4),
    price_to_rent_ratio NUMERIC(8,4),
    price_growth_rate NUMERIC(8,4),
    risk_level VARCHAR(20) DEFAULT 'safe',
    calculated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    predicted_price NUMERIC(15,2) NOT NULL,
    confidence_interval_low NUMERIC(15,2),
    confidence_interval_high NUMERIC(15,2),
    model_version VARCHAR(50) DEFAULT 'v1.0',
    features_used JSONB,
    predicted_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE scenarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    base_property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    base_price NUMERIC(15,2),
    interest_rate_delta NUMERIC(5,2),
    inflation_delta NUMERIC(5,2),
    predicted_price NUMERIC(15,2),
    price_change_pct NUMERIC(8,4),
    risk_change VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_property_prices_pid ON property_prices(property_id);
CREATE INDEX idx_property_prices_date ON property_prices(price_date);
CREATE INDEX idx_economic_type ON economic_indicators(indicator_type);
CREATE INDEX idx_economic_date ON economic_indicators(recorded_date);
CREATE INDEX idx_rent_city ON rent_data(city);
CREATE INDEX idx_bubble_region ON bubble_scores(region);
CREATE INDEX idx_predictions_pid ON predictions(property_id);
