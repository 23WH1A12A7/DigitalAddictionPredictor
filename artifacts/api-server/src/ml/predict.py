#!/usr/bin/env python3
"""
AI-Based Digital Addiction Predictor
Accepts boolean toggle inputs and uses GradientBoosting classifier
"""
import sys
import json
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import warnings
warnings.filterwarnings('ignore')

FEATURE_NAMES = [
    'highScreenTime', 'heavySocialMedia', 'gaming', 'poorSleep',
    'nightPhoneChecks', 'compulsiveChecking', 'lateNightUsage',
    'highNotifications', 'heavyStreaming', 'age'
]

FEATURE_LABELS = {
    'highScreenTime': 'Excessive Screen Time (6h+)',
    'heavySocialMedia': 'Heavy Social Media (3h+)',
    'gaming': 'Gaming (2h+)',
    'poorSleep': 'Poor Sleep (<6h)',
    'nightPhoneChecks': 'Nighttime Phone Checks',
    'compulsiveChecking': 'Compulsive App Checking',
    'lateNightUsage': 'Late Night Usage (after 11PM)',
    'highNotifications': 'High Notifications (100+/day)',
    'heavyStreaming': 'Heavy Streaming (3h+)',
    'age': 'Age Factor'
}

LEVELS = ['low', 'moderate', 'high', 'severe']

def generate_synthetic_data(n=2000, seed=42):
    rng = np.random.RandomState(seed)

    # Boolean features (9) + age (1)
    toggles = rng.randint(0, 2, (n, 9)).astype(float)
    ages = rng.randint(13, 40, n).astype(float)
    X = np.column_stack([toggles, ages])

    # Risk score based on toggles
    # Weights: screenTime(2.0), socialMedia(2.0), gaming(0.8), sleep(1.5),
    #          nightChecks(1.0), compulsive(0.8), lateNight(0.5),
    #          notifications(0.3), streaming(0.6)
    weights = np.array([2.0, 2.0, 0.8, 1.5, 1.0, 0.8, 0.5, 0.3, 0.6])
    max_possible = weights.sum()  # ~9.5
    risk_raw = (toggles * weights).sum(axis=1) / max_possible * 100

    noise = rng.normal(0, 5, n)
    risk = np.clip(risk_raw + noise, 0, 100)

    y = np.where(risk < 25, 0,
        np.where(risk < 50, 1,
        np.where(risk < 75, 2, 3)))

    return X, y

def train_model():
    X, y = generate_synthetic_data()
    model = Pipeline([
        ('scaler', StandardScaler()),
        ('clf', GradientBoostingClassifier(
            n_estimators=150, max_depth=4,
            learning_rate=0.1, random_state=42
        ))
    ])
    model.fit(X, y)
    return model

def compute_risk_score(inp: dict) -> float:
    weights = {
        'highScreenTime': 22.0, 'heavySocialMedia': 22.0,
        'gaming': 8.5, 'poorSleep': 16.0, 'nightPhoneChecks': 11.0,
        'compulsiveChecking': 8.5, 'lateNightUsage': 5.5,
        'highNotifications': 3.0, 'heavyStreaming': 6.5
    }
    total = sum(weights.values())
    score = sum(weights[k] * (1 if inp.get(k) else 0) for k in weights)
    return round(min(score / total * 100, 100.0), 1)

def get_contributing_factors(inp: dict) -> list:
    factors = []
    mapping = [
        ('highScreenTime', 'Excessive Screen Time (6h+)', 'high'),
        ('heavySocialMedia', 'Heavy Social Media Use (3h+)', 'high'),
        ('poorSleep', 'Poor Sleep (<6h/night)', 'high'),
        ('nightPhoneChecks', 'Nighttime Phone Checks', 'moderate'),
        ('compulsiveChecking', 'Compulsive App Checking (10+/hr)', 'moderate'),
        ('lateNightUsage', 'Late Night Usage', 'moderate'),
        ('gaming', 'Excessive Gaming (2h+)', 'moderate'),
        ('heavyStreaming', 'Heavy Video Streaming', 'low'),
        ('highNotifications', 'High Notification Volume', 'low'),
    ]
    for key, name, severity in mapping:
        if inp.get(key):
            factors.append({'name': name, 'value': 1, 'severity': severity})
    return factors

def get_recommendations(level: str, inp: dict) -> list:
    recs = []
    if inp.get('highScreenTime'):
        recs.append('Set a daily 4-hour screen time limit using your device\'s Digital Wellness settings')
    if inp.get('heavySocialMedia'):
        recs.append('Use app timers to limit social media to 60 min/day — try two 30-min sessions')
    if inp.get('poorSleep'):
        recs.append('Commit to 7-9 hours of sleep — set a consistent bedtime alarm')
    if inp.get('nightPhoneChecks'):
        recs.append('Put your phone in another room before sleeping to prevent night-time checks')
    if inp.get('lateNightUsage'):
        recs.append('Activate Night Mode and enforce a device-free hour before bed')
    if inp.get('compulsiveChecking'):
        recs.append('Turn off all non-essential notifications to break the compulsive checking cycle')
    if level in ['high', 'severe']:
        recs.append('Consider a structured "Digital Detox" weekend once a month')
    recs.append('Track your daily digital habits and celebrate improvements in your streak!')
    return recs[:6]

def get_feature_importances(model) -> list:
    clf = model.named_steps['clf']
    importances = clf.feature_importances_
    result = []
    for name, imp in zip(FEATURE_NAMES, importances):
        result.append({
            'feature': FEATURE_LABELS.get(name, name),
            'importance': round(float(imp), 4)
        })
    result.sort(key=lambda x: x['importance'], reverse=True)
    return result

def predict(inp: dict) -> dict:
    model = train_model()
    vec = np.array([[
        1 if inp.get('highScreenTime') else 0,
        1 if inp.get('heavySocialMedia') else 0,
        1 if inp.get('gaming') else 0,
        1 if inp.get('poorSleep') else 0,
        1 if inp.get('nightPhoneChecks') else 0,
        1 if inp.get('compulsiveChecking') else 0,
        1 if inp.get('lateNightUsage') else 0,
        1 if inp.get('highNotifications') else 0,
        1 if inp.get('heavyStreaming') else 0,
        float(inp.get('age', 22))
    ]])

    pred_class = int(model.predict(vec)[0])
    pred_proba = model.predict_proba(vec)[0]

    level = LEVELS[pred_class]
    confidence = round(float(pred_proba[pred_class]), 3)
    risk_score = compute_risk_score(inp)
    factors = get_contributing_factors(inp)
    recommendations = get_recommendations(level, inp)
    importances = get_feature_importances(model)

    result = {
        'addictionLevel': level,
        'riskScore': risk_score,
        'confidenceScore': confidence,
        'contributingFactors': factors,
        'recommendations': recommendations,
        'featureImportances': importances,
    }
    if level == 'severe':
        result['alert'] = '⚠️ SEVERE: Your behavioral patterns strongly indicate digital addiction. Seek professional support.'
    elif level == 'high':
        result['alert'] = '⚠️ HIGH RISK: Significant digital addiction indicators detected. Take action now.'
    return result

if __name__ == '__main__':
    try:
        raw = sys.stdin.read()
        inp = json.loads(raw)
        print(json.dumps(predict(inp)))
    except Exception as e:
        print(json.dumps({'error': str(e)}), file=sys.stderr)
        sys.exit(1)
