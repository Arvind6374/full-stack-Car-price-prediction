from flask import Flask, request, jsonify
import joblib
import pandas as pd
import json
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Load the trained model
try:
    model = joblib.load('models/car_price_model.pkl')
    print("Model loaded successfully")
except FileNotFoundError:
    print("Warning: Model file not found. Please run model_training.py first.")
    model = None

# Load unique values for dropdowns
try:
    with open('data/unique_values.json', 'r') as f:
        unique_values = json.load(f)
    print("Unique values loaded successfully")
except FileNotFoundError:
    print("Warning: unique_values.json not found. Please run model_training.py first.")
    unique_values = {
        'companies': [],
        'car_models': {},
        'fuel_types': []
    }

@app.route('/api/companies', methods=['GET'])
def get_companies():
    return jsonify(unique_values['companies'])

@app.route('/api/car_models/<company>', methods=['GET'])
def get_car_models(company):
    if company in unique_values['car_models']:
        return jsonify(unique_values['car_models'][company])
    return jsonify([])

@app.route('/api/fuel_types', methods=['GET'])
def get_fuel_types():
    return jsonify(unique_values['fuel_types'])

@app.route('/api/predict', methods=['POST'])
def predict_price():
    if model is None:
        return jsonify({
            'error': 'Model not loaded. Please train the model first.',
            'status': 'error'
        }), 500
    
    data = request.json
    
    # Create a DataFrame from the input data
    input_df = pd.DataFrame([{
        'name': data['name'],
        'company': data['company'],
        'year': data['year'],
        'kms_driven': data['kms_driven'],
        'fuel_type': data['fuel_type']
    }])
    
    # Make prediction
    try:
        prediction = model.predict(input_df)[0]
        return jsonify({
            'price': round(prediction, 2),
            'status': 'success'
        })
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)