import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error
from sklearn.preprocessing import LabelEncoder
import os

# Load dataset
def load_dataset():
    csv_path = os.path.join(os.path.dirname(__file__), 'dataset.csv')
    df = pd.read_csv(csv_path)
    return df

# Train model
def train_model(df):
    # Encode meal type
    le = LabelEncoder()
    df['meal_type_encoded'] = le.fit_transform(df['meal_type'])

    # Features: expected_attendance, day_of_week, month, meal_type
    X = df[['expected_attendance', 'day_of_week', 'month', 'meal_type_encoded']]
    y = df['food_consumed']

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Train Random Forest model
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)

    return model, le, r2, mae, len(df)

# Predict
def predict(model, le, meal_type, expected_attendance, day_of_week, month):
    meal_encoded = le.transform([meal_type])[0]
    features = np.array([[expected_attendance, day_of_week, month, meal_encoded]])
    prediction = model.predict(features)[0]

    # Apply 10% safety buffer
    prediction_with_buffer = prediction * 1.10

    return round(prediction_with_buffer, 2)