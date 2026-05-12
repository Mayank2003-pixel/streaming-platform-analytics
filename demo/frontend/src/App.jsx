import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ChurnPredictor from './pages/ChurnPredictor';
import SentimentAnalyzer from './pages/SentimentAnalyzer';
import UserSegmentation from './pages/UserSegmentation';
import Recommendation from './pages/Recommendation';
import Forecasting from './pages/Forecasting';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/"                 element={<Home />} />
        <Route path="/churn"            element={<ChurnPredictor />} />
        <Route path="/sentiment"        element={<SentimentAnalyzer />} />
        <Route path="/segmentation"     element={<UserSegmentation />} />
        <Route path="/recommendations"  element={<Recommendation />} />
        <Route path="/forecasting"      element={<Forecasting />} />
      </Routes>
    </Router>
  );
}

export default App;