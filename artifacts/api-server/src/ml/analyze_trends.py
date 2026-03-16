#!/usr/bin/env python3
"""
Time-series trend analysis and forecasting for digital addiction risk
"""
import sys
import json
import numpy as np
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

def moving_average(data, window=3):
    if len(data) < window:
        return data
    result = []
    for i in range(len(data)):
        start = max(0, i - window + 1)
        result.append(float(np.mean(data[start:i+1])))
    return result

def compute_risk_from_day(day: dict) -> float:
    screen = day.get('screenTimeHours', 0)
    social = day.get('socialMediaHours', 0)
    sleep = day.get('sleepHours', 8)

    risk = (
        min(screen / 16.0, 1.0) * 40 +
        min(social / 8.0, 1.0) * 35 +
        max(1 - sleep / 10.0, 0) * 25
    )
    return round(min(risk, 100.0), 1)

def linear_regression(x, y):
    n = len(x)
    if n < 2:
        return 0.0, float(y[0]) if y else 0.0
    x_arr = np.array(x, dtype=float)
    y_arr = np.array(y, dtype=float)
    x_mean = np.mean(x_arr)
    y_mean = np.mean(y_arr)
    num = np.sum((x_arr - x_mean) * (y_arr - y_mean))
    den = np.sum((x_arr - x_mean) ** 2)
    slope = num / den if den != 0 else 0.0
    intercept = y_mean - slope * x_mean
    return float(slope), float(intercept)

def forecast_next_days(dates, risk_scores, n_days=7):
    x = list(range(len(risk_scores)))
    slope, intercept = linear_regression(x, risk_scores)

    std_dev = float(np.std(risk_scores)) if len(risk_scores) > 1 else 5.0

    try:
        last_date = datetime.fromisoformat(dates[-1])
    except Exception:
        last_date = datetime.now()

    forecast = []
    for i in range(1, n_days + 1):
        future_x = len(risk_scores) - 1 + i
        pred = intercept + slope * future_x
        pred = float(np.clip(pred, 0, 100))
        future_date = last_date + timedelta(days=i)
        forecast.append({
            'date': future_date.strftime('%Y-%m-%d'),
            'predictedRiskScore': round(pred, 1),
            'lower': round(max(pred - std_dev * 1.5, 0), 1),
            'upper': round(min(pred + std_dev * 1.5, 100), 1)
        })
    return forecast

def classify_trend(slope: float) -> str:
    if slope < -1.0:
        return 'improving'
    elif slope > 1.0:
        return 'worsening'
    else:
        return 'stable'

def generate_insights(weekly_data: list, trend: str, avg: dict) -> list:
    insights = []

    if trend == 'worsening':
        insights.append('Your digital usage has been increasing over the past week — this trend requires attention.')
    elif trend == 'improving':
        insights.append('Great progress! Your digital usage patterns are showing improvement.')
    else:
        insights.append('Your usage patterns have remained consistent. Focus on gradual reduction.')

    if avg['screenTimeHours'] > 8:
        insights.append(f'You averaged {avg["screenTimeHours"]:.1f} hours of screen time daily — significantly above healthy levels.')
    elif avg['screenTimeHours'] > 5:
        insights.append(f'Daily screen time averaged {avg["screenTimeHours"]:.1f} hours. Aim to reduce to under 4 hours.')

    if avg['socialMediaHours'] > 3:
        insights.append(f'Social media consumed {avg["socialMediaHours"]:.1f} hours/day on average — consider setting app timers.')

    if avg['sleepHours'] < 6.5:
        insights.append(f'Average sleep of {avg["sleepHours"]:.1f} hours is below recommended levels. Phone use before bed may be contributing.')
    elif avg['sleepHours'] >= 7.5:
        insights.append(f'Good sleep hygiene with {avg["sleepHours"]:.1f} hours average — this is helping your overall wellbeing.')

    risk_values = [d.get('riskScore', compute_risk_from_day(d)) for d in weekly_data]
    if max(risk_values) - min(risk_values) > 20:
        insights.append('High variability in your risk score suggests inconsistent usage habits — try building more routine.')

    return insights[:5]

def analyze(input_data: dict) -> dict:
    weekly_data = input_data.get('weeklyData', [])
    if not weekly_data:
        raise ValueError('No weekly data provided')

    for day in weekly_data:
        if 'riskScore' not in day or day['riskScore'] is None:
            day['riskScore'] = compute_risk_from_day(day)

    dates = [d['date'] for d in weekly_data]
    risk_scores = [d['riskScore'] for d in weekly_data]
    screen_times = [d['screenTimeHours'] for d in weekly_data]
    social_times = [d['socialMediaHours'] for d in weekly_data]
    sleep_times = [d['sleepHours'] for d in weekly_data]

    x = list(range(len(risk_scores)))
    slope, _ = linear_regression(x, risk_scores)
    trend = classify_trend(slope)

    forecast = forecast_next_days(dates, risk_scores, n_days=7)

    weekly_avg = {
        'screenTimeHours': round(float(np.mean(screen_times)), 2),
        'socialMediaHours': round(float(np.mean(social_times)), 2),
        'sleepHours': round(float(np.mean(sleep_times)), 2),
        'riskScore': round(float(np.mean(risk_scores)), 2),
    }

    insights = generate_insights(weekly_data, trend, weekly_avg)

    return {
        'trend': trend,
        'forecastedRisk': forecast,
        'weeklyAverage': weekly_avg,
        'insights': insights
    }

if __name__ == '__main__':
    try:
        raw = sys.stdin.read()
        input_data = json.loads(raw)
        result = analyze(input_data)
        print(json.dumps(result))
    except Exception as e:
        error = {'error': str(e)}
        print(json.dumps(error), file=sys.stderr)
        sys.exit(1)
