import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { bubbleAPI } from '../services/api';

const MOCK_SCORES = [
  { region: 'Mumbai', bubble_score: 0.72, price_to_income_ratio: 25.0, price_to_rent_ratio: 33.3, price_growth_rate: 0.20, risk_level: 'danger', interpretation: 'High bubble risk detected. Prices appear disconnected from fundamentals.' },
  { region: 'Delhi', bubble_score: 0.48, price_to_income_ratio: 20.7, price_to_rent_ratio: 30.9, price_growth_rate: 0.175, risk_level: 'warning', interpretation: 'Some indicators show overheating. Monitor closely for bubble formation.' },
  { region: 'Bangalore', bubble_score: 0.81, price_to_income_ratio: 22.6, price_to_rent_ratio: 37.2, price_growth_rate: 0.79, risk_level: 'danger', interpretation: 'High bubble risk detected. Prices appear disconnected from fundamentals.' },
  { region: 'Hyderabad', bubble_score: 0.25, price_to_income_ratio: 17.0, price_to_rent_ratio: 32.5, price_growth_rate: 0.10, risk_level: 'safe', interpretation: 'Market fundamentals are healthy. Low risk of a housing bubble.' },
  { region: 'Chennai', bubble_score: 0.35, price_to_income_ratio: 18.5, price_to_rent_ratio: 27.5, price_growth_rate: 0.15, risk_level: 'warning', interpretation: 'Some indicators show overheating. Monitor closely for bubble formation.' },
];

const riskColors = { safe: '#22c55e', warning: '#fbbf24', danger: '#ef4444' };

export default function BubbleMap() {
  const [scores, setScores] = useState(MOCK_SCORES);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    bubbleAPI.getAll()
      .then((res) => { if (Array.isArray(res.data) && res.data.length > 0) setScores(res.data); })
      .catch(() => {});
  }, []);

  const radarData = scores.map((s) => ({
    region: s.region,
    'Price/Income': Math.min((s.price_to_income_ratio / 30) * 100, 100),
    'Price/Rent': Math.min((s.price_to_rent_ratio / 40) * 100, 100),
    'Growth Rate': Math.min((s.price_growth_rate / 0.5) * 100, 100),
  }));

  const detail = selected || scores[0];

  return (
    <div>
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1>Bubble Risk Map</h1>
        <p>AI-powered housing bubble detection across Indian cities</p>
      </motion.div>

      {/* Region Cards */}
      <div className="bubble-map-grid" style={{ marginBottom: 28 }}>
        {scores.map((score, i) => (
          <motion.div
            key={score.region}
            className={`region-card risk-${score.risk_level}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setSelected(score)}
            style={{ cursor: 'pointer', outline: detail?.region === score.region ? `2px solid ${riskColors[score.risk_level]}` : 'none' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="region-name">{score.region}</span>
              <span className={`risk-badge ${score.risk_level}`}>
                {score.risk_level === 'danger' ? '⚠️' : score.risk_level === 'warning' ? '⚡' : '✅'} {score.risk_level}
              </span>
            </div>

            {/* Bubble Score Gauge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: `conic-gradient(${riskColors[score.risk_level]} ${score.bubble_score * 360}deg, rgba(255,255,255,0.05) 0deg)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.2rem', color: riskColors[score.risk_level],
                }}>
                  {score.bubble_score.toFixed(2)}
                </div>
              </div>
              <div style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {score.interpretation}
              </div>
            </div>

            <div className="region-stats">
              <div className="region-stat">
                <div className="region-stat-label">Price / Income</div>
                <div className="region-stat-value">{score.price_to_income_ratio.toFixed(1)}x</div>
              </div>
              <div className="region-stat">
                <div className="region-stat-label">Price / Rent</div>
                <div className="region-stat-value">{score.price_to_rent_ratio.toFixed(1)}x</div>
              </div>
              <div className="region-stat">
                <div className="region-stat-label">YoY Growth</div>
                <div className="region-stat-value" style={{ color: score.price_growth_rate > 0.15 ? 'var(--danger)' : 'var(--success)' }}>
                  {(score.price_growth_rate * 100).toFixed(1)}%
                </div>
              </div>
              <div className="region-stat">
                <div className="region-stat-label">Bubble Score</div>
                <div className="region-stat-value" style={{ color: riskColors[score.risk_level] }}>
                  {(score.bubble_score * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid-equal">
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="card-header"><span className="card-title">Bubble Score Comparison</span></div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={scores}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="region" tick={{ fill: '#94a3b8', fontSize: 13 }} />
              <YAxis domain={[0, 1]} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Bar dataKey="bubble_score" radius={[6, 6, 0, 0]}>
                {scores.map((s, i) => (
                  <rect key={i} fill={riskColors[s.risk_level]} />
                ))}
              </Bar>
              <defs>
                <linearGradient id="bubbleGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c5cfc" />
                  <stop offset="100%" stopColor="#00d4aa" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="card-header"><span className="card-title">Risk Indicators Radar</span></div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="region" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Price/Income" dataKey="Price/Income" stroke="#00d4aa" fill="#00d4aa" fillOpacity={0.2} />
              <Radar name="Price/Rent" dataKey="Price/Rent" stroke="#7c5cfc" fill="#7c5cfc" fillOpacity={0.2} />
              <Radar name="Growth Rate" dataKey="Growth Rate" stroke="#f97316" fill="#f97316" fillOpacity={0.2} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
