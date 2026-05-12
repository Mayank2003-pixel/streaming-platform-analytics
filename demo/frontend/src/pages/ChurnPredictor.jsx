import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  RadialBarChart, RadialBar, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Cell
} from 'recharts';

const featureImportance = [
  { feature: 'Tenure Days',    importance: 42 },
  { feature: 'Monthly Spend',  importance: 31 },
  { feature: 'Is Premium',     importance: 16 },
  { feature: 'Household Size', importance: 11 },
];

const presets = [
  { label: 'Loyal User',   tenure_days: 730,  monthly_spend: 22, household_size: 3, is_premium: 1 },
  { label: 'New User',     tenure_days: 30,   monthly_spend: 8,  household_size: 1, is_premium: 0 },
  { label: 'At Risk User', tenure_days: 90,   monthly_spend: 5,  household_size: 1, is_premium: 0 },
  { label: 'Power User',   tenure_days: 1095, monthly_spend: 45, household_size: 4, is_premium: 1 },
];

const campaignActions = {
  'High Risk':   [
    'Send immediate 30% discount offer',
    'Trigger personalized win-back email',
    'Assign to dedicated retention team',
    'Offer free premium upgrade for 1 month'
  ],
  'Medium Risk': [
    'Send re-engagement push notification',
    'Recommend trending content in preferred genre',
    'Offer loyalty bonus points',
    'Schedule check-in email in 7 days'
  ],
  'Low Risk':    [
    'Continue regular content recommendations',
    'Invite to premium plan upgrade',
    'Enroll in loyalty rewards program',
    'Send new release notifications'
  ]
};

function GaugeMeter({ value, riskLevel }) {
  const color = riskLevel === 'High Risk'   ? '#e50914'
              : riskLevel === 'Medium Risk' ? '#f5a623'
              : '#27ae60';
  const data  = [{ value, fill: color }];

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <RadialBarChart
        width={240} height={140}
        cx={120} cy={130}
        innerRadius={80} outerRadius={120}
        startAngle={180} endAngle={0}
        data={[{ value: 100, fill: '#2a2a2a' }, ...data]}>
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar dataKey="value" cornerRadius={6} />
      </RadialBarChart>
      <div style={{
        position: 'absolute', bottom: '10px',
        left: '50%', transform: 'translateX(-50%)',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '32px', fontWeight: '900', color }}>{value}%</div>
        <div style={{
          fontSize: '12px', fontWeight: '700',
          color, textTransform: 'uppercase', letterSpacing: '1px'
        }}>
          {riskLevel}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      backgroundColor: '#2a2a2a', borderRadius: '10px',
      padding: '16px', borderTop: `3px solid ${color}`
    }}>
      <div style={{ fontSize: '22px', fontWeight: '800', color, marginBottom: '2px' }}>
        {value}
      </div>
      <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '600', marginBottom: '2px' }}>
        {label}
      </div>
      {sub && <div style={{ fontSize: '11px', color: '#555555' }}>{sub}</div>}
    </div>
  );
}

function ChurnPredictor() {
  const [form, setForm] = useState({
    tenure_days: 365, monthly_spend: 15,
    household_size: 2, is_premium: 0
  });
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState('predictor');

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/churn/overview')
      .then(res => setOverview(res.data))
      .catch(() => {});
  }, []);

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: parseFloat(e.target.value) });

  const handlePreset = preset => {
    setForm({
      tenure_days:    preset.tenure_days,
      monthly_spend:  preset.monthly_spend,
      household_size: preset.household_size,
      is_premium:     preset.is_premium
    });
    setResult(null);
  };

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/churn/predict', form);
      setResult(res.data);
    } catch {
      setError('Failed to connect to backend. Make sure Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  const tabStyle = (tab) => ({
    padding: '10px 20px', borderRadius: '8px',
    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
    border: 'none', transition: 'all 0.2s',
    backgroundColor: activeTab === tab ? '#e50914'    : '#2a2a2a',
    color:           activeTab === tab ? '#ffffff'    : '#aaaaaa',
  });

  return (
    <div className="page-container">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: '#e5091420', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>
            🎯
          </div>
          <div className="page-title" style={{ marginBottom: 0 }}>Churn Prediction</div>
        </div>
        <div className="page-subtitle">
          Random Forest model predicts subscription cancellation risk —
          runs automatically on all users nightly to trigger retention campaigns
        </div>
      </motion.div>

      {/* Production KPI strip */}
      {overview && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '12px', marginBottom: '24px'
          }}>
          <StatCard
            label="Total Users"
            value={overview.total_users?.toLocaleString()}
            sub="Platform wide"
            color="#3498db" />
          <StatCard
            label="Active Users"
            value={overview.active_users?.toLocaleString()}
            sub={`${(100 - overview.churn_rate).toFixed(1)}% retention`}
            color="#27ae60" />
          <StatCard
            label="Churned Users"
            value={overview.churned_users?.toLocaleString()}
            sub="Cancelled subscriptions"
            color="#e50914" />
          <StatCard
            label="Churn Rate"
            value={`${overview.churn_rate}%`}
            sub="Platform average"
            color="#f5a623" />
          <StatCard
            label="Revenue at Risk"
            value={`$${overview.revenue_at_risk?.toLocaleString()}`}
            sub="Monthly from churned users"
            color="#9b59b6" />
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button style={tabStyle('predictor')} onClick={() => setActiveTab('predictor')}>
          Individual Predictor
        </button>
        <button style={tabStyle('analytics')} onClick={() => setActiveTab('analytics')}>
          Platform Analytics
        </button>
      </motion.div>

      {/* Individual Predictor Tab */}
      {activeTab === 'predictor' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}>

          {/* Presets */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{
              fontSize: '12px', color: '#777777',
              marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px'
            }}>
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
                    color: '#cccccc', cursor: 'pointer', fontSize: '13px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = '#e50914'; e.target.style.color = '#ffffff'; }}
                  onMouseLeave={e => { e.target.style.borderColor = '#3a3a3a'; e.target.style.color = '#cccccc'; }}>
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {/* Input form */}
            <div className="card">
              <div className="card-title">User Profile Inputs</div>

              <div className="input-group">
                <label>Tenure Days: <strong style={{ color: '#e50914' }}>{form.tenure_days} days</strong></label>
                <input type="range" name="tenure_days" min="1" max="1500" step="1"
                  value={form.tenure_days} onChange={handleChange} style={{ accentColor: '#e50914' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#555555' }}>
                  <span>1 day</span><span>1500 days</span>
                </div>
              </div>

              <div className="input-group">
                <label>Monthly Spend: <strong style={{ color: '#e50914' }}>${form.monthly_spend}</strong></label>
                <input type="range" name="monthly_spend" min="1" max="100" step="0.5"
                  value={form.monthly_spend} onChange={handleChange} style={{ accentColor: '#e50914' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#555555' }}>
                  <span>$1</span><span>$100</span>
                </div>
              </div>

              <div className="input-group">
                <label>Household Size: <strong style={{ color: '#e50914' }}>{form.household_size}</strong></label>
                <input type="range" name="household_size" min="1" max="8" step="1"
                  value={form.household_size} onChange={handleChange} style={{ accentColor: '#e50914' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#555555' }}>
                  <span>1 person</span><span>8 people</span>
                </div>
              </div>

              <div className="input-group">
                <label>Subscription Type</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {[
                    { label: 'Basic / Standard', value: 0 },
                    { label: 'Premium / Premium+', value: 1 }
                  ].map(opt => (
                    <button key={opt.value}
                      onClick={() => setForm({ ...form, is_premium: opt.value })}
                      style={{
                        flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer',
                        border:           `2px solid ${form.is_premium === opt.value ? '#e50914' : '#3a3a3a'}`,
                        backgroundColor:  form.is_premium === opt.value ? '#e5091420' : '#2a2a2a',
                        color:            form.is_premium === opt.value ? '#e50914'   : '#aaaaaa',
                        fontSize: '13px', fontWeight: '600', transition: 'all 0.2s'
                      }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{
                backgroundColor: '#2a2a2a', borderRadius: '8px',
                padding: '12px 16px', marginBottom: '16px',
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: '8px', fontSize: '12px'
              }}>
                <div><span style={{ color: '#777777' }}>Tenure: </span><span style={{ color: '#ffffff' }}>{form.tenure_days} days ({Math.floor(form.tenure_days / 30)} months)</span></div>
                <div><span style={{ color: '#777777' }}>Spend: </span><span style={{ color: '#ffffff' }}>${form.monthly_spend}/mo</span></div>
                <div><span style={{ color: '#777777' }}>Household: </span><span style={{ color: '#ffffff' }}>{form.household_size} people</span></div>
                <div><span style={{ color: '#777777' }}>Plan: </span><span style={{ color: '#ffffff' }}>{form.is_premium ? 'Premium' : 'Basic'}</span></div>
              </div>

              <button className="btn-primary" onClick={handlePredict} disabled={loading}>
                {loading ? 'Analyzing...' : 'Predict Churn Risk'}
              </button>
              {error && <div className="error" style={{ marginTop: '10px' }}>{error}</div>}
            </div>

            {/* Result panel */}
            <div>
              <AnimatePresence mode="wait">
                {!result && !loading && (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
                    <div style={{ color: '#555555', fontSize: '14px' }}>
                      Adjust the sliders and click Predict to see churn risk analysis
                    </div>
                  </motion.div>
                )}

                {loading && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      style={{
                        width: '40px', height: '40px',
                        border: '3px solid #2a2a2a', borderTop: '3px solid #e50914',
                        borderRadius: '50%', margin: '0 auto 16px'
                      }} />
                    <div style={{ color: '#aaaaaa', fontSize: '14px' }}>Running prediction model...</div>
                  </motion.div>
                )}

                {result && !loading && (
                  <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>

                    <div className="card" style={{ marginBottom: '16px' }}>
                      <div className="card-title">Churn Risk Meter</div>
                      <GaugeMeter value={result.churn_probability} riskLevel={result.risk_level} />

                      <div style={{ marginTop: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                          <span style={{ color: '#aaaaaa' }}>Churn Probability</span>
                          <span style={{ color: '#e50914', fontWeight: '700' }}>{result.churn_probability}%</span>
                        </div>
                        <div style={{ backgroundColor: '#2a2a2a', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${result.churn_probability}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            style={{ height: '100%', backgroundColor: '#e50914', borderRadius: '4px' }} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', marginBottom: '6px', fontSize: '13px' }}>
                          <span style={{ color: '#aaaaaa' }}>Retention Probability</span>
                          <span style={{ color: '#27ae60', fontWeight: '700' }}>{result.active_probability}%</span>
                        </div>
                        <div style={{ backgroundColor: '#2a2a2a', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${result.active_probability}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                            style={{ height: '100%', backgroundColor: '#27ae60', borderRadius: '4px' }} />
                        </div>
                      </div>
                    </div>

                    {/* Automated campaign actions */}
                    <div className="card" style={{
                      borderLeft: `4px solid ${result.risk_level === 'High Risk' ? '#e50914' : result.risk_level === 'Medium Risk' ? '#f5a623' : '#27ae60'}`
                    }}>
                      <div className="card-title">Automated Campaign Actions</div>
                      <div style={{ fontSize: '12px', color: '#777777', marginBottom: '12px' }}>
                        These actions are auto-triggered by the platform when this risk level is detected
                      </div>
                      {campaignActions[result.risk_level]?.map((action, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 0',
                          borderBottom: i < campaignActions[result.risk_level].length - 1 ? '1px solid #2a2a2a' : 'none'
                        }}>
                          <div style={{
                            width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0,
                            backgroundColor: result.risk_level === 'High Risk' ? '#e50914' : result.risk_level === 'Medium Risk' ? '#f5a623' : '#27ae60'
                          }} />
                          <span style={{ fontSize: '13px', color: '#cccccc' }}>{action}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Feature importance */}
          <div className="card" style={{ marginTop: '20px' }}>
            <div className="card-title">Model Feature Importance</div>
            <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
              Contribution of each feature to the Random Forest churn prediction model
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={featureImportance} layout="vertical"
                margin={{ left: 20, right: 40, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={false} />
                <XAxis type="number" domain={[0, 50]} tick={{ fill: '#777777', fontSize: 11 }} />
                <YAxis type="category" dataKey="feature" tick={{ fill: '#aaaaaa', fontSize: 12 }} width={110} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                  formatter={val => [`${val}%`, 'Importance']} />
                <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
                  {featureImportance.map((entry, i) => (
                    <Cell key={i} fill={i === 0 ? '#e50914' : `rgba(229,9,20,${0.8 - i * 0.15})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Platform Analytics Tab */}
      {activeTab === 'analytics' && overview && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid-2">

            {/* Churn by plan */}
            <div className="card">
              <div className="card-title">Churn Rate by Subscription Plan</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Which plan has the highest cancellation rate
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={overview.churn_by_plan}
                  margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="subscription_plan" tick={{ fill: '#aaaaaa', fontSize: 11 }} />
                  <YAxis tickFormatter={v => `${v}%`} tick={{ fill: '#777777', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [`${val}%`, 'Churn Rate']} />
                  <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]}>
                    {overview.churn_by_plan?.map((entry, i) => (
                      <Cell key={i} fill={`rgba(229,9,20,${0.5 + i * 0.15})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Churn by age group */}
            <div className="card">
              <div className="card-title">Churn Rate by Age Group</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Which age demographics are most likely to cancel
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={overview.churn_by_age}
                  margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="age_group" tick={{ fill: '#aaaaaa', fontSize: 11 }} />
                  <YAxis tickFormatter={v => `${v}%`} tick={{ fill: '#777777', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [`${val}%`, 'Churn Rate']} />
                  <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]}>
                    {overview.churn_by_age?.map((entry, i) => (
                      <Cell key={i} fill={`rgba(245,166,35,${0.4 + i * 0.12})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Churn by tenure */}
            <div className="card">
              <div className="card-title">Churn Rate by Tenure Bucket</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                New users churn more — shows importance of early engagement
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={overview.churn_by_tenure}
                  margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="tenure_bucket" tick={{ fill: '#aaaaaa', fontSize: 10 }} />
                  <YAxis tickFormatter={v => `${v}%`} tick={{ fill: '#777777', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [`${val}%`, 'Churn Rate']} />
                  <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]}>
                    {overview.churn_by_tenure?.map((entry, i) => (
                      <Cell key={i} fill={`rgba(155,89,182,${0.4 + i * 0.15})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Revenue breakdown */}
            <div className="card">
              <div className="card-title">Revenue Overview</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Platform revenue health and churn financial impact
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Total Monthly Revenue', value: `$${(overview.total_users * overview.avg_spend)?.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#27ae60' },
                  { label: 'Revenue from Active Users', value: `$${(overview.active_users * overview.avg_spend)?.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#3498db' },
                  { label: 'Revenue at Risk (Churned)', value: `$${overview.revenue_at_risk?.toLocaleString()}`, color: '#e50914' },
                  { label: 'Avg Spend per User', value: `$${overview.avg_spend}/mo`, color: '#f5a623' },
                ].map(item => (
                  <div key={item.label} style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', padding: '12px 16px',
                    backgroundColor: '#2a2a2a', borderRadius: '8px',
                    borderLeft: `4px solid ${item.color}`
                  }}>
                    <span style={{ fontSize: '13px', color: '#aaaaaa' }}>{item.label}</span>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: item.color }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default ChurnPredictor;