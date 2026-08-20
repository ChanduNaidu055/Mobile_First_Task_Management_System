const axios = require('axios');
const getWeatherByCity = async (city) => {
  if (!city || !process.env.OPENWEATHER_API_KEY) return null;

  try {
    const { data } = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: city,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric',
      },
      timeout: 5000,
    });

    return {
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather?.[0]?.description || '',
      icon: data.weather?.[0]?.icon || '',
      cityName: data.name,
    };
  } catch (error) {
    console.error(`Failed to fetch weather for "${city}":`, error.message);
    return null;
  }
};

module.exports = { getWeatherByCity };
