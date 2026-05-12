from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import pickle
import os
import warnings
warnings.filterwarnings('ignore')

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

from nltk.sentiment.vader import SentimentIntensityAnalyzer
from tensorflow.keras.models import load_model

app = Flask(__name__)
CORS(app)

MODELS_PATH = r'C:\Users\Mayank\streaming-platform-analytics\demo\backend\models\\'

# ── Load all models once when server starts ────────────────
print("Loading models...")

# Churn model
with open(MODELS_PATH + 'churn_model.pkl', 'rb') as f:
    churn_model = pickle.load(f)
with open(MODELS_PATH + 'churn_scaler.pkl', 'rb') as f:
    churn_scaler = pickle.load(f)
with open(MODELS_PATH + 'churn_features.pkl', 'rb') as f:
    churn_features = pickle.load(f)

# Sentiment model
with open(MODELS_PATH + 'sentiment_model.pkl', 'rb') as f:
    sentiment_model = pickle.load(f)
with open(MODELS_PATH + 'sentiment_stats.pkl', 'rb') as f:
    sentiment_stats = pickle.load(f)
with open(MODELS_PATH + 'sentiment_top_words.pkl', 'rb') as f:
    sentiment_top_words = pickle.load(f)

# Segmentation model
with open(MODELS_PATH + 'segmentation_model.pkl', 'rb') as f:
    segmentation_model = pickle.load(f)
with open(MODELS_PATH + 'segmentation_scaler.pkl', 'rb') as f:
    segmentation_scaler = pickle.load(f)
with open(MODELS_PATH + 'segment_labels.pkl', 'rb') as f:
    segment_labels = pickle.load(f)

# Recommendation model
with open(MODELS_PATH + 'recommendation_model.pkl', 'rb') as f:
    rec_model = pickle.load(f)
with open(MODELS_PATH + 'user_movie_matrix.pkl', 'rb') as f:
    user_movie_matrix = pickle.load(f)

# LSTM model
lstm_model = load_model(MODELS_PATH + 'lstm_model.keras')
with open(MODELS_PATH + 'lstm_scaler.pkl', 'rb') as f:
    lstm_scaler = pickle.load(f)
with open(MODELS_PATH + 'lstm_last_sequence.pkl', 'rb') as f:
    lstm_last_sequence = pickle.load(f)

# CSV data
movie_meta     = pd.read_csv(MODELS_PATH + 'movie_metadata.csv')
user_list      = pd.read_csv(MODELS_PATH + 'user_list.csv')
segment_summary= pd.read_csv(MODELS_PATH + 'segment_summary.csv')
reviews = pd.read_csv(r'C:\Users\Mayank\streaming-platform-analytics\data\featured\reviews_featured.csv')
movies  = pd.read_csv(r'C:\Users\Mayank\streaming-platform-analytics\data\featured\movies_featured.csv')
users   = pd.read_csv(r'C:\Users\Mayank\streaming-platform-analytics\data\featured\users_featured.csv')
monthly_data   = pd.read_csv(MODELS_PATH + 'monthly_sessions.csv')
forecast_data  = pd.read_csv(MODELS_PATH + 'lstm_forecast.csv')

print("All models loaded successfully")


# ── Health check ───────────────────────────────────────────
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Flask backend is running'})


# ── Churn Prediction API ───────────────────────────────────
@app.route('/api/churn/predict', methods=['POST'])
def predict_churn():
    try:
        data = request.get_json()

        tenure_days    = float(data.get('tenure_days', 0))
        monthly_spend  = float(data.get('monthly_spend', 0))
        household_size = float(data.get('household_size', 1))
        is_premium     = int(data.get('is_premium', 0))

        features = np.array([[tenure_days, monthly_spend, household_size, is_premium]])
        features_scaled = churn_scaler.transform(features)

        prediction    = churn_model.predict(features_scaled)[0]
        probability   = churn_model.predict_proba(features_scaled)[0]

        churn_prob    = round(float(probability[1]) * 100, 2)
        active_prob   = round(float(probability[0]) * 100, 2)

        if churn_prob >= 70:
            risk_level = 'High Risk'
        elif churn_prob >= 40:
            risk_level = 'Medium Risk'
        else:
            risk_level = 'Low Risk'

        return jsonify({
            'churn_probability': churn_prob,
            'active_probability': active_prob,
            'prediction': int(prediction),
            'risk_level': risk_level
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── Sentiment Analysis API ─────────────────────────────────
@app.route('/api/sentiment/analyze', methods=['POST'])
def analyze_sentiment():
    try:
        data        = request.get_json()
        review_text = data.get('text', '')

        if not review_text.strip():
            return jsonify({'error': 'No text provided'}), 400

        scores = sentiment_model.polarity_scores(review_text)

        compound = scores['compound']
        if compound >= 0.05:
            sentiment = 'positive'
        elif compound <= -0.05:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'

        return jsonify({
            'sentiment':  sentiment,
            'compound':   round(compound, 4),
            'positive':   round(scores['pos'], 4),
            'negative':   round(scores['neg'], 4),
            'neutral':    round(scores['neu'], 4),
            'stats':      sentiment_stats,
            'top_words':  sentiment_top_words[sentiment][:10]
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── User Segmentation API ──────────────────────────────────
@app.route('/api/segmentation/predict', methods=['POST'])
def predict_segment():
    try:
        data = request.get_json()

        avg_completion = float(data.get('avg_completion', 50))
        total_sessions = float(data.get('total_sessions', 10))
        binge_sessions = float(data.get('binge_sessions', 2))
        avg_retention  = float(data.get('avg_retention', 0.5))
        monthly_spend  = float(data.get('monthly_spend', 15))
        tenure_days    = float(data.get('tenure_days', 180))

        features = np.array([[avg_completion, total_sessions, binge_sessions,
                               avg_retention, monthly_spend, tenure_days]])
        features_scaled = segmentation_scaler.transform(features)

        segment_id    = segmentation_model.predict(features_scaled)[0]
        segment_name  = segment_labels[segment_id]

        # Get summary stats for this segment
        summary = segment_summary[segment_summary['segment_label'] == segment_name].to_dict('records')

        return jsonify({
            'segment_id':   int(segment_id),
            'segment_name': segment_name,
            'summary':      summary[0] if summary else {}
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── Segmentation Overview API ──────────────────────────────
@app.route('/api/segmentation/overview', methods=['GET'])
def segmentation_overview():
    try:
        return jsonify(segment_summary.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── Recommendation API ─────────────────────────────────────
@app.route('/api/recommendations/users', methods=['GET'])
def get_users():
    try:
        users_data = user_list[['user_id', 'first_name', 'last_name',
                                 'subscription_plan', 'age_group']].head(100)
        return jsonify(users_data.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/recommendations/predict', methods=['POST'])
def get_recommendations():
    try:
        data    = request.get_json()
        user_id = data.get('user_id', '')

        if user_id not in user_movie_matrix.index:
            return jsonify({'error': 'User not found'}), 404

        user_index = user_movie_matrix.index.get_loc(user_id)
        distances, indices = rec_model.kneighbors(
            user_movie_matrix.iloc[user_index, :].values.reshape(1, -1),
            n_neighbors=6
        )

        similar_user_indices = indices.flatten()[1:]

        # Get movies watched by similar users but not by this user
        user_watched = set(user_movie_matrix.columns[
            user_movie_matrix.iloc[user_index] > 0
        ])

        recommended_movies = []
        for sim_idx in similar_user_indices:
            sim_user_movies = set(user_movie_matrix.columns[
                user_movie_matrix.iloc[sim_idx] > 0
            ])
            new_movies = sim_user_movies - user_watched
            recommended_movies.extend(list(new_movies))

        # Get top 5 unique recommendations with metadata
        seen = set()
        unique_recs = []
        for movie_id in recommended_movies:
            if movie_id not in seen:
                seen.add(movie_id)
                meta = movie_meta[movie_meta['movie_id'] == movie_id]
                if not meta.empty:
                    unique_recs.append(meta.iloc[0].to_dict())
            if len(unique_recs) >= 5:
                break

        return jsonify({
            'user_id':        user_id,
            'recommendations': unique_recs
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── LSTM Forecasting API ───────────────────────────────────
@app.route('/api/forecast/history', methods=['GET'])
def get_history():
    try:
        return jsonify(monthly_data.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/forecast/predict', methods=['GET'])
def get_forecast():
    try:
        months = int(request.args.get('months', 6))
        months = min(months, 12)

        current_seq = lstm_last_sequence.copy()
        forecast    = []

        for _ in range(months):
            pred = lstm_model.predict(current_seq.reshape(1, 3, 1), verbose=0)
            forecast.append(round(float(lstm_scaler.inverse_transform(pred)[0][0]), 0))
            current_seq = np.append(current_seq[1:], pred)

        result = [
            {'period': f'Month +{i+1}', 'predicted_sessions': val}
            for i, val in enumerate(forecast)
        ]

        return jsonify({
            'forecast':       result,
            'months_ahead':   months
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── Churn Overview API ─────────────────────────────────────
@app.route('/api/churn/overview', methods=['GET'])
def churn_overview():
    try:
        total_users    = len(users)
        churned_users  = int(users['churn_flag'].sum())
        active_users   = int((users['is_active']).sum())
        churn_rate     = round(float(users['churn_flag'].mean()) * 100, 2)
        revenue_at_risk= round(float(users[users['churn_flag'] == 1]['monthly_spend'].sum()), 2)
        avg_spend      = round(float(users['monthly_spend'].mean()), 2)

        # Churn by plan
        churn_by_plan = users.groupby('subscription_plan').agg(
            total        = ('user_id', 'count'),
            churned      = ('churn_flag', 'sum'),
            avg_spend    = ('monthly_spend', 'mean')
        ).reset_index()
        churn_by_plan['churn_rate'] = round(
            churn_by_plan['churned'] / churn_by_plan['total'] * 100, 2
        )

        # Churn by age group
        churn_by_age = users.groupby('age_group').agg(
            total   = ('user_id', 'count'),
            churned = ('churn_flag', 'sum')
        ).reset_index()
        churn_by_age['churn_rate'] = round(
            churn_by_age['churned'] / churn_by_age['total'] * 100, 2
        )

        # Churn by tenure bucket
        churn_by_tenure = users.groupby('tenure_bucket').agg(
            total   = ('user_id', 'count'),
            churned = ('churn_flag', 'sum')
        ).reset_index()
        churn_by_tenure['churn_rate'] = round(
            churn_by_tenure['churned'] / churn_by_tenure['total'] * 100, 2
        )

        return jsonify({
            'total_users':      total_users,
            'churned_users':    churned_users,
            'active_users':     active_users,
            'churn_rate':       churn_rate,
            'revenue_at_risk':  revenue_at_risk,
            'avg_spend':        avg_spend,
            'churn_by_plan':    churn_by_plan.to_dict('records'),
            'churn_by_age':     churn_by_age.to_dict('records'),
            'churn_by_tenure':  churn_by_tenure.to_dict('records'),
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── Sentiment Overview API ─────────────────────────────────
@app.route('/api/sentiment/overview', methods=['GET'])
def sentiment_overview():
    try:
        # Overall sentiment distribution
        sentiment_dist = reviews.groupby('sentiment').agg(
            count        = ('review_id', 'count'),
            avg_score    = ('sentiment_score', 'mean'),
            avg_rating   = ('rating', 'mean')
        ).reset_index()
        sentiment_dist['pct'] = round(
            sentiment_dist['count'] / len(reviews) * 100, 2
        )

        # Join reviews with movies to get per-title sentiment
        reviews_movies = reviews.merge(
            movies[['movie_id', 'title', 'genre_primary']],
            on='movie_id', how='left'
        )

        # Top 5 most positively reviewed titles
        top_positive = reviews_movies[reviews_movies['sentiment'] == 'positive']\
            .groupby('title').agg(
                review_count  = ('review_id', 'count'),
                avg_score     = ('sentiment_score', 'mean'),
                avg_rating    = ('rating', 'mean')
            ).reset_index()\
            .sort_values('avg_score', ascending=False)\
            .head(5)

        # Top 5 most negatively reviewed titles
        top_negative = reviews_movies[reviews_movies['sentiment'] == 'negative']\
            .groupby('title').agg(
                review_count  = ('review_id', 'count'),
                avg_score     = ('sentiment_score', 'mean'),
                avg_rating    = ('rating', 'mean')
            ).reset_index()\
            .sort_values('avg_score', ascending=True)\
            .head(5)

        # Sentiment by genre
        sentiment_by_genre = reviews_movies.groupby('genre_primary').agg(
            avg_score    = ('sentiment_score', 'mean'),
            review_count = ('review_id', 'count')
        ).reset_index()\
        .sort_values('avg_score', ascending=False)\
        .head(8)

        # Overall stats
        overall_stats = {
            'total_reviews':   len(reviews),
            'avg_score':       round(float(reviews['sentiment_score'].mean()), 4),
            'positive_pct':    round(float((reviews['sentiment'] == 'positive').mean()) * 100, 2),
            'negative_pct':    round(float((reviews['sentiment'] == 'negative').mean()) * 100, 2),
            'neutral_pct':     round(float((reviews['sentiment'] == 'neutral').mean())  * 100, 2),
            'avg_rating':      round(float(reviews['rating'].mean()), 2),
            'verified_pct':    round(float(reviews['is_verified_watch'].mean()) * 100, 2),
        }

        return jsonify({
            'overall':              overall_stats,
            'sentiment_dist':       sentiment_dist.to_dict('records'),
            'top_positive_titles':  top_positive.to_dict('records'),
            'top_negative_titles':  top_negative.to_dict('records'),
            'sentiment_by_genre':   sentiment_by_genre.to_dict('records'),
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── Segmentation Production Overview API ──────────────────
@app.route('/api/segmentation/production', methods=['GET'])
def segmentation_production():
    try:
        # Load master table for behavior stats
        master = pd.read_csv(
            r'C:\Users\Mayank\streaming-platform-analytics\data\featured\master_table.csv'
        )

        # User behavior aggregation
        user_behavior = master.groupby('user_id').agg(
            avg_completion = ('progress_percentage', 'mean'),
            total_sessions = ('session_id',          'count'),
            binge_sessions = ('is_binge_session',    'sum'),
            avg_retention  = ('retention_score',     'mean')
        ).reset_index()

        user_behavior = user_behavior.merge(
            users[['user_id', 'monthly_spend', 'tenure_days',
                   'subscription_plan', 'churn_flag', 'is_active']],
            on='user_id', how='left'
        )

        # Features for segmentation
        features = ['avg_completion', 'total_sessions', 'binge_sessions',
                    'avg_retention', 'monthly_spend', 'tenure_days']
        X = user_behavior[features].fillna(0)
        X_scaled = segmentation_scaler.transform(X)

        # Predict segments for all users
        user_behavior['segment_id']   = segmentation_model.predict(X_scaled)
        user_behavior['segment_name'] = user_behavior['segment_id'].map(segment_labels)

        # Segment summary
        seg_summary = user_behavior.groupby('segment_name').agg(
            total_users    = ('user_id',         'count'),
            avg_completion = ('avg_completion',  'mean'),
            avg_sessions   = ('total_sessions',  'mean'),
            avg_spend      = ('monthly_spend',   'mean'),
            avg_tenure     = ('tenure_days',     'mean'),
            churn_rate     = ('churn_flag',      'mean'),
            total_revenue  = ('monthly_spend',   'sum')
        ).reset_index()

        seg_summary = seg_summary.round(2)

        # Revenue at risk per segment
        seg_summary['revenue_at_risk'] = round(
            seg_summary['total_revenue'] * seg_summary['churn_rate'], 2
        )

        return jsonify(seg_summary.to_dict('records'))

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── Run server ─────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True, port=5000)
