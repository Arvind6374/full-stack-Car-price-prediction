import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import json
import os

# Create directories if they don't exist
os.makedirs('models', exist_ok=True)
os.makedirs('data', exist_ok=True)

# Load and clean the data
def load_and_clean_data():
    try:
        # Try to load the cleaned data first
        car_data = pd.read_csv('data/cleaned_car_data.csv')
    except FileNotFoundError:
        try:
            # Fallback to the quikr data
            car_data = pd.read_csv('data/quikr_car.csv')
        except FileNotFoundError:
            print("Error: No data file found. Please ensure either cleaned_car_data.csv or quikr_car.csv exists in the data directory.")
            return None
    
    # Remove any rows with missing values
    car_data = car_data.dropna()
    
    # Clean up the Price column - remove commas, currency symbols, and convert to numeric
    car_data['Price'] = car_data['Price'].astype(str).str.replace(',', '').str.replace('₹', '').str.replace('Ask For Price', '0')
    car_data['Price'] = pd.to_numeric(car_data['Price'], errors='coerce')
    
    # Clean up kms_driven column
    car_data['kms_driven'] = car_data['kms_driven'].astype(str).str.replace(',', '').str.replace(' kms', '').str.replace('kms', '')
    car_data['kms_driven'] = pd.to_numeric(car_data['kms_driven'], errors='coerce')
    
    # Drop rows with invalid prices or kms_driven
    car_data = car_data.dropna(subset=['Price', 'kms_driven'])
    
    # Remove outliers (optional but recommended)
    # Remove cars with price less than 10000 or more than 10000000
    car_data = car_data[(car_data['Price'] > 10000) & (car_data['Price'] < 10000000)]
    
    # Remove cars with kms_driven less than 0 or more than 1000000
    car_data = car_data[(car_data['kms_driven'] >= 0) & (car_data['kms_driven'] < 1000000)]
    
    # Remove cars with year less than 1990 or more than current year
    current_year = pd.Timestamp.now().year
    car_data = car_data[(car_data['year'] >= 1990) & (car_data['year'] <= current_year)]
    
    return car_data

# Train the model
def train_model():
    car_data = load_and_clean_data()
    
    if car_data is None or car_data.empty:
        print("Error: No valid data available for training.")
        return None
    
    print(f"Training model with {len(car_data)} samples...")
    
    # Extract features and target
    X = car_data[['name', 'company', 'year', 'kms_driven', 'fuel_type']]
    y = car_data['Price']
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Create preprocessing pipeline
    categorical_features = ['name', 'company', 'fuel_type']
    numeric_features = ['year', 'kms_driven']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])
    
    # Create the model pipeline
    model = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1))
    ])
    
    # Train the model
    print("Training model...")
    model.fit(X_train, y_train)
    
    # Evaluate the model
    print("Evaluating model...")
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"Mean Absolute Error: {mae:.2f}")
    print(f"R² Score: {r2:.4f}")
    
    # Save the model
    print("Saving model...")
    joblib.dump(model, 'models/car_price_model.pkl')
    
    # Save unique values for dropdowns
    print("Saving unique values...")
    unique_values = {
        'companies': sorted(car_data['company'].unique().tolist()),
        'car_models': {company: sorted(car_data[car_data['company'] == company]['name'].unique().tolist()) 
                      for company in car_data['company'].unique()},
        'fuel_types': sorted(car_data['fuel_type'].unique().tolist())
    }
    
    with open('data/unique_values.json', 'w') as f:
        json.dump(unique_values, f)
    
    print("Model training completed successfully!")
    return model

if __name__ == "__main__":
    train_model()