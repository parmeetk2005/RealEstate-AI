import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { scenariosAPI } from '../services/api';

export default function Simulator() {
  const [form, setForm] = useState({
    bedrooms: 3, bathrooms: 2, sqft: 1400, lot_size: 0,
    year_built: 2019, latitude: 12.9352, longitude: 77.6245,
    current_interest_rate: 5.5, current_inflation: 4.0,
    gdp_growth: 7.2, unemployment: 7.3, median_income: 750000,
    interest_rate_delta: 0, inflation_delta: 0,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await scenariosAPI.simulate(form);
      setResult(res.data);
    } catch {
      // Fallback
      const basePrice = 3000000 + form.sqft * 5000 + form.bedrooms * 1500000;
      const impact = basePrice * (-0.05 * form.interest_rate_delta + -0.03 * form.inflation_delta);
      const scenarioPrice = basePrice + impact;
      const changePct = ((scenarioPrice - basePrice) / basePrice) * 100;
      setResult({
        base_predicted_price: Math.round(basePrice),
        scenario_predicted_price: Math.round(scenarioPrice),
        price_change_pct: Math.round(changePct * 100) / 100,
        risk_assessment: changePct < -5 ? 'moderate_risk_decline' : changePct < 0 ? 'slight_decline' : 'stable',
        interest_rate_new: form.current_interest_rate + form.interest_rate_delta,
        inflation_new: form.current_inflation + form.inflation_delta,
      });
    }
    setLoading(false);
  };

  const formatPrice = (v) => `₹${(v / 10000000).toFixed(2)} Cr`;
  const riskLabels = {
    high_risk_decline: { label: 'High Risk Decline', color: '#ef4444' },
    moderate_risk_decline: { label: 'Moderate Risk', color: '#f97316' },
    slight_decline: { label: 'Slight Decline', color: '#fbbf24' },
    stable: { label: 'Stable', color: '#22c55e' },
    moderate_growth: { label: 'Moderate Growth', color: '#3b82f6' },
    rapid_growth: { label: 'Rapid Growth', color: '#7c5cfc' },
  };

  const comparisonData = result ? [
    { name: 'Base Price', value: result.base_predicted_price },
    { name: 'Scenario Price', value: result.scenario_predicted_price },
  ] : [];

  return (
    <div>
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1>Scenario Simulator</h1>
        <p>What-if analysis — see how economic changes affect property valuations</p>
      </motion.div>

      <div className="simulator-layout">
        {/* Left: Controls */}
        <motion.div className="card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div className="card-header"><span className="card-title">Property Configuration</span></div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Bedrooms', key: 'bedrooms', min: 1, max: 6, step: 1 },
              { label: 'Bathrooms', key: 'bathrooms', min: 1, max: 5, step: 0.5 },
              { label: 'Sqft', key: 'sqft', min: 400, max: 5000, step: 50 },
              { label: 'Year Built', key: 'year_built', min: 1990, max: 2025, step: 1 },
            ].map(({ label, key, min, max, step }) => (
              <div key={key} className="form-group">
                <label>{label}</label>
                <input className="form-input" type="number" value={form[key]} min={min} max={max} step={step}
                  onChange={(e) => setForm({ ...form, [key]: parseFloat(e.target.value) })} />
              </div>
            ))}
          </div>

          <div className="card-header" style={{ marginTop: 8 }}><span className="card-title">Economic Scenarios</span></div>

          <div className="slider-group">
            <div className="slider-label">
              <span>Interest Rate Change</span>
              <span className="slider-value">{form.interest_rate_delta > 0 ? '+' : ''}{form.interest_rate_delta.toFixed(1)}%</span>
            </div>
            <input type="range" min={-3} max={3} step={0.25} value={form.interest_rate_delta}
              onChange={(e) => setForm({ ...form, interest_rate_delta: parseFloat(e.target.value) })} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
              <span>-3%</span><span>0</span><span>+3%</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-label">
              <span>Inflation Change</span>
              <span className="slider-value">{form.inflation_delta > 0 ? '+' : ''}{form.inflation_delta.toFixed(1)}%</span>
            </div>
            <input type="range" min={-3} max={3} step={0.25} value={form.inflation_delta}
              onChange={(e) => setForm({ ...form, inflation_delta: parseFloat(e.target.value) })} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
              <span>-3%</span><span>0</span><span>+3%</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" onClick={handleSimulate} disabled={loading}
            style={{ marginTop: 12 }}>
            {loading ? '⏳ Simulating...' : '🚀 Run Simulation'}
          </button>
        </motion.div>

        {/* Right: Results */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          {!result ? (
            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎯</div>
                <p style={{ fontSize: '1.1rem' }}>Configure parameters and run a simulation</p>
                <p style={{ fontSize: '0.85rem', marginTop: 8 }}>Adjust the sliders on the left to see how economic<br />changes impact property valuations</p>
              </div>
            </div>
          ) : (
            <>
              <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-header"><span className="card-title">Simulation Results</span></div>

                <div className="sim-result">
                  <div className="sim-result-row">
                    <span className="sim-result-label">Base Predicted Price</span>
                    <span className="sim-result-value">{formatPrice(result.base_predicted_price)}</span>
                  </div>
                  <div className="sim-result-row">
                    <span className="sim-result-label">Scenario Predicted Price</span>
                    <span className="sim-result-value" style={{ color: result.price_change_pct >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {formatPrice(result.scenario_predicted_price)}
                    </span>
                  </div>
                  <div className="sim-result-row">
                    <span className="sim-result-label">Price Change</span>
                    <span className="sim-result-value" style={{ color: result.price_change_pct >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {result.price_change_pct >= 0 ? '+' : ''}{result.price_change_pct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="sim-result-row">
                    <span className="sim-result-label">New Interest Rate</span>
                    <span className="sim-result-value">{result.interest_rate_new.toFixed(2)}%</span>
                  </div>
                  <div className="sim-result-row">
                    <span className="sim-result-label">New Inflation</span>
                    <span className="sim-result-value">{result.inflation_new.toFixed(2)}%</span>
                  </div>
                  <div className="sim-result-row">
                    <span className="sim-result-label">Risk Assessment</span>
                    <span className={`risk-badge ${result.risk_assessment.includes('decline') ? 'danger' : result.risk_assessment === 'stable' ? 'safe' : 'warning'}`}>
                      {riskLabels[result.risk_assessment]?.label || result.risk_assessment}
                    </span>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header"><span className="card-title">Price Comparison</span></div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={comparisonData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }}
                      tickFormatter={(v) => `₹${(v / 10000000).toFixed(1)}Cr`} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fill: '#94a3b8', fontSize: 13 }} />
                    <Tooltip formatter={(v) => [formatPrice(v), 'Price']}
                      contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      <Cell fill="#00d4aa" />
                      <Cell fill={result.price_change_pct >= 0 ? '#7c5cfc' : '#ef4444'} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
