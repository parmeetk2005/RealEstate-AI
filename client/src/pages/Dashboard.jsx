import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { HiOutlineCurrencyRupee, HiOutlineTrendingUp, HiOutlineLocationMarker, HiOutlineExclamation } from 'react-icons/hi';
import { dashboardAPI } from '../services/api';

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }) };

// Fallback mock data
const FALLBACK = {
  summary: {
    total_properties: 50, avg_price: 12450000, avg_price_change: 14.2,
    cities_covered: 5, avg_bubble_score: 0.52, highest_risk_city: 'Bangalore',
    latest_interest_rate: 5.50, latest_inflation: 4.00,
  },
  city_stats: [
    { city: 'Mumbai', avg_price: 16200000, price_change: 20.0, bubble_score: 0.72, risk_level: 'danger', property_count: 10 },
    { city: 'Delhi', avg_price: 13100000, price_change: 17.5, bubble_score: 0.48, risk_level: 'warning', property_count: 10 },
    { city: 'Bangalore', avg_price: 14500000, price_change: 78.9, bubble_score: 0.81, risk_level: 'danger', property_count: 10 },
    { city: 'Hyderabad', avg_price: 9200000, price_change: 10.0, bubble_score: 0.25, risk_level: 'safe', property_count: 10 },
    { city: 'Chennai', avg_price: 8800000, price_change: 18.6, bubble_score: 0.35, risk_level: 'warning', property_count: 10 },
  ],
  price_trends: [
    { month: 'Jan', Mumbai: 15.0, Delhi: 12.0, Bangalore: 9.5, Hyderabad: 8.5, Chennai: 7.8 },
    { month: 'Feb', Mumbai: 15.2, Delhi: 12.2, Bangalore: 9.8, Hyderabad: 8.6, Chennai: 7.9 },
    { month: 'Mar', Mumbai: 15.5, Delhi: 12.3, Bangalore: 10.2, Hyderabad: 8.6, Chennai: 8.0 },
    { month: 'Apr', Mumbai: 15.7, Delhi: 12.5, Bangalore: 10.7, Hyderabad: 8.7, Chennai: 8.1 },
    { month: 'May', Mumbai: 15.9, Delhi: 12.7, Bangalore: 11.3, Hyderabad: 8.8, Chennai: 8.2 },
    { month: 'Jun', Mumbai: 16.2, Delhi: 12.9, Bangalore: 11.9, Hyderabad: 8.9, Chennai: 8.4 },
    { month: 'Jul', Mumbai: 16.5, Delhi: 13.1, Bangalore: 12.6, Hyderabad: 8.9, Chennai: 8.5 },
    { month: 'Aug', Mumbai: 16.8, Delhi: 13.3, Bangalore: 13.4, Hyderabad: 9.0, Chennai: 8.7 },
    { month: 'Sep', Mumbai: 17.1, Delhi: 13.5, Bangalore: 14.2, Hyderabad: 9.1, Chennai: 8.8 },
    { month: 'Oct', Mumbai: 17.4, Delhi: 13.7, Bangalore: 15.1, Hyderabad: 9.2, Chennai: 9.0 },
    { month: 'Nov', Mumbai: 17.7, Delhi: 13.9, Bangalore: 16.0, Hyderabad: 9.3, Chennai: 9.1 },
    { month: 'Dec', Mumbai: 18.0, Delhi: 14.1, Bangalore: 17.0, Hyderabad: 9.4, Chennai: 9.3 },
  ],
};

const formatPrice = (v) => `₹${(v / 1000000).toFixed(1)}M`;
const formatLakh = (v) => `₹${(v / 100000).toFixed(0)}L`;

const COLORS = {
  Mumbai: '#00d4aa',
  Delhi: '#7c5cfc',
  Bangalore: '#f97316',
  Hyderabad: '#3b82f6',
  Chennai: '#ec4899',
};

export default function Dashboard() {
  const [data, setData] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getSummary()
      .then((res) => setData(res.data))
      .catch(() => setData(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  const { summary, city_stats, price_trends } = data;

  const kpis = [
    { label: 'Total Properties', value: summary.total_properties, icon: <HiOutlineLocationMarker />, change: null },
    { label: 'Avg Property Price', value: formatPrice(summary.avg_price), icon: <HiOutlineCurrencyRupee />, change: `+${summary.avg_price_change}% YoY`, positive: true },
    { label: 'Avg Bubble Score', value: summary.avg_bubble_score?.toFixed(2), icon: <HiOutlineExclamation />, change: summary.highest_risk_city + ' highest risk', positive: false },
    { label: 'Interest Rate', value: summary.latest_interest_rate + '%', icon: <HiOutlineTrendingUp />, change: 'Inflation: ' + summary.latest_inflation + '%', positive: null },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload) return null;
    return (
      <div style={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '12px 16px' }}>
        <p style={{ fontWeight: 600, marginBottom: 8 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: '0.85rem' }}>
            {p.dataKey}: ₹{p.value}M
          </p>
        ))}
      </div>
    );
  };

  return (
    <div>
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1>Dashboard</h1>
        <p>Real-time market analytics and AI-driven insights</p>
      </motion.div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map((kpi, i) => (
          <motion.div className="kpi-card" key={i} custom={i} variants={fadeIn} initial="hidden" animate="visible">
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">{kpi.value}</div>
            {kpi.change && (
              <div className={`kpi-change ${kpi.positive ? 'positive' : kpi.positive === false ? 'negative' : ''}`}>
                {kpi.change}
              </div>
            )}
            <div className="kpi-icon">{kpi.icon}</div>
          </motion.div>
        ))}
      </div>

      {/* Price Trends Chart */}
      <div className="charts-grid">
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="card-header">
            <span className="card-title">Price Trends (₹ in Millions)</span>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={price_trends}>
              <defs>
                {Object.entries(COLORS).map(([city, color]) => (
                  <linearGradient key={city} id={`grad-${city}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {Object.entries(COLORS).map(([city, color]) => (
                <Area key={city} type="monotone" dataKey={city} stroke={color} fill={`url(#grad-${city})`} strokeWidth={2} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Bubble Risk Overview */}
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="card-header">
            <span className="card-title">Bubble Risk by City</span>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={city_stats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" domain={[0, 1]} tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis dataKey="city" type="category" width={90} tick={{ fill: '#94a3b8', fontSize: 13 }} />
              <Tooltip
                formatter={(v) => [v.toFixed(3), 'Bubble Score']}
                contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
              />
              <Bar dataKey="bubble_score" radius={[0, 6, 6, 0]} fill="url(#barGrad)">
                {city_stats.map((entry, i) => (
                  <rect key={i} fill={entry.risk_level === 'danger' ? '#ef4444' : entry.risk_level === 'warning' ? '#fbbf24' : '#22c55e'} />
                ))}
              </Bar>
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00d4aa" />
                  <stop offset="100%" stopColor="#7c5cfc" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* City Stats Table */}
      <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <div className="card-header">
          <span className="card-title">City Performance Overview</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['City', 'Avg Price', 'YoY Change', 'Bubble Score', 'Risk Level', 'Properties'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {city_stats.map((city, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>{city.city}</td>
                  <td style={{ padding: '14px 16px', fontFamily: 'Outfit', fontWeight: 600 }}>{formatPrice(city.avg_price)}</td>
                  <td style={{ padding: '14px 16px', color: city.price_change > 15 ? 'var(--danger)' : 'var(--success)' }}>+{city.price_change}%</td>
                  <td style={{ padding: '14px 16px', fontFamily: 'Outfit', fontWeight: 600 }}>{city.bubble_score.toFixed(2)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`risk-badge ${city.risk_level}`}>{city.risk_level}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>{city.property_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
