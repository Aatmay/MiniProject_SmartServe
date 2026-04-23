import pandas as pd
import numpy as np
import random

random.seed(42)
np.random.seed(42)

meal_types = ['breakfast', 'lunch', 'dinner']
records = []

# Base consumption rates per person (kg)
base_rates = {
    'breakfast': 0.22,
    'lunch':     0.28,
    'dinner':    0.25,
}

# Attendance ranges per meal
attendance_ranges = {
    'breakfast': (60, 180),
    'lunch':     (80, 250),
    'dinner':    (60, 200),
}

for _ in range(5000):
    meal_type   = random.choice(meal_types)
    day_of_week = random.randint(1, 7)
    month       = random.randint(1, 12)

    # Weekend effect — less attendance on weekends
    weekend_factor = 0.75 if day_of_week in [6, 7] else 1.0

    # Seasonal effect — less in summer (May-June) and winter holidays (Dec)
    seasonal_factor = 0.85 if month in [5, 6, 12] else 1.0

    # Expected attendance
    min_att, max_att = attendance_ranges[meal_type]
    expected_attendance = random.randint(
        int(min_att * seasonal_factor),
        int(max_att * seasonal_factor)
    )

    # Actual attendance — varies from expected by -20% to +5%
    actual_factor       = random.uniform(0.80, 1.05) * weekend_factor
    actual_attendance   = max(1, int(expected_attendance * actual_factor))

    # Food prepared — slightly more than what would be consumed
    base_rate           = base_rates[meal_type]
    noise               = random.uniform(-0.02, 0.02)
    food_consumed       = round(actual_attendance * (base_rate + noise), 2)

    # Food prepared = consumed + some buffer (5% to 30% extra)
    buffer              = random.uniform(1.05, 1.30)
    food_prepared       = round(food_consumed * buffer, 2)

    records.append({
        'meal_type':           meal_type,
        'day_of_week':         day_of_week,
        'month':               month,
        'expected_attendance': expected_attendance,
        'actual_attendance':   actual_attendance,
        'food_prepared':       food_prepared,
        'food_consumed':       food_consumed,
    })

df = pd.DataFrame(records)
df.to_csv('dataset.csv', index=False)

print(f"Dataset generated successfully!")
print(f"Total records: {len(df)}")
print(f"Meal type distribution:")
print(df['meal_type'].value_counts())
print(f"\nSample data:")
print(df.head(10))
print(f"\nDataset statistics:")
print(df.describe())