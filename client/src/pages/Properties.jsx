import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineHome, HiOutlineLocationMarker } from 'react-icons/hi';
import { propertiesAPI } from '../services/api';

const MOCK_PROPERTIES = [
  { id: '1', address: '101 Marine Drive', city: 'Mumbai', state: 'Maharashtra', bedrooms: 3, bathrooms: 2, sqft: 1200, year_built: 2018, property_type: 'apartment', prices: [{ price: 18000000 }] },
  { id: '2', address: '22 Bandra West', city: 'Mumbai', state: 'Maharashtra', bedrooms: 2, bathrooms: 2, sqft: 950, year_built: 2015, property_type: 'apartment', prices: [{ price: 14500000 }] },
  { id: '3', address: '15 Connaught Place', city: 'Delhi', state: 'Delhi', bedrooms: 3, bathrooms: 2, sqft: 1500, year_built: 2012, property_type: 'apartment', prices: [{ price: 14100000 }] },
  { id: '4', address: '42 Vasant Kunj', city: 'Delhi', state: 'Delhi', bedrooms: 4, bathrooms: 3, sqft: 2000, year_built: 2018, property_type: 'house', prices: [{ price: 18500000 }] },
  { id: '5', address: '10 Koramangala 5th Block', city: 'Bangalore', state: 'Karnataka', bedrooms: 3, bathrooms: 2, sqft: 1400, year_built: 2019, property_type: 'apartment', prices: [{ price: 17000000 }] },
  { id: '6', address: '25 Whitefield Main', city: 'Bangalore', state: 'Karnataka', bedrooms: 3, bathrooms: 2, sqft: 1600, year_built: 2020, property_type: 'apartment', prices: [{ price: 15200000 }] },
  { id: '7', address: '20 Hitech City', city: 'Hyderabad', state: 'Telangana', bedrooms: 3, bathrooms: 2, sqft: 1500, year_built: 2020, property_type: 'apartment', prices: [{ price: 9350000 }] },
  { id: '8', address: '35 Banjara Hills', city: 'Hyderabad', state: 'Telangana', bedrooms: 4, bathrooms: 3, sqft: 2400, year_built: 2017, property_type: 'villa', prices: [{ price: 22000000 }] },
  { id: '9', address: '14 Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', bedrooms: 3, bathrooms: 2, sqft: 1350, year_built: 2018, property_type: 'apartment', prices: [{ price: 9250000 }] },
  { id: '10', address: '9 Besant Nagar', city: 'Chennai', state: 'Tamil Nadu', bedrooms: 4, bathrooms: 3, sqft: 2100, year_built: 2014, property_type: 'villa', prices: [{ price: 16800000 }] },
  { id: '11', address: '8 Juhu Scheme', city: 'Mumbai', state: 'Maharashtra', bedrooms: 4, bathrooms: 3, sqft: 2200, year_built: 2020, property_type: 'villa', prices: [{ price: 32000000 }] },
  { id: '12', address: '77 Greater Kailash', city: 'Delhi', state: 'Delhi', bedrooms: 4, bathrooms: 3.5, sqft: 2500, year_built: 2010, property_type: 'villa', prices: [{ price: 28000000 }] },
];

const ICONS = { apartment: '🏢', house: '🏠', villa: '🏡', penthouse: '🏙️', plot: '📐' };
const formatPrice = (v) => `₹${(v / 10000000).toFixed(2)} Cr`;
const CITIES = ['All', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai'];
const TYPES = ['All', 'apartment', 'house', 'villa', 'penthouse'];

export default function Properties() {
  const [properties, setProperties] = useState(MOCK_PROPERTIES);
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    propertiesAPI.getAll()
      .then((res) => {
        if (res.data?.properties?.length > 0) setProperties(res.data.properties);
      })
      .catch(() => {});
  }, []);

  const filtered = properties.filter((p) => {
    if (cityFilter !== 'All' && p.city !== cityFilter) return false;
    if (typeFilter !== 'All' && p.property_type !== typeFilter) return false;
    return true;
  });

  return (
    <div>
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1>Properties</h1>
        <p>Browse and analyze properties across major Indian cities</p>
      </motion.div>

      <div className="filters-bar">
        <select className="filter-select" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
          {CITIES.map((c) => <option key={c} value={c}>{c === 'All' ? '🏙️ All Cities' : c}</option>)}
        </select>
        <select className="filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          {TYPES.map((t) => <option key={t} value={t}>{t === 'All' ? '🏠 All Types' : t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', alignSelf: 'center', marginLeft: 8 }}>
          {filtered.length} properties found
        </span>
      </div>

      <div className="properties-grid">
        {filtered.map((prop, i) => {
          const price = prop.prices?.[0]?.price || 0;
          return (
            <motion.div className="property-card" key={prop.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }}>
              <div className="property-image">
                {ICONS[prop.property_type] || '🏢'}
                <span className="property-badge">{prop.property_type}</span>
              </div>
              <div className="property-info">
                <div className="property-price">{price > 0 ? formatPrice(price) : 'Price N/A'}</div>
                <div className="property-address">
                  <HiOutlineLocationMarker style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {prop.address}, {prop.city}
                </div>
                <div className="property-features">
                  <span className="property-feature">🛏️ {prop.bedrooms} Beds</span>
                  <span className="property-feature">🚿 {prop.bathrooms} Bath</span>
                  <span className="property-feature">📐 {prop.sqft} sqft</span>
                  <span className="property-feature">📅 {prop.year_built}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
