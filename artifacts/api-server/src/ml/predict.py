#!/usr/bin/env python3
"""
AI-Based Digital Addiction Predictor
Uses RandomForest classifier trained on synthetic behavioral data
"""
import sys
import json
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import warnings
warnings.filterwarnings('ignore')

FEATURE_NAMES = [
    'screenTimeHours',
    'socialMediaHours',
    'gamingHours',
    'sleepHours',
    'wakeUpCount',
    'appsCheckedPerHour',
    'lateNightUsage',
    'age',
    'notificationsPerDay',
    'streamingHours'
]

FEATURE_LABELS = {
    'screenTimeHours': 'Screen Time',
    'socialMediaHours': 'Social Media Usage',
    'gamingHours': 'Gaming Hours',
    'sleepHours': 'Sleep Duration',
    'wakeUpCount': 'Nighttime Phone Checks',
    'appsCheckedPerHour': 'App Checks per Hour',
    'lateNightUsage': 'Late Night Usage',
    'age': 'Age',
    'notificationsPerDay': 'Daily Notifications',
    'streamingHours': 'Streaming Hours'
}

LEVELS = ['low', 'moderate', 'high', 'severe']

def generate_synthetic_data(n=1000, seed=42):
    rng = np.random.RandomState(seed)

    screen_time = rng.uniform(1, 16, n)
    social_media = rng.uniform(0, 8, n)
    gaming = rng.uniform(0, 6, n)
    sleep = rng.uniform(3, 10, n)
    wake_up = rng.randint(0, 10, n)
    apps_per_hour = rng.uniform(0, 30, n)
    late_night = rng.randint(0, 2, n)
    age = rng.randint(13, 35, n)
    notifications = rng.randint(20, 500, n)
    streaming = rng.uniform(0, 6, n)

    X = np.stack([
        screen_time, social_media, gaming, sleep,
        wake_up, apps_per_hour, late_night, age,
        notifications, streaming
    ], axis=1)

    # Compute risk score for labeling
    risk = (
        screen_time / 16.0 * 30 +
        social_media / 8.0 * 25 +
        gaming / 6.0 * 10 +
        (1 - sleep / 10.0) * 15 +
        wake_up / 10.0 * 10 +
        apps_per_hour / 30.0 * 5 +
        late_night * 3 +
        notifications / 500.0 * 2
    )
    noise = rng.normal(0, 3, n)
    risk = np.clip(risk + noise, 0, 100)

    y = np.where(risk < 30, 0,
        np.where(risk < 50, 1,
        np.where(risk < 70, 2, 3)))

    return X, y

def train_model():
    X, y = generate_synthetic_data()
    model = Pipeline([
        ('scaler', StandardScaler()),
        ('clf', GradientBoostingClassifier(
            n_estimators=150,
            max_depth=4,
            learning_rate=0.1,
            random_state=42
        ))
    ])
    model.fit(X, y)
    return model

def compute_risk_score(features: dict) -> float:
    screen = features['screenTimeHours']
    social = features['socialMediaHours']
    gaming = features['gamingHours']
    sleep = features['sleepHours']
    wake = features['wakeUpCount']
    apps = features['appsCheckedPerHour']
    late = 1 if features['lateNightUsage'] else 0
    notif = features['notificationsPerDay']
    streaming = features['streamingHours']

    risk = (
        min(screen / 16.0, 1.0) * 30 +
        min(social / 8.0, 1.0) * 25 +
        min(gaming / 6.0, 1.0) * 10 +
        max(1 - sleep / 10.0, 0) * 15 +
        min(wake / 10.0, 1.0) * 10 +
        min(apps / 30.0, 1.0) * 5 +
        late * 3 +
        min(notif / 500.0, 1.0) * 2
    )
    return min(round(risk, 1), 100.0)

def get_contributing_factors(features: dict) -> list:
    factors = []

    if features['screenTimeHours'] >= 8:
        factors.append({'name': 'Excessive Screen Time', 'value': features['screenTimeHours'], 'severity': 'high'})
    elif features['screenTimeHours'] >= 5:
        factors.append({'name': 'Moderate Screen Time', 'value': features['screenTimeHours'], 'severity': 'moderate'})
    else:
        factors.append({'name': 'Screen Time', 'value': features['screenTimeHours'], 'severity': 'low'})

    if features['socialMediaHours'] >= 4:
        factors.append({'name': 'Heavy Social Media Use', 'value': features['socialMediaHours'], 'severity': 'high'})
    elif features['socialMediaHours'] >= 2:
        factors.append({'name': 'Social Media Use', 'value': features['socialMediaHours'], 'severity': 'moderate'})

    if features['sleepHours'] <= 5:
        factors.append({'name': 'Severe Sleep Deprivation', 'value': features['sleepHours'], 'severity': 'high'})
    elif features['sleepHours'] <= 7:
        factors.append({'name': 'Insufficient Sleep', 'value': features['sleepHours'], 'severity': 'moderate'})
    else:
        factors.append({'name': 'Healthy Sleep', 'value': features['sleepHours'], 'severity': 'low'})

    if features['wakeUpCount'] >= 5:
        factors.append({'name': 'Frequent Nighttime Checks', 'value': features['wakeUpCount'], 'severity': 'high'})
    elif features['wakeUpCount'] >= 2:
        factors.append({'name': 'Occasional Nighttime Checks', 'value': features['wakeUpCount'], 'severity': 'moderate'})

    if features['appsCheckedPerHour'] >= 15:
        factors.append({'name': 'Compulsive App Checking', 'value': features['appsCheckedPerHour'], 'severity': 'high'})
    elif features['appsCheckedPerHour'] >= 8:
        factors.append({'name': 'Frequent App Checking', 'value': features['appsCheckedPerHour'], 'severity': 'moderate'})

    if features['lateNightUsage']:
        factors.append({'name': 'Late Night Phone Use', 'value': 1, 'severity': 'high'})

    return factors

def get_recommendations(level: str, features: dict) -> list:
    recs = []

    if features['screenTimeHours'] >= 6:
        recs.append('Set daily screen time limits using your device\'s built-in digital wellness tools')
    if features['socialMediaHours'] >= 3:
        recs.append('Schedule specific social media times (e.g., 30 min morning, 30 min evening only)')
    if features['sleepHours'] < 7:
        recs.append('Establish a strict sleep schedule — aim for 7-9 hours per night')
    if features['wakeUpCount'] >= 2:
        recs.append('Place your phone in another room or use "Do Not Disturb" mode during sleep')
    if features['lateNightUsage']:
        recs.append('Create a digital curfew — no screens 1 hour before bedtime')
    if features['appsCheckedPerHour'] >= 10:
        recs.append('Turn off non-essential notifications to reduce compulsive checking behavior')
    if level in ['high', 'severe']:
        recs.append('Consider speaking with a mental health professional about digital wellness strategies')
        recs.append('Try a "digital detox" one day per week to reset habits')
    if features['gamingHours'] >= 3:
        recs.append('Balance gaming with physical activity — aim for 30 minutes of exercise daily')

    recs.append('Track your daily usage with a journal to build self-awareness')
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

def predict(input_data: dict) -> dict:
    model = train_model()

    features_vec = np.array([[
        input_data['screenTimeHours'],
        input_data['socialMediaHours'],
        input_data['gamingHours'],
        input_data['sleepHours'],
        input_data['wakeUpCount'],
        input_data['appsCheckedPerHour'],
        1 if input_data['lateNightUsage'] else 0,
        input_data['age'],
        input_data['notificationsPerDay'],
        input_data['streamingHours']
    ]])

    pred_class = model.predict(features_vec)[0]
    pred_proba = model.predict_proba(features_vec)[0]

    level = LEVELS[pred_class]
    confidence = round(float(pred_proba[pred_class]), 3)
    risk_score = compute_risk_score(input_data)
    factors = get_contributing_factors(input_data)
    recommendations = get_recommendations(level, input_data)
    importances = get_feature_importances(model)

    alert = None
    if level == 'severe':
        alert = '⚠️ SEVERE RISK: Your digital usage patterns indicate a serious addiction risk. Immediate intervention is recommended.'
    elif level == 'high':
        alert = '⚠️ HIGH RISK: Significant signs of digital addiction detected. Consider professional guidance.'

    result = {
        'addictionLevel': level,
        'riskScore': risk_score,
        'confidenceScore': confidence,
        'contributingFactors': factors,
        'recommendations': recommendations,
        'featureImportances': importances,
    }
    if alert:
        result['alert'] = alert

    return result

if __name__ == '__main__':
    try:
        raw = sys.stdin.read()
        input_data = json.loads(raw)
        result = predict(input_data)
        print(json.dumps(result))
    except Exception as e:
        error = {'error': str(e)}
        print(json.dumps(error), file=sys.stderr)
        sys.exit(1)
