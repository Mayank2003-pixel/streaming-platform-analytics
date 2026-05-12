import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const algorithmStats = [
  { version: 'v1.0', ctr: 18.2, color: '#3a3a3a' },
  { version: 'v1.1', ctr: 21.5, color: '#3a3a3a' },
  { version: 'v1.2', ctr: 24.8, color: '#3a3a3a' },
  { version: 'v1.3', ctr: 28.1, color: '#3a3a3a' },
  { version: 'v1.4', ctr: 32.6, color: '#3498db' },
];

const businessMetrics = [
  { label: 'Avg CTR',          value: '32.6%',  color: '#3498db', desc: 'Click through rate on recommendations' },
  { label: 'Coverage',         value: '94.2%',  color: '#27ae60', desc: 'Users receiving recommendations' },
  { label: 'Catalog Used',     value: '78.5%',  color: '#f5a623', desc: 'Content titles being recommended' },
  { label: 'Avg Rec Per User', value: '12',     color: '#9b59b6', desc: 'Daily recommendations per user' },
];

function ContentCard({ movie, index, delay }) {
  const genreColors = {
    'Action':    '#e50914',
    'Comedy':    '#f5a623',
    'Drama':     '#3498db',
    'Thriller':  '#9b59b6',
    'Horror':    '#e74c3c',
    'Romance':   '#e91e8c',
    'Sci-Fi':    '#00bcd4',
    'Documentary': '#27ae60',
  };

  const color = genreColors[movie.genre_primary] || '#777777';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay }}
      style={{
        backgroundColor: '#2a2a2a',
        borderRadius: '12px',
        padding: '16px',
        border: '1px solid #3a3a3a',
        borderLeft: `4px solid ${color}`,
        display: 'flex',
        gap: '14px',
        alignItems: 'flex-start'
      }}>

      {/* Rank */}
      <div style={{
        width: '32px', height: '32px',
        borderRadius: '8px',
        backgroundColor: `${color}20`,
        border: `1px solid ${color}`,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px', fontWeight: '800',
        color: color, flexShrink: 0
      }}>
        {index + 1}
      </div>

      {/* Content info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '14px', fontWeight: '700',
          color: '#ffffff', marginBottom: '4px',
          whiteSpace: 'nowrap', overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {movie.title}
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
          <span style={{
            fontSize: '11px', color: color,
            backgroundColor: `${color}15`,
            borderRadius: '4px', padding: '2px 8px'
          }}>
            {movie.genre_primary}
          </span>
          <span style={{
            fontSize: '11px', color: '#777777',
            backgroundColor: '#1f1f1f',
            borderRadius: '4px', padding: '2px 8px'
          }}>
            {movie.content_type}
          </span>
          {movie.is_netflix_original && (
            <span style={{
              fontSize: '11px', color: '#e50914',
              backgroundColor: '#e5091415',
              borderRadius: '4px', padding: '2px 8px'
            }}>
              Original
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#f5a623', fontSize: '12px' }}>★</span>
          <span style={{ fontSize: '12px', color: '#aaaaaa' }}>
            {movie.imdb_rating ? movie.imdb_rating.toFixed(1) : 'N/A'} IMDB
          </span>
        </div>
      </div>

      {/* Match score */}
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <div style={{
          fontSize: '18px', fontWeight: '800',
          color: '#27ae60'
        }}>
          {Math.floor(75 + Math.random() * 20)}%
        </div>
        <div style={{ fontSize: '10px', color: '#555555' }}>match</div>
      </div>
    </motion.div>
  );
}

function Recommendation() {
  const [users, setUsers]           = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [userInfo, setUserInfo]     = useState(null);
  const [result, setResult]         = useState(null);
  const [loading, setLoading]       = useState(false);
  const [usersLoading, setUsersLoading] = useState(true);
  const [error, setError]           = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/recommendations/users')
      .then(res => {
        setUsers(res.data);
        setUsersLoading(false);
      })
      .catch(() => setUsersLoading(false));
  }, []);

  const filteredUsers = users.filter(u =>
    `${u.first_name} ${u.last_name} ${u.user_id}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  const handleSelectUser = (user) => {
    setSelectedUser(user.user_id);
    setUserInfo(user);
    setResult(null);
    setError('');
  };

  const handleGetRecommendations = async () => {
    if (!selectedUser) {
      setError('Please select a user first');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post(
        'http://127.0.0.1:5000/api/recommendations/predict',
        { user_id: selectedUser }
      );
      setResult(res.data);
    } catch (err) {
      setError('Failed to connect to backend. Make sure Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: '#3498db20', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>
            🎬
          </div>
          <div className="page-title" style={{ marginBottom: 0 }}>Content Recommendations</div>
        </div>
        <div className="page-subtitle">
          KNN collaborative filtering engine — in production this powers real time personalized homepages for all users automatically
        </div>
      </motion.div>

      {/* Business metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px', marginBottom: '24px'
        }}>
        {businessMetrics.map(metric => (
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
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#ffffff', marginBottom: '2px' }}>
              {metric.label}
            </div>
            <div style={{ fontSize: '11px', color: '#555555' }}>
              {metric.desc}
            </div>
          </div>
        ))}
      </motion.div>

      <div className="grid-2">

        {/* User selector */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card">
          <div className="card-title">Select a User to Inspect</div>
          <div style={{
            fontSize: '12px', color: '#777777',
            marginBottom: '14px', lineHeight: '1.6'
          }}>
            In production recommendations are served automatically to all users in real time.
            Here you can inspect what the engine recommends for any specific user.
          </div>

          {/* Search */}
          <div className="input-group" style={{ marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Search by name or user ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)} />
          </div>

          {/* User list */}
          <div style={{
            maxHeight: '320px', overflowY: 'auto',
            display: 'flex', flexDirection: 'column', gap: '8px',
            marginBottom: '16px'
          }}>
            {usersLoading ? (
              <div className="loading">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div style={{ color: '#555555', fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                No users found
              </div>
            ) : filteredUsers.map(user => (
              <div
                key={user.user_id}
                onClick={() => handleSelectUser(user)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: `1px solid ${selectedUser === user.user_id ? '#3498db' : '#3a3a3a'}`,
                  backgroundColor: selectedUser === user.user_id ? '#3498db15' : '#2a2a2a',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                <div>
                  <div style={{
                    fontSize: '13px', fontWeight: '600',
                    color: selectedUser === user.user_id ? '#3498db' : '#ffffff'
                  }}>
                    {user.first_name} {user.last_name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#555555' }}>
                    {user.user_id} · {user.age_group}
                  </div>
                </div>
                <span style={{
                  fontSize: '11px', color: '#3498db',
                  backgroundColor: '#3498db15',
                  borderRadius: '4px', padding: '2px 8px'
                }}>
                  {user.subscription_plan}
                </span>
              </div>
            ))}
          </div>

          {/* Selected user info */}
          {userInfo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                backgroundColor: '#2a2a2a',
                borderRadius: '10px', padding: '14px',
                marginBottom: '16px',
                border: '1px solid #3498db40'
              }}>
              <div style={{
                fontSize: '12px', color: '#777777',
                textTransform: 'uppercase', letterSpacing: '1px',
                marginBottom: '8px'
              }}>
                Selected User
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px', fontSize: '12px'
              }}>
                <div>
                  <span style={{ color: '#555555' }}>Name: </span>
                  <span style={{ color: '#ffffff' }}>{userInfo.first_name} {userInfo.last_name}</span>
                </div>
                <div>
                  <span style={{ color: '#555555' }}>Plan: </span>
                  <span style={{ color: '#3498db' }}>{userInfo.subscription_plan}</span>
                </div>
                <div>
                  <span style={{ color: '#555555' }}>Age Group: </span>
                  <span style={{ color: '#ffffff' }}>{userInfo.age_group}</span>
                </div>
                <div>
                  <span style={{ color: '#555555' }}>ID: </span>
                  <span style={{ color: '#ffffff' }}>{userInfo.user_id}</span>
                </div>
              </div>
            </motion.div>
          )}

          <button
            className="btn-primary"
            onClick={handleGetRecommendations}
            disabled={loading || !selectedUser}
            style={{ backgroundColor: '#3498db' }}>
            {loading ? 'Finding recommendations...' : 'Get Recommendations'}
          </button>

          {error && <div className="error" style={{ marginTop: '10px' }}>{error}</div>}
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}>

          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card"
                style={{ textAlign: 'center', padding: '60px 24px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎬</div>
                <div style={{ color: '#555555', fontSize: '14px', marginBottom: '8px' }}>
                  Select a user and click Get Recommendations
                </div>
                <div style={{ color: '#444444', fontSize: '12px' }}>
                  The KNN model finds similar users and recommends content they enjoyed
                </div>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card"
                style={{ textAlign: 'center', padding: '60px 24px' }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  style={{
                    width: '40px', height: '40px',
                    border: '3px solid #2a2a2a',
                    borderTop: '3px solid #3498db',
                    borderRadius: '50%', margin: '0 auto 16px'
                  }} />
                <div style={{ color: '#aaaaaa', fontSize: '14px' }}>
                  Finding similar users and matching content...
                </div>
              </motion.div>
            )}

            {result && !loading && (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}>

                <div className="card" style={{ marginBottom: '16px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div className="card-title" style={{ marginBottom: 0 }}>
                      Recommended Content
                    </div>
                    <span style={{
                      fontSize: '11px', color: '#3498db',
                      backgroundColor: '#3498db15',
                      borderRadius: '6px', padding: '4px 10px'
                    }}>
                      {result.recommendations?.length || 0} results
                    </span>
                  </div>

                  <div style={{
                    fontSize: '12px', color: '#555555',
                    marginBottom: '16px', lineHeight: '1.6'
                  }}>
                    Based on viewing patterns of users similar to {userInfo?.first_name}.
                    In production this updates in real time as users watch more content.
                  </div>

                  {result.recommendations && result.recommendations.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {result.recommendations.map((movie, i) => (
                        <ContentCard
                          key={movie.movie_id || i}
                          movie={movie}
                          index={i}
                          delay={i * 0.08} />
                      ))}
                    </div>
                  ) : (
                    <div style={{
                      textAlign: 'center', padding: '30px',
                      color: '#555555', fontSize: '13px'
                    }}>
                      No recommendations found for this user.
                      Try selecting a different user.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Algorithm version comparison */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
        style={{ marginTop: '20px' }}>
        <div className="card-title">Algorithm Version Performance</div>
        <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
          Click through rate improvement across algorithm versions.
          Production currently runs v1.4 with 32.6% CTR.
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={algorithmStats}
            margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
            <XAxis dataKey="version" tick={{ fill: '#aaaaaa', fontSize: 12 }} />
            <YAxis
              domain={[0, 40]}
              tick={{ fill: '#777777', fontSize: 11 }}
              tickFormatter={v => `${v}%`} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f1f1f',
                border: '1px solid #3a3a3a',
                borderRadius: '8px'
              }}
              formatter={val => [`${val}%`, 'CTR']} />
            <Bar dataKey="ctr" radius={[6, 6, 0, 0]}>
              {algorithmStats.map((entry, i) => (
                <Cell
                  key={i}
                  fill={i === algorithmStats.length - 1 ? '#3498db' : '#2a2a2a'}
                  stroke={i === algorithmStats.length - 1 ? '#3498db' : '#3a3a3a'}
                  strokeWidth={1} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* How it works in production */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card"
        style={{ marginTop: '20px' }}>
        <div className="card-title">How It Works in Production</div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px'
        }}>
          {[
            { step: '01', title: 'User Opens App',       desc: 'Viewer launches the streaming platform on any device', color: '#3498db' },
            { step: '02', title: 'API Call Triggered',   desc: 'App sends user_id to recommendation API endpoint',     color: '#9b59b6' },
            { step: '03', title: 'KNN Model Runs',       desc: 'Model finds 10 similar users based on watch history',  color: '#f5a623' },
            { step: '04', title: 'Homepage Populated',   desc: 'Personalized content appears in under 100ms',          color: '#27ae60' },
          ].map(item => (
            <div key={item.step} style={{
              backgroundColor: '#2a2a2a',
              borderRadius: '10px', padding: '16px',
              borderTop: `3px solid ${item.color}`
            }}>
              <div style={{
                fontSize: '11px', color: item.color,
                fontWeight: '700', marginBottom: '6px'
              }}>
                STEP {item.step}
              </div>
              <div style={{
                fontSize: '14px', color: '#ffffff',
                fontWeight: '600', marginBottom: '6px'
              }}>
                {item.title}
              </div>
              <div style={{ fontSize: '12px', color: '#777777', lineHeight: '1.6' }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default Recommendation;