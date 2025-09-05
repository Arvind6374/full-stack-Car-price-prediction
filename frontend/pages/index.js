import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import ParticlesBackground from '../components/ParticlesBackground';
import GlassCard from '../components/GlassCard';
import AnimatedText from '../components/AnimatedText';
import CarModelViewer from '../components/CarModelViewer';
import { apiService } from '../lib/api';

export default function Home() {
  const [company, setCompany] = useState('');
  const [carModel, setCarModel] = useState('');
  const [year, setYear] = useState(2020);
  const [kmsDriven, setKmsDriven] = useState(0);
  const [fuelType, setFuelType] = useState('');
  const [predictedPrice, setPredictedPrice] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [carModels, setCarModels] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch initial data
    const fetchData = async () => {
      try {
        const [companiesData, fuelTypesData] = await Promise.all([
          apiService.getCompanies(),
          apiService.getFuelTypes()
        ]);
        setCompanies(companiesData);
        setFuelTypes(fuelTypesData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load initial data');
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    // Fetch car models when company changes
    if (company) {
      const fetchCarModels = async () => {
        try {
          const modelsData = await apiService.getCarModels(company);
          setCarModels(modelsData);
          setCarModel(''); // Reset car model when company changes
        } catch (err) {
          console.error('Error fetching car models:', err);
        }
      };

      fetchCarModels();
    }
  }, [company]);

  const handlePredictPrice = async () => {
    if (!company || !carModel || !fuelType) {
      setError('Please fill all fields');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const response = await apiService.predictPrice({
        name: carModel,
        company,
        year,
        kms_driven: kmsDriven,
        fuel_type: fuelType,
      });
      
      if (response.status === 'success') {
        setPredictedPrice(response.price);
      } else {
        setError(response.error || 'Error predicting price');
      }
    } catch (err) {
      console.error('Error predicting price:', err);
      setError('Error predicting price');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white overflow-hidden">
      <Head>
        <title>Car Price Prediction</title>
        <meta name="description" content="Predict car prices with 3D visualization" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Particle Background */}
      <ParticlesBackground />

      <div className="relative z-10 container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <AnimatedText 
            text="Car Price Prediction" 
            className="text-4xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500"
          />
          <AnimatedText 
            text="Experience the future of car valuation with our 3D interactive platform" 
            className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto"
            delay={0.5}
          />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* 3D Visualization */}
          <motion.div 
            className="h-96 md:h-[500px] rounded-2xl overflow-hidden"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <CarModelViewer carModel="/models/car.glb" />
          </motion.div>

          {/* Prediction Form */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <GlassCard className="p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6">Predict Car Price</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company</label>
                  <select 
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a company</option>
                    {companies.map(comp => (
                      <option key={comp} value={comp}>{comp}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Car Model</label>
                  <select 
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!company}
                  >
                    <option value="">Select a model</option>
                    {carModels.map(model => (
                      <option key={model} value={model}>{model}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Year</label>
                  <input 
                    type="number" 
                    min="1990" 
                    max="2023"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value))}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Kilometers Driven</label>
                  <input 
                    type="number" 
                    min="0"
                    value={kmsDriven}
                    onChange={(e) => setKmsDriven(parseInt(e.target.value))}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Fuel Type</label>
                  <select 
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select fuel type</option>
                    {fuelTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {error && (
                  <div className="text-red-400 text-sm">{error}</div>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePredictPrice}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium py-3 rounded-lg mt-4 disabled:opacity-50"
                >
                  {isLoading ? 'Predicting...' : 'Predict Price'}
                </motion.button>
              </div>

              {predictedPrice !== null && (
                <motion.div 
                  className="mt-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="text-xl font-bold text-green-400 mb-2">Predicted Price</h3>
                  <p className="text-3xl font-bold">₹{predictedPrice.toLocaleString('en-IN')}</p>
                </motion.div>
              )}
            </GlassCard>
          </motion.div>
        </div>

        {/* Features Section */}
        <motion.div 
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <GlassCard className="p-6 text-center">
            <div className="text-3xl mb-4">🚗</div>
            <h3 className="text-xl font-bold mb-2">3D Visualization</h3>
            <p className="text-gray-300">Interactive 3D car models for immersive experience</p>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="text-xl font-bold mb-2">AI-Powered</h3>
            <p className="text-gray-300">Advanced machine learning for accurate predictions</p>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-3xl mb-4">📱</div>
            <h3 className="text-xl font-bold mb-2">Responsive Design</h3>
            <p className="text-gray-300">Optimized for all devices and screen sizes</p>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}