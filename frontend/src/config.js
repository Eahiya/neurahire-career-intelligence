// src/config.js
const config = {
  backendURL: process.env.REACT_APP_BACKEND_URL || "https://ai-resume-analyzer-41m8.onrender.com",
  environment: process.env.REACT_APP_ENV || "development",
};

export default config;
