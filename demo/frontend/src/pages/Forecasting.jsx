import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
  Area, AreaChart, Legend
} from 'recharts';

const businessUseCases = [
  {
    title: 'Server Capacity Planning',
    color: '#3498db',
    icon: '🖥️',
    desc: 'Engineering team uses forecasts to provision servers before peak viewing periods — avoiding outages and over-provisioning costs.'
  },
  {
    title: 'Content Budget Allocation',
    color: '#e50914',
    icon: '🎬',
    desc: 'Finance team allocates content acquisition budget based on projected viewership growth per genre and region.'
  },
  {
    title: 'Investor Reporting',
    color: '#27ae60',
    icon: '📊',
    desc: 'Executive team presents growth forecasts to investors and board members to justify platform expansion decisions.'
  },
  {
    title: 'Marketing Campaign Timing',
    color: '#f5a623',
    icon: '📣',
    desc: 'Marketing team schedules campaigns before forecasted peak periods to maximize new subscriber acquisition.'
  },
];

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: '#1f1f1f',
        border: '1px solid #3a3a3a',
        borderRadius: '10px', padding: '12px 16px'
      }}>
        <div style={{ fontSize: '12px', color: '#777777', marginBottom: '6px' }}>
          {label}
        </div>
        {payload.map((entry, i) => (
          <div key={i} style={{
            fontSize: '13px', fontWeight: '700',
            color: entry.color, marginBottom: '2px'
          }}>
            {entry.name}: {entry.value?.toLocaleString()}
          </div>
        ))}
      </div>
    );
  }
  return null;
}

function Forecasting() {
  const [history, setHistory]     = useState([]);
  const [forecast, setForecast]   = useState([]);
  const [months, setMonths]       = useState(6);
  const [loading, setLoading]     = useState(false);
  const [histLoading, setHistLoading] = useState(true);
  const [error, setError]         = useState('');
  const [combined, setCombined]   = useState([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/forecast/history')
      .then(res => {
        setHistory(res.data);
        setHistLoading(false);
      })
      .catch(() => setHistLoading(false));
  }, []);

  const handleForecast = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(
        `http://127.0.0.1:5000/api/forecast/predict?months=${months}`
      );
      const forecastData = res.data.forecast;
      setForecast(forecastData);

      // Combine historical and forecast for chart
      const histPoints = history.slice(-6).map((h, i) => ({
        period:   `${h.year}-${String(h.month).padStart(2, '0')}`,
        actual:   h.sessions,
        forecast: null
      }));

      const forecastPoints = forecastData.map(f => ({
        period:   f.period,
        actual:   null,
        forecast: f.predicted_sessions
      }));

      setCombined([...histPoints, ...forecastPoints]);
    } catch (err) {
      setError('Failed to connect to backend. Make sure Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Prepare historical chart data
  const historyChartData = history.map(h => ({
    period:   `${h.year}-${String(h.month).padStart(2, '0')}`,
    sessions: h.sessions
  }));

  // Summary stats
  const avgSessions   = history.length > 0
    ? Math.round(history.reduce((a, b) => a + b.sessions, 0) / history.length)
    : 0;
  const maxSessions   = history.length > 0
    ? Math.max(...history.map(h => h.sessions))
    : 0;
  const totalSessions = history.reduce((a, b) => a + (b.sessions || 0), 0);
  const growthRate    = history.length > 1
    ? (((history[history.length - 1]?.sessions - history[0]?.sessions) / history[0]?.sessions) * 100).toFixed(1)
    : 0;

  return (
    <div className="page-container">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: '#9b59b620', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>
            📈
          </div>
          <div className="page-title" style={{ marginBottom: 0 }}>Viewership Forecasting</div>
        </div>
        <div className="page-subtitle">
          LSTM deep learning model forecasts future viewing sessions —
          used by engineering, finance and marketing teams for data driven planning
        </div>
      </motion.div>

      {/* Summary KPIs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px', marginBottom: '24px'
        }}>
        {[
          { label: 'Total Sessions',   value: totalSessions.toLocaleString(), color: '#9b59b6' },
          { label: 'Monthly Average',  value: avgSessions.toLocaleString(),   color: '#3498db' },
          { label: 'Peak Month',       value: maxSessions.toLocaleString(),   color: '#e50914' },
          { label: 'Overall Growth',   value: `${growthRate}%`,               color: '#27ae60' },
        ].map(metric => (
          <div key={metric.label} style={{
            backgroundColor: '#1f1f1f',
            borderRadius: '12px', padding: '16px',
            border: '1px solid #2a2a2a',
            borderTop: `3px solid ${metric.color}`
          }}>
            <div style={{
              fontSize: '24px', fontWeight: '800',
              color: metric.color, marginBottom: '4px'
            }}>
              {metric.value}
            </div>
            <div style={{ fontSize: '12px', color: '#777777' }}>
              {metric.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Historical chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
        style={{ marginBottom: '20px' }}>
        <div className="card-title">Historical Viewing Sessions</div>
        <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
          Monthly viewing sessions across the platform — data used to train the LSTM model
        </div>

        {histLoading ? (
          <div className="loading">Loading historical data...</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={historyChartData}
              margin={{ left: 10, right: 20, top: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="sessionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#9b59b6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9b59b6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis
                dataKey="period"
                tick={{ fill: '#777777', fontSize: 10 }}
                interval={Math.floor(historyChartData.length / 8)} />
              <YAxis tick={{ fill: '#777777', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="sessions"
                stroke="#9b59b6"
                strokeWidth={2}
                fill="url(#sessionGradient)"
                name="Sessions" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Forecast controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
        style={{ marginBottom: '20px' }}>
        <div className="card-title">Generate Forecast</div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '20px', alignItems: 'end'
        }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>
              Forecast Horizon:
              <strong style={{ color: '#9b59b6', marginLeft: '6px' }}>
                {months} months ahead
              </strong>
            </label>
            <input
              type="range" min="1" max="12" step="1"
              value={months}
              onChange={e => setMonths(parseInt(e.target.value))}
              style={{ accentColor: '#9b59b6' }} />
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: '11px', color: '#555555'
            }}>
              <span>1 month</span>
              <span>12 months</span>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={handleForecast}
            disabled={loading}
            style={{
              backgroundColor: '#9b59b6',
              width: 'auto', padding: '12px 28px',
              whiteSpace: 'nowrap'
            }}>
            {loading ? 'Forecasting...' : `Forecast ${months} Months`}
          </button>
        </div>

        {error && <div className="error" style={{ marginTop: '10px' }}>{error}</div>}
      </motion.div>

      {/* Combined forecast chart */}
      {combined.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
          style={{ marginBottom: '20px' }}>
          <div className="card-title">Historical vs Forecasted Sessions</div>
          <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
            Purple line shows actual data. Red dashed line shows LSTM model predictions.
            Shaded area represents the forecast window.
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={combined}
              margin={{ left: 10, right: 20, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis
                dataKey="period"
                tick={{ fill: '#777777', fontSize: 10 }}
                interval={1} />
              <YAxis tick={{ fill: '#777777', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ color: '#aaaaaa', fontSize: '12px' }} />
              <ReferenceLine
                x={combined.find(d => d.forecast !== null)?.period}
                stroke="#3a3a3a"
                strokeDasharray="4 4"
                label={{ value: 'Forecast Start', fill: '#555555', fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#9b59b6"
                strokeWidth={2}
                dot={{ fill: '#9b59b6', r: 3 }}
                connectNulls={false}
                name="Actual Sessions" />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#e50914"
                strokeWidth={2}
                strokeDasharray="6 3"
                dot={{ fill: '#e50914', r: 4 }}
                connectNulls={false}
                name="Forecasted Sessions" />
            </LineChart>
          </ResponsiveContainer>

          {/* Forecast table */}
          <div style={{ marginTop: '20px' }}>
            <div style={{
              fontSize: '12px', color: '#777777',
              textTransform: 'uppercase', letterSpacing: '1px',
              marginBottom: '10px'
            }}>
              Forecast Breakdown
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(forecast.length, 6)}, 1fr)`,
              gap: '8px'
            }}>
              {forecast.map((f, i) => (
                <motion.div
                  key={f.period}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{
                    backgroundColor: '#2a2a2a',
                    borderRadius: '8px', padding: '12px',
                    textAlign: 'center',
                    border: '1px solid #3a3a3a'
                  }}>
                  <div style={{
                    fontSize: '16px', fontWeight: '700',
                    color: '#e50914', marginBottom: '4px'
                  }}>
                    {f.predicted_sessions?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '11px', color: '#777777' }}>
                    {f.period}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Business use cases */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card">
        <div className="card-title">Business Applications of Forecasting</div>
        <div style={{ color: '#777777', fontSize: '12px', marginBottom: '20px' }}>
          How different teams inside a streaming company use viewership forecasts
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px'
        }}>
          {businessUseCases.map(useCase => (
            <div key={useCase.title} style={{
              backgroundColor: '#2a2a2a',
              borderRadius: '12px', padding: '18px',
              border: `1px solid ${useCase.color}30`,
              borderLeft: `4px solid ${useCase.color}`
            }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                gap: '10px', marginBottom: '10px'
              }}>
                <span style={{ fontSize: '20px' }}>{useCase.icon}</span>
                <span style={{
                  fontSize: '14px', fontWeight: '700',
                  color: useCase.color
                }}>
                  {useCase.title}
                </span>
              </div>
              <div style={{
                fontSize: '13px', color: '#888888',
                lineHeight: '1.7'
              }}>
                {useCase.desc}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}

export default Forecasting;