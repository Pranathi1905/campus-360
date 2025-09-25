// API Configuration
export const API_CONFIG = {
  // For local development
  LOCAL_API_URL: 'http://localhost:5000',
  
  // For production/Vercel deployment
  PRODUCTION_API_URL: 'https://your-backend-name.vercel.app',
  
  // Current API URL (change this based on your deployment)
  CURRENT_API_URL: 'http://localhost:5000'
};

export const getApiUrl = () => {
  // You can change this to switch between local and production
  return API_CONFIG.CURRENT_API_URL;
};
