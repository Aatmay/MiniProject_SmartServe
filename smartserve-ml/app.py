from flask import Flask, request, jsonify
from flask_cors import CORS
from model import load_dataset, train_model, predict
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load and train model on startup
print("Loading dataset and training Random Forest model...")
df = load_dataset()
model, label_encoder, r2, mae, dataset_size = train_model(df)
print(f"Model trained successfully!")
print(f"Dataset size: {dataset_size} records")
print(f"R² Score: {r2:.4f}")
print(f"MAE: {mae:.4f} kg")

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'SmartServe ML API is running',
        'model': 'Random Forest Regressor',
        'dataset_size': dataset_size,
        'r2_score': round(r2, 4),
        'mae_kg': round(mae, 4)
    })

@app.route('/predict', methods=['POST'])
def make_prediction():
    try:
        data = request.get_json()

        meal_type          = data.get('meal_type', 'lunch')
        expected_attendance = int(data.get('expected_attendance', 100))
        date_str           = data.get('date', str(datetime.now().date()))

        # Extract day of week and month from date
        date_obj    = datetime.strptime(date_str, '%Y-%m-%d')
        day_of_week = date_obj.weekday() + 1  # 1=Monday, 7=Sunday
        month       = date_obj.month

        # Get prediction from ML model
        predicted_quantity = predict(
            model,
            label_encoder,
            meal_type,
            expected_attendance,
            day_of_week,
            month
        )

        # Determine confidence based on R² score
        if r2 >= 0.90:
            confidence = 'high'
        elif r2 >= 0.75:
            confidence = 'medium'
        else:
            confidence = 'low'

        return jsonify({
            'success': True,
            'predicted_quantity': predicted_quantity,
            'confidence': confidence,
            'r2_score': round(r2, 4),
            'mae_kg': round(mae, 4),
            'dataset_size': dataset_size,
            'model': 'Random Forest Regressor',
            'features_used': ['expected_attendance', 'day_of_week', 'month', 'meal_type'],
            'day_of_week': day_of_week,
            'month': month,
            'reason': f"Random Forest model trained on {dataset_size} canteen records. R² accuracy: {round(r2*100, 1)}%. MAE: {round(mae, 2)}kg. Predicted {predicted_quantity}kg for {expected_attendance} people ({meal_type}) with 10% safety buffer."
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    return jsonify({
        'model_type': 'Random Forest Regressor',
        'n_estimators': 100,
        'dataset_size': dataset_size,
        'r2_score': round(r2, 4),
        'mae_kg': round(mae, 4),
        'features': ['expected_attendance', 'day_of_week', 'month', 'meal_type'],
        'target': 'food_consumed (kg)',
        'safety_buffer': '10%',
        'meal_types': ['breakfast', 'lunch', 'dinner']
    })

if __name__ == '__main__':
    app.run(port=8000, debug=True)