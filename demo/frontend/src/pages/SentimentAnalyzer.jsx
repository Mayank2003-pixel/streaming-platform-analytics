import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Cell,
  PieChart, Pie
} from 'recharts';

const sampleReviews = [
  { label: 'Positive Example', text: 'Absolutely loved this show! The storytelling was brilliant and the characters were so well developed. Cannot wait for the next season.' },
  { label: 'Negative Example', text: 'Terrible waste of time. The plot made no sense and the acting was horrible. I stopped watching after 20 minutes.' },
  { label: 'Neutral Example',  text: 'The show was okay. Some episodes were interesting but others felt slow. It was an average experience overall.' },
  { label: 'Mixed Example',    text: 'Great visuals and soundtrack but the story felt rushed. The first half was amazing but it fell apart towards the end.' },
];

function SentimentMeter({ score }) {
  const normalized = Math.round((score + 1) * 50);
  const color = score >= 0.05 ? '#27ae60' : score <= -0.05 ? '#e50914' : '#f5a623';

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '12px', color: '#777777' }}>Very Negative</span>
        <span style={{ fontSize: '14px', fontWeight: '700', color }}>
          Score: {score > 0 ? '+' : ''}{score}
        </span>
        <span style={{ fontSize: '12px', color: '#777777' }}>Very Positive</span>
      </div>
      <div style={{
        height: '12px', borderRadius: '6px',
        background: 'linear-gradient(90deg, #e50914, #f5a623, #27ae60)',
        position: 'relative'
      }}>
        <motion.div
          initial={{ left: '50%' }}
          animate={{ left: `${normalized}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            position: 'absolute', top: '-4px',
            width: '20px', height: '20px', borderRadius: '50%',
            backgroundColor: color, border: '3px solid #ffffff',
            transform: 'translateX(-50%)', boxShadow: `0 0 10px ${color}`
          }} />
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '13px', color: '#aaaaaa' }}>{label}</span>
        <span style={{ fontSize: '13px', fontWeight: '700', color }}>{Math.round(value * 100)}%</span>
      </div>
      <div style={{ backgroundColor: '#2a2a2a', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', backgroundColor: color, borderRadius: '4px' }} />
      </div>
    </div>
  );
}

function SentimentAnalyzer() {
  const [text,       setText]       = useState('');
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [overview,   setOverview]   = useState(null);
  const [activeTab,  setActiveTab]  = useState('analyzer');
  const [charCount,  setCharCount]  = useState(0);

  useEffect(() => { setCharCount(text.length); }, [text]);

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/sentiment/overview')
      .then(res => setOverview(res.data))
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!text.trim()) { setError('Please enter a review to analyze'); return; }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/sentiment/analyze', { text });
      setResult(res.data);
    } catch {
      setError('Failed to connect to backend. Make sure Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSample = sample => {
    setText(sample.text);
    setResult(null);
    setError('');
  };

  const sentimentColor = result
    ? result.sentiment === 'positive' ? '#27ae60'
    : result.sentiment === 'negative' ? '#e50914' : '#f5a623'
    : '#ffffff';

  const pieData = result ? [
    { name: 'Positive', value: Math.round(result.positive * 100), fill: '#27ae60' },
    { name: 'Negative', value: Math.round(result.negative * 100), fill: '#e50914' },
    { name: 'Neutral',  value: Math.round(result.neutral  * 100), fill: '#f5a623' },
  ] : [];

  const tabStyle = tab => ({
    padding: '10px 20px', borderRadius: '8px',
    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
    border: 'none', transition: 'all 0.2s',
    backgroundColor: activeTab === tab ? '#f5a623'    : '#2a2a2a',
    color:           activeTab === tab ? '#000000'    : '#aaaaaa',
  });

  return (
    <div className="page-container">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: '#f5a62320', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>
            💬
          </div>
          <div className="page-title" style={{ marginBottom: 0 }}>Sentiment Analysis</div>
        </div>
        <div className="page-subtitle">
          VADER NLP engine processes all platform reviews automatically —
          content teams use this to track show reception and identify issues early
        </div>
      </motion.div>

      {/* Platform sentiment KPIs */}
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
          {[
            { label: 'Total Reviews',     value: overview.overall?.total_reviews?.toLocaleString(), color: '#f5a623' },
            { label: 'Positive Reviews',  value: `${overview.overall?.positive_pct}%`,              color: '#27ae60' },
            { label: 'Negative Reviews',  value: `${overview.overall?.negative_pct}%`,              color: '#e50914' },
            { label: 'Avg Review Score',  value: `${overview.overall?.avg_rating} / 5`,             color: '#3498db' },
            { label: 'Verified Watches',  value: `${overview.overall?.verified_pct}%`,              color: '#9b59b6' },
          ].map(metric => (
            <div key={metric.label} style={{
              backgroundColor: '#1f1f1f', borderRadius: '12px',
              padding: '16px', border: '1px solid #2a2a2a',
              borderTop: `3px solid ${metric.color}`
            }}>
              <div style={{ fontSize: '22px', fontWeight: '800', color: metric.color, marginBottom: '2px' }}>
                {metric.value}
              </div>
              <div style={{ fontSize: '11px', color: '#777777' }}>{metric.label}</div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button style={tabStyle('analyzer')} onClick={() => setActiveTab('analyzer')}>
          Review Analyzer
        </button>
        <button style={tabStyle('platform')} onClick={() => setActiveTab('platform')}>
          Platform Intelligence
        </button>
      </motion.div>

      {/* Analyzer Tab */}
      {activeTab === 'analyzer' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

          {/* Sample buttons */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{
              fontSize: '12px', color: '#777777',
              marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px'
            }}>
              Sample Reviews
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {sampleReviews.map(sample => (
                <button
                  key={sample.label}
                  onClick={() => handleSample(sample)}
                  style={{
                    backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a',
                    borderRadius: '8px', padding: '8px 16px',
                    color: '#cccccc', cursor: 'pointer', fontSize: '13px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = '#f5a623'; e.target.style.color = '#ffffff'; }}
                  onMouseLeave={e => { e.target.style.borderColor = '#3a3a3a'; e.target.style.color = '#cccccc'; }}>
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {/* Input */}
            <div className="card">
              <div className="card-title">Enter Review Text</div>

              <div className="input-group">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label>Review Text</label>
                  <span style={{ fontSize: '11px', color: charCount > 500 ? '#e50914' : '#555555' }}>
                    {charCount} characters
                  </span>
                </div>
                <textarea
                  value={text}
                  onChange={e => { setText(e.target.value); setError(''); }}
                  placeholder="Type or paste a viewer review here..."
                  style={{ minHeight: '160px', lineHeight: '1.6' }} />
              </div>

              {text.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    backgroundColor: '#2a2a2a', borderRadius: '8px',
                    padding: '12px', marginBottom: '16px',
                    fontSize: '12px', color: '#aaaaaa', lineHeight: '1.6'
                  }}>
                  <span style={{ color: '#555555', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '1px' }}>
                    Preview:
                  </span>
                  <div style={{ marginTop: '6px', color: '#cccccc' }}>
                    {text.length > 120 ? text.substring(0, 120) + '...' : text}
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <span style={{ color: '#555555' }}>Words: </span>
                    <span style={{ color: '#ffffff' }}>{text.trim().split(/\s+/).filter(w => w).length}</span>
                    <span style={{ color: '#555555', marginLeft: '12px' }}>Sentences: </span>
                    <span style={{ color: '#ffffff' }}>{text.split(/[.!?]+/).filter(s => s.trim()).length}</span>
                  </div>
                </motion.div>
              )}

              <button
                className="btn-primary"
                onClick={handleAnalyze}
                disabled={loading || !text.trim()}
                style={{ backgroundColor: '#f5a623', color: '#000000' }}>
                {loading ? 'Analyzing...' : 'Analyze Sentiment'}
              </button>
              {error && <div className="error" style={{ marginTop: '10px' }}>{error}</div>}
            </div>

            {/* Results */}
            <div>
              <AnimatePresence mode="wait">
                {!result && !loading && (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
                    <div style={{ color: '#555555', fontSize: '14px' }}>
                      Enter a review and click Analyze to see sentiment breakdown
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
                        border: '3px solid #2a2a2a', borderTop: '3px solid #f5a623',
                        borderRadius: '50%', margin: '0 auto 16px'
                      }} />
                    <div style={{ color: '#aaaaaa', fontSize: '14px' }}>Processing review text...</div>
                  </motion.div>
                )}

                {result && !loading && (
                  <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                    <div className="card" style={{ marginBottom: '16px', textAlign: 'center' }}>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        style={{
                          display: 'inline-block',
                          backgroundColor: `${sentimentColor}20`,
                          border: `2px solid ${sentimentColor}`,
                          borderRadius: '50px', padding: '10px 28px', marginBottom: '20px'
                        }}>
                        <span style={{
                          fontSize: '22px', fontWeight: '900',
                          color: sentimentColor, textTransform: 'uppercase', letterSpacing: '2px'
                        }}>
                          {result.sentiment === 'positive' ? '😊 ' : result.sentiment === 'negative' ? '😞 ' : '😐 '}
                          {result.sentiment}
                        </span>
                      </motion.div>

                      <SentimentMeter score={result.compound} />
                      <ScoreBar label="Positive Signal" value={result.positive} color="#27ae60" />
                      <ScoreBar label="Negative Signal" value={result.negative} color="#e50914" />
                      <ScoreBar label="Neutral Signal"  value={result.neutral}  color="#f5a623" />
                    </div>

                    <div className="card">
                      <div className="card-title">Sentiment Composition</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <PieChart width={140} height={140}>
                          <Pie data={pieData} cx={65} cy={65}
                            innerRadius={40} outerRadius={65}
                            dataKey="value" startAngle={90} endAngle={-270}>
                            {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                            formatter={val => [`${val}%`]} />
                        </PieChart>
                        <div style={{ flex: 1 }}>
                          {pieData.map(item => (
                            <div key={item.name} style={{
                              display: 'flex', alignItems: 'center',
                              gap: '8px', marginBottom: '8px'
                            }}>
                              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.fill, flexShrink: 0 }} />
                              <span style={{ fontSize: '13px', color: '#aaaaaa', flex: 1 }}>{item.name}</span>
                              <span style={{ fontSize: '13px', fontWeight: '700', color: item.fill }}>{item.value}%</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {result.top_words && result.top_words.length > 0 && (
                        <div style={{ marginTop: '16px' }}>
                          <div style={{
                            fontSize: '12px', color: '#777777',
                            marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px'
                          }}>
                            Top Keywords in {result.sentiment} Reviews
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {result.top_words.map(([word, count]) => (
                              <span key={word} className={`tag ${result.sentiment}`} style={{ fontSize: '12px' }}>
                                {word} ({count})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}

      {/* Platform Intelligence Tab */}
      {activeTab === 'platform' && overview && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid-2">

            {/* Top positive titles */}
            <div className="card">
              <div className="card-title">Most Positively Reviewed Content</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Content teams use this to identify successful shows and commission similar content
              </div>
              {overview.top_positive_titles?.map((title, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 0',
                  borderBottom: i < overview.top_positive_titles.length - 1 ? '1px solid #2a2a2a' : 'none'
                }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '6px',
                    backgroundColor: '#27ae6020', border: '1px solid #27ae60',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', fontWeight: '800', color: '#27ae60', flexShrink: 0
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '13px', fontWeight: '600', color: '#ffffff',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                    }}>
                      {title.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#555555' }}>
                      {title.review_count} reviews
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#27ae60', flexShrink: 0 }}>
                    +{title.avg_score?.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Top negative titles */}
            <div className="card">
              <div className="card-title">Most Negatively Reviewed Content</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Content teams use this to identify underperforming shows and avoid similar investments
              </div>
              {overview.top_negative_titles?.map((title, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 0',
                  borderBottom: i < overview.top_negative_titles.length - 1 ? '1px solid #2a2a2a' : 'none'
                }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '6px',
                    backgroundColor: '#e5091420', border: '1px solid #e50914',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', fontWeight: '800', color: '#e50914', flexShrink: 0
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '13px', fontWeight: '600', color: '#ffffff',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                    }}>
                      {title.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#555555' }}>
                      {title.review_count} reviews
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#e50914', flexShrink: 0 }}>
                    {title.avg_score?.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Sentiment by genre */}
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-title">Sentiment Score by Genre</div>
              <div style={{ color: '#777777', fontSize: '12px', marginBottom: '16px' }}>
                Which genres consistently receive positive viewer sentiment —
                informs content acquisition strategy
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={overview.sentiment_by_genre}
                  margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="genre_primary" tick={{ fill: '#aaaaaa', fontSize: 11 }} />
                  <YAxis domain={[0, 1]} tick={{ fill: '#777777', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: '8px' }}
                    formatter={val => [val?.toFixed(3), 'Avg Sentiment Score']} />
                  <Bar dataKey="avg_score" radius={[6, 6, 0, 0]}>
                    {overview.sentiment_by_genre?.map((entry, i) => (
                      <Cell key={i}
                        fill={entry.avg_score > 0.5 ? '#27ae60' : entry.avg_score > 0.3 ? '#f5a623' : '#e50914'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}

      {/* How VADER works */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
        style={{ marginTop: '20px' }}>
        <div className="card-title">How VADER Sentiment Analysis Works</div>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px'
        }}>
          {[
            { step: '01', title: 'Tokenization',  desc: 'Review text is split into individual words and punctuation tokens' },
            { step: '02', title: 'Lexicon Lookup', desc: 'Each token is scored using a sentiment lexicon built for social media text' },
            { step: '03', title: 'Rule Modifiers', desc: 'Capitalization, punctuation and negations modify individual word scores' },
            { step: '04', title: 'Compound Score', desc: 'All scores are aggregated into a single compound score from -1 to +1' },
          ].map(item => (
            <div key={item.step} style={{ backgroundColor: '#2a2a2a', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '11px', color: '#f5a623', fontWeight: '700', marginBottom: '6px' }}>
                STEP {item.step}
              </div>
              <div style={{ fontSize: '14px', color: '#ffffff', fontWeight: '600', marginBottom: '6px' }}>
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

export default SentimentAnalyzer;