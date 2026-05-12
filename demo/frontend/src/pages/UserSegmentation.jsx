import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Cell
} from 'recharts';

const segmentConfig = {
  'Casual Viewers': {
    color: '#3498db', icon: '📺',
    description: 'Users who watch occasionally with low session frequency and moderate completion rates.',
    recommendations: [
      'Send weekly content digests',
      'Highlight trending content',
      'Offer weekend viewing reminders'
    ]
  },
  'Binge Watchers': {
    color: '#e50914', icon: '🔥',
    description: 'High engagement users with long sessions and high completion rates. Most valuable segment.',
    recommendations: [
      'Recommend full series collections',
      'Offer offline download features',
      'Target for premium upsell'
    ]
  },
  'Loyal Engaged': {
    color: '#27ae60', icon: '⭐',
    description: 'Long tenure users with consistent viewing habits and strong platform loyalty.',
    recommendations: [
      'Offer loyalty rewards program',
      'Early access to new releases',
      'Personalized anniversary offers'
    ]
  },
  'At Risk': {
    color: '#f5a623', icon: '⚠️',
    description: 'Users showing declining engagement patterns. High churn probability without intervention.',
    recommendations: [
      'Immediate re-engagement campaign',
      'Offer discounted plan renewal',
      'Send personalized content picks'
    ]
  }
};

const presets = [
  { label: 'Heavy Binger', avg_completion: 92, total_sessions: 180, binge_sessions: 45, avg_retention: 0.88, monthly_spend: 35, tenure_days: 600 },
  { label: 'Casual User',  avg_completion: 45, total_sessions: 25,  binge_sessions: 2,  avg_retention: 0.41, monthly_spend: 9,  tenure_days: 120 },
  { label: 'Loyal Member', avg_completion: 72, total_sessions: 95,  binge_sessions: 12, avg_retention: 0.69, monthly_spend: 18, tenure_days: 1200 },
  { label: 'Churning User',avg_completion: 28, total_sessions: 8,   binge_sessions: 1,  avg_retention: 0.22, monthly_spend: 6,  tenure_days: 60 },
];

function RadarCard({ form, segmentColor }) {
  const radarData = [
    { subject: 'Completion', value: form.avg_completion },
    { subject: 'Sessions',   value: Math.min(form.total_sessions / 2, 100) },
    { subject: 'Binge Rate', value: Math.min(form.binge_sessions * 2, 100) },
    { subject: 'Retention',  value: form.avg_retention * 100 },
    { subject: 'Spend',      value: Math.min(form.monthly_spend * 2, 100) },
    { subject: 'Tenure',     value: Math.min(form.tenure_days / 15, 100) },
  ];

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={radarData}>
        <PolarGrid stroke="#2a2a2a" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#aaaaaa', fontSize: 12 }} />
        <Radar
          dataKey="value"
          stroke={segmentColor || '#27ae60'}
          fill={segmentColor || '#27ae60'}
          fillOpacity={0.2}
          strokeWidth={2} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
          formatter={val => [`${Math.round(val)}`, 'Score']} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

function UserSegmentation() {
  const [form, setForm] = useState({
    avg_completion: 65, total_sessions: 80,
    binge_sessions: 15, avg_retention: 0.65,
    monthly_spend: 18,  tenure_days: 400
  });
  const [result,      setResult]      = useState(null);
  const [overview,    setOverview]    = useState(null);
  const [production,  setProduction]  = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [activeTab,   setActiveTab]   = useState('predictor');
  const [error,       setError]       = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/segmentation/overview')
      .then(res => setOverview(res.data))
      .catch(() => {});

    axios.get('http://127.0.0.1:5000/api/segmentation/production')
      .then(res => setProduction(res.data))
      .catch(() => {});
  }, []);

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: parseFloat(e.target.value) });

  const handlePreset = preset => {
    setForm({
      avg_completion: preset.avg_completion,
      total_sessions: preset.total_sessions,
      binge_sessions: preset.binge_sessions,
      avg_retention:  preset.avg_retention,
      monthly_spend:  preset.monthly_spend,
      tenure_days:    preset.tenure_days
    });
    setResult(null);
  };

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/segmentation/predict', form);
      setResult(res.data);
    } catch {
      setError('Failed to connect to backend. Make sure Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  const config   = result ? segmentConfig[result.segment_name] : null;

  const tabStyle = tab => ({
    padding: '10px 20px', borderRadius: '8px',
    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
    border: 'none', transition: 'all 0.2s',
    backgroundColor: activeTab === tab ? '#27ae60' : '#2a2a2a',
    color:           activeTab === tab ? '#ffffff'  : '#aaaaaa',
  });

  const sliders = [
    { name: 'avg_completion', label: 'Avg Completion %',    min: 0,   max: 100,  step: 1,    display: `${form.avg_completion}%` },
    { name: 'total_sessions', label: 'Total Sessions',      min: 1,   max: 300,  step: 1,    display: form.total_sessions },
    { name: 'binge_sessions', label: 'Binge Sessions',      min: 0,   max: 100,  step: 1,    display: form.binge_sessions },
    { name: 'avg_retention',  label: 'Avg Retention Score', min: 0,   max: 1,    step: 0.01, display: form.avg_retention },
    { name: 'monthly_spend',  label: 'Monthly Spend',       min: 1,   max: 100,  step: 0.5,  display: `$${form.monthly_spend}` },
    { name: 'tenure_days',    label: 'Tenure Days',         min: 1,   max: 1500, step: 1,    display: `${form.tenure_days} days` },
  ];

  return (
    <div className="page-container">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: '#27ae6020', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>
            👥
          </div>
          <div className="page-title" style={{ marginBottom: 0 }}>User Segmentation</div>
        </div>
        <div className="page-subtitle">
          KMeans clustering automatically groups all users into behavioral segments —
          product and marketing teams use segments to personalize campaigns at scale
        </div>
      </motion.div>

      {/* Segment overview cards */}
      {overview && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px', marginBottom: '24px'
          }}>
          {overview.map(seg => {
            const conf = segmentConfig[seg.segment_label] || {};
            return (
              <div key={seg.segment_label} style={{
                backgroundColor: '#1f1f1f', borderRadius: '12px',
                padding: '16px', border: `1px solid ${conf.color}40`,
                borderTop: `3px solid ${conf.color}`
              }}>
                <div style={{ fontSize: '20px', marginBottom: '6px' }}>{conf.icon}</div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff', marginBottom: '4px' }}>
                  {seg.segment_label}
                </div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: conf.color }}>
                  {seg.total_users?.toLocaleString()}
                </div>
                <div style={{ fontSize: '11px', color: '#777777' }}>users</div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button style={tabStyle('predictor')} onClick={() => setActiveTab('predictor')}>
          Individual Classifier
        </button>
        <button style={tabStyle('production')} onClick={() => setActiveTab('production')}>
          Segment Intelligence
        </button>
      </motion.div>

      {/* Predictor Tab */}
      {activeTab === 'predictor' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

          {/* Presets */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '12px', color: '#777777', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Quick Presets
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {presets.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => handlePreset(preset)}
                  style={{
                    backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a',
                    borderRadius: '8px', padding: '8px 16px',
                    color: '#cccccc', cursor: 'pointer', fontSize: '13px', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = '#27ae60'; e.target.style.color = '#ffffff'; }}
                  onMouseLeave={e => { e.target.style.borderColor = '#3a3a3a'; e.target.style.color = '#cccccc'; }}>
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {/* Sliders */}
            <div className="card">
              <div className="card-title">User Behavior Inputs</div>
              {sliders.map(slider => (
                <div key={slider.name} className="input-group">
                  <label>
                    {slider.label}:
                    <strong style={{ color: '#27ae60', marginLeft: '6px' }}>{slider.display}</strong>
                  </label>
                  <input
                    type="range" name={slider.name}
                    min={slider.min} max={slider.max} step={slider.step}
                    value={form[slider.name]} onChange={handleChange}
                    style={{ accentColor: '#27ae60' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#555555' }}>
                    <span>{slider.min}</span><span>{slider.max}</span>
                  </div>
                </div>
              ))}

              <button
                className="btn-primary"
                onClick={handlePredict}
                disabled={loading}
                style={{ backgroundColor: '#27ae60' }}>
                {loading ? 'Classifying...' : 'Predict User Segment'}
              </button>
              {error && <div className="error" style={{ marginTop: '10px' }}>{error}</div>}
            </div>

            {/* Results */}
            <div>
              <div className="card" style={{ marginBottom: '16px' }}>
                <div className="card-title">User Behavior Profile</div>
                <div style={{ fontSize: '12px', color: '#777777', marginBottom: '8px' }}>
                  Radar chart updates in real time as you adjust sliders
                </div>
                <RadarCard form={form} segmentColor={config ? config.color : '#27ae60'} />
              </div>

              <AnimatePresence mode="wait">
                {!result && !loading && (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>👥</div>
                    <div style={{ color: '#555555', fontSize: '14px' }}>
                      Adjust behavior sliders and click Predict to classify user segment
                    </div>
                  </motion.div>
                )}

                {loading && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      style={{
                        width: '40px', height: '40px',
                        border: '3px solid #2a2a2a', borderTop: '3px solid #27ae60',
                        borderRadius: '50%', margin: '0 auto 16px'
                      }} />
                    <div style={{ color: '#aaaaaa', fontSize: '14px' }}>Running KMeans classification...</div>
                  </motion.div>
                )}

                {result && !loading && config && (
                  <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                    <div className="card" style={{ borderTop: `3px solid ${config.color}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                        <div style={{
                          width: '52px', height: '52px', borderRadius: '12px',
                          backgroundColor: `${config.color}20`, border: `2px solid ${config.color}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px'
                        }}>
                          {config.icon}
                        </div>
                        <div>
                          <div style={{ fontSize: '20px', fontWeight: '800', color: config.color }}>
                            {result.segment_name}
                          </div>
                          <div style={{ fontSize: '12px', color: '#777777' }}>Segment ID: {result.segment_id}</div>
                        </div>
                      </div>

                      <div style={{ fontSize: '13px', color: '#aaaaaa', lineHeight: '1.7', marginBottom: '16px' }}>
                        {config.description}
                      </div>

                      {result.summary && (
                        <div style={{
                          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: '8px', marginBottom: '16px'
                        }}>
                          {[
                            { label: 'Avg Completion', value: `${result.summary.avg_completion?.toFixed(1)}%` },
                            { label: 'Avg Sessions',   value: result.summary.avg_sessions?.toFixed(0) },
                            { label: 'Avg Spend',      value: `$${result.summary.avg_spend?.toFixed(2)}` },
                          ].map(stat => (
                            <div key={stat.label} style={{
                              backgroundColor: '#2a2a2a', borderRadius: '8px',
                              padding: '10px', textAlign: 'center'
                            }}>
                              <div style={{ fontSize: '16px', fontWeight: '700', color: config.color }}>{stat.value}</div>
                              <div style={{ fontSize: '10px', color: '#777777' }}>{stat.label}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div style={{ fontSize: '12px', color: '#777777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                        Recommended Actions
                      </div>
                      {config.recommendations.map((rec, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 0',
                          borderBottom: i < config.recommendations.length - 1 ? '1px solid #2a2a2a' : 'none'
                        }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: config.color, flexShrink: 0 }} />
                          <span style={{ fontSize: '13px', color: '#cccccc' }}>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}

      {/* Segment Intelligence Tab */}
      {activeTab === 'production' && production && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid-2">

            {/* Revenue per segment */}
            <div className="card">
              <div className="card-title">Revenue by Segment</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Monthly revenue contribution from each user segment
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={production} margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="segment_name" tick={{ fill: '#aaaaaa', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#777777', fontSize: 11 }} tickFormatter={v => `$${v?.toLocaleString()}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [`$${val?.toLocaleString()}`, 'Total Revenue']} />
                  <Bar dataKey="total_revenue" radius={[6, 6, 0, 0]}>
                    {production.map(entry => (
                      <Cell key={entry.segment_name} fill={segmentConfig[entry.segment_name]?.color || '#e50914'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Churn rate per segment */}
            <div className="card">
              <div className="card-title">Churn Rate by Segment</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Which segments are most at risk of cancelling their subscription
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={production} margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="segment_name" tick={{ fill: '#aaaaaa', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#777777', fontSize: 11 }} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [`${(val * 100).toFixed(1)}%`, 'Churn Rate']} />
                  <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]}>
                    {production.map(entry => (
                      <Cell key={entry.segment_name} fill={segmentConfig[entry.segment_name]?.color || '#e50914'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Full segment table */}
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-title">Full Segment Performance Table</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Complete metrics for each segment — used by product, marketing and finance teams
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #2a2a2a' }}>
                      {['Segment', 'Users', 'Avg Completion', 'Avg Sessions', 'Avg Spend', 'Avg Tenure', 'Churn Rate', 'Revenue at Risk'].map(col => (
                        <th key={col} style={{
                          padding: '10px 12px', textAlign: 'left',
                          color: '#777777', fontWeight: '600',
                          fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px'
                        }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {production.map((seg, i) => {
                      const conf = segmentConfig[seg.segment_name] || {};
                      return (
                        <tr key={i} style={{
                          borderBottom: '1px solid #2a2a2a',
                          backgroundColor: i % 2 === 0 ? 'transparent' : '#1a1a1a'
                        }}>
                          <td style={{ padding: '12px', color: conf.color, fontWeight: '700' }}>
                            {conf.icon} {seg.segment_name}
                          </td>
                          <td style={{ padding: '12px', color: '#ffffff' }}>{seg.total_users?.toLocaleString()}</td>
                          <td style={{ padding: '12px', color: '#ffffff' }}>{seg.avg_completion?.toFixed(1)}%</td>
                          <td style={{ padding: '12px', color: '#ffffff' }}>{seg.avg_sessions?.toFixed(0)}</td>
                          <td style={{ padding: '12px', color: '#ffffff' }}>${seg.avg_spend?.toFixed(2)}</td>
                          <td style={{ padding: '12px', color: '#ffffff' }}>{seg.avg_tenure?.toFixed(0)} days</td>
                          <td style={{ padding: '12px', color: seg.churn_rate > 0.3 ? '#e50914' : '#27ae60', fontWeight: '700' }}>
                            {(seg.churn_rate * 100)?.toFixed(1)}%
                          </td>
                          <td style={{ padding: '12px', color: '#f5a623', fontWeight: '700' }}>
                            ${seg.revenue_at_risk?.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Segment comparison chart */}
      {overview && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
          style={{ marginTop: '20px' }}>
          <div className="card-title">Segment Comparison — Avg Completion %</div>
          <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
            Average content completion rate across all user segments in the dataset
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={overview} margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
              <XAxis dataKey="segment_label" tick={{ fill: '#aaaaaa', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#777777', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                formatter={val => [`${val?.toFixed(1)}%`, 'Avg Completion']} />
              <Bar dataKey="avg_completion" radius={[6, 6, 0, 0]}>
                {overview.map(entry => (
                  <Cell key={entry.segment_label} fill={segmentConfig[entry.segment_label]?.color || '#e50914'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}

export default UserSegmentation;