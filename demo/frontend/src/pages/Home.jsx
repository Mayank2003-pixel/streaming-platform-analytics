import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';

const features = [
  {
    title: 'Churn Prediction',
    description: 'ML powered prediction using Random Forest to identify users at risk of cancelling their subscription.',
    icon: '🎯',
    path: '/churn',
    color: '#e50914',
    tech: 'Random Forest · XGBoost · Logistic Regression'
  },
  {
    title: 'Sentiment Analysis',
    description: 'NLP based review analysis using VADER to classify viewer sentiment and extract key themes.',
    icon: '💬',
    path: '/sentiment',
    color: '#f5a623',
    tech: 'VADER · NLP · Text Classification'
  },
  {
    title: 'User Segmentation',
    description: 'KMeans clustering to automatically group users into behavioral segments based on viewing patterns.',
    icon: '👥',
    path: '/segmentation',
    color: '#27ae60',
    tech: 'KMeans Clustering · Unsupervised ML'
  },
  {
    title: 'Content Recommendations',
    description: 'Collaborative filtering using KNN to recommend content based on similar user viewing behavior.',
    icon: '🎬',
    path: '/recommendations',
    color: '#3498db',
    tech: 'KNN · Collaborative Filtering'
  },
  {
    title: 'Viewership Forecasting',
    description: 'LSTM deep learning model to forecast future monthly viewing sessions based on historical trends.',
    icon: '📈',
    path: '/forecasting',
    color: '#9b59b6',
    tech: 'LSTM · Deep Learning · Time Series'
  }
];

const stats = [
  { label: 'Total Records',    value: '210,290+', color: '#e50914' },
  { label: 'Users Analyzed',   value: '10,300',   color: '#f5a623' },
  { label: 'Watch Sessions',   value: '105,000',  color: '#27ae60' },
  { label: 'Content Titles',   value: '1,040',    color: '#3498db' },
  { label: 'Reviews',          value: '15,450',   color: '#9b59b6' },
  { label: 'AI Models',        value: '5',        color: '#e50914' }
];

function AnimatedNumber({ target, duration = 2000 }) {
  const [current, setCurrent] = useState(0);
  const numericTarget = parseInt(target.replace(/[^0-9]/g, ''));

  useEffect(() => {
    let start = 0;
    const increment = numericTarget / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericTarget) {
        setCurrent(numericTarget);
        clearInterval(timer);
      } else {
        setCurrent(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [numericTarget, duration]);

  return (
    <span>
      {current.toLocaleString()}
      {target.includes('+') ? '+' : ''}
    </span>
  );
}

function Home() {
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/health')
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  return (
    <div style={{ backgroundColor: '#141414', minHeight: '100vh' }}>

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #000000 0%, #1a0000 50%, #000000 100%)',
        padding: '80px 40px',
        textAlign: 'center',
        borderBottom: '1px solid #2a2a2a',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background grid effect */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(rgba(229,9,20,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(229,9,20,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          pointerEvents: 'none'
        }} />

        {/* Backend status indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            backgroundColor: '#1f1f1f', borderRadius: '20px',
            padding: '6px 16px', marginBottom: '30px',
            border: '1px solid #2a2a2a', fontSize: '12px'
          }}>
          <div style={{
            width: '8px', height: '8px', borderRadius: '50%',
            backgroundColor: backendStatus === 'online' ? '#27ae60' : backendStatus === 'offline' ? '#e50914' : '#f5a623',
            boxShadow: `0 0 6px ${backendStatus === 'online' ? '#27ae60' : '#e50914'}`
          }} />
          <span style={{ color: '#aaaaaa' }}>
            Backend API: {backendStatus === 'online' ? 'Connected' : backendStatus === 'offline' ? 'Offline — start Flask server' : 'Checking...'}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            fontSize: '56px', fontWeight: '900', color: '#ffffff',
            marginBottom: '8px', letterSpacing: '-1px'
          }}>
          Stream<span style={{ color: '#e50914' }}>IQ</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            fontSize: '18px', color: '#aaaaaa',
            marginBottom: '12px', maxWidth: '600px', margin: '0 auto 12px'
          }}>
          AI Powered Streaming Platform Analytics
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            fontSize: '13px', color: '#555555',
            marginBottom: '40px'
          }}>
          Business Intelligence and Analytics Project — Netflix Style Dataset
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/churn" style={{
            backgroundColor: '#e50914', color: '#ffffff',
            padding: '14px 32px', borderRadius: '8px',
            textDecoration: 'none', fontWeight: '700', fontSize: '15px',
            transition: 'all 0.2s'
          }}>
            Try AI Models
          </Link>
          <Link to="/forecasting" style={{
            backgroundColor: 'transparent', color: '#ffffff',
            padding: '14px 32px', borderRadius: '8px',
            textDecoration: 'none', fontWeight: '600', fontSize: '15px',
            border: '1px solid #3a3a3a', transition: 'all 0.2s'
          }}>
            View Forecasts
          </Link>
        </motion.div>
      </div>

      {/* Stats Row */}
      <div style={{ padding: '40px 40px 0' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '16px'
        }}>
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{
                backgroundColor: '#1f1f1f',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
                border: '1px solid #2a2a2a',
                borderTop: `3px solid ${stat.color}`
              }}>
              <div style={{
                fontSize: '26px', fontWeight: '800',
                color: stat.color, marginBottom: '6px'
              }}>
                <AnimatedNumber target={stat.value} />
              </div>
              <div style={{ fontSize: '11px', color: '#777777', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div style={{ padding: '40px' }}>
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            fontSize: '22px', fontWeight: '700',
            color: '#ffffff', marginBottom: '6px'
          }}>
          AI Models
        </motion.h2>
        <p style={{ color: '#555555', fontSize: '13px', marginBottom: '24px' }}>
          5 machine learning and deep learning models built on 210,290+ records
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '20px'
        }}>
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}>
              <Link to={feature.path} style={{ textDecoration: 'none' }}>
                <div style={{
                  backgroundColor: '#1f1f1f',
                  borderRadius: '16px',
                  padding: '28px',
                  border: '1px solid #2a2a2a',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                  height: '100%'
                }}>
                  {/* Icon and title */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                    <div style={{
                      width: '44px', height: '44px',
                      backgroundColor: `${feature.color}20`,
                      borderRadius: '10px',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '20px'
                    }}>
                      {feature.icon}
                    </div>
                    <div style={{
                      fontSize: '16px', fontWeight: '700', color: '#ffffff'
                    }}>
                      {feature.title}
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{
                    fontSize: '13px', color: '#888888',
                    lineHeight: '1.6', marginBottom: '16px'
                  }}>
                    {feature.description}
                  </p>

                  {/* Tech tags */}
                  <div style={{
                    fontSize: '11px', color: feature.color,
                    backgroundColor: `${feature.color}15`,
                    borderRadius: '6px', padding: '6px 10px',
                    display: 'inline-block'
                  }}>
                    {feature.tech}
                  </div>

                  {/* Arrow */}
                  <div style={{
                    marginTop: '16px', color: feature.color,
                    fontSize: '13px', fontWeight: '600'
                  }}>
                    Try it →
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Pipeline section */}
      <div style={{ padding: '0 40px 60px' }}>
        <div style={{
          backgroundColor: '#1f1f1f',
          borderRadius: '16px',
          padding: '32px',
          border: '1px solid #2a2a2a'
        }}>
          <h2 style={{
            fontSize: '18px', fontWeight: '700',
            color: '#ffffff', marginBottom: '24px'
          }}>
            Project Pipeline
          </h2>
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: '0', flexWrap: 'wrap'
          }}>
            {[
              { step: '01', label: 'Data Collection',     color: '#e50914' },
              { step: '02', label: 'EDA',                 color: '#f5a623' },
              { step: '03', label: 'Data Cleaning',       color: '#27ae60' },
              { step: '04', label: 'Feature Engineering', color: '#3498db' },
              { step: '05', label: 'SQL Analysis',        color: '#9b59b6' },
              { step: '06', label: 'AI Models',           color: '#e50914' },
              { step: '07', label: 'Dashboard',           color: '#f5a623' },
            ].map((item, i, arr) => (
              <React.Fragment key={item.step}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    textAlign: 'center', padding: '12px 16px'
                  }}>
                  <div style={{
                    width: '40px', height: '40px',
                    borderRadius: '50%',
                    backgroundColor: `${item.color}20`,
                    border: `2px solid ${item.color}`,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px', fontWeight: '700',
                    color: item.color, margin: '0 auto 8px'
                  }}>
                    {item.step}
                  </div>
                  <div style={{ fontSize: '11px', color: '#aaaaaa', whiteSpace: 'nowrap' }}>
                    {item.label}
                  </div>
                </motion.div>
                {i < arr.length - 1 && (
                  <div style={{
                    flex: 1, height: '2px',
                    background: 'linear-gradient(90deg, #2a2a2a, #3a3a3a)',
                    minWidth: '20px'
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;