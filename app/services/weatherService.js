// services/weatherService.js

const WEATHER_API_KEY = 'YOUR_OPENWEATHER_API_KEY'; // À configurer dans vos variables d'environnement
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Obtenir les coordonnées à partir d'une adresse
export const getCoordinatesFromAddress = async (address) => {
  try {
    const geocodingUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(address)}&limit=1&appid=${WEATHER_API_KEY}`;
    
    const response = await fetch(geocodingUrl);
    const data = await response.json();
    
    if (data.length > 0) {
      return {
        lat: data[0].lat,
        lon: data[0].lon,
        name: data[0].name,
        country: data[0].country
      };
    }
    
    throw new Error('Adresse introuvable');
  } catch (error) {
    console.error('Erreur géocodage:', error);
    throw error;
  }
};

// Obtenir la météo actuelle
export const getCurrentWeather = async (lat, lon) => {
  try {
    const weatherUrl = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=fr`;
    
    const response = await fetch(weatherUrl);
    const data = await response.json();
    
    if (response.ok) {
      return {
        temp: Math.round(data.main.temp),
        condition: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // Conversion m/s vers km/h
        visibility: data.visibility / 1000, // Conversion m vers km
        pressure: data.main.pressure,
        feelsLike: Math.round(data.main.feels_like),
        sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('fr-CA', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('fr-CA', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        icon: data.weather[0].icon
      };
    }
    
    throw new Error('Erreur API météo');
  } catch (error) {
    console.error('Erreur météo:', error);
    throw error;
  }
};

// Obtenir les prévisions pour une date spécifique
export const getWeatherForecast = async (lat, lon, targetDate) => {
  try {
    const forecastUrl = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=fr`;
    
    const response = await fetch(forecastUrl);
    const data = await response.json();
    
    if (response.ok) {
      // Filtrer les prévisions pour la date cible
      const targetDateString = new Date(targetDate).toISOString().split('T')[0];
      const dayForecasts = data.list.filter(item => {
        const itemDate = new Date(item.dt * 1000).toISOString().split('T')[0];
        return itemDate === targetDateString;
      });
      
      if (dayForecasts.length > 0) {
        // Prendre la prévision du milieu de journée (vers 12h)
        const middayForecast = dayForecasts.find(item => {
          const hour = new Date(item.dt * 1000).getHours();
          return hour >= 11 && hour <= 14;
        }) || dayForecasts[0];
        
        // Calculer la probabilité de pluie
        const rainChance = Math.max(...dayForecasts.map(item => 
          item.pop ? Math.round(item.pop * 100) : 0
        ));
        
        return {
          temp: Math.round(middayForecast.main.temp),
          condition: middayForecast.weather[0].description,
          humidity: middayForecast.main.humidity,
          windSpeed: Math.round(middayForecast.wind.speed * 3.6),
          rainChance: rainChance,
          feelsLike: Math.round(middayForecast.main.feels_like),
          icon: middayForecast.weather[0].icon,
          // Pour les prévisions, on utilise des heures standard de lever/coucher
          sunrise: '6:30', // À ajuster selon la saison/localisation
          sunset: '20:30'
        };
      }
    }
    
    throw new Error('Aucune prévision disponible pour cette date');
  } catch (error) {
    console.error('Erreur prévision météo:', error);
    throw error;
  }
};

// Obtenir la météo pour une call sheet
export const getWeatherForCallSheet = async (address, date) => {
  try {
    // 1. Obtenir les coordonnées de l'adresse
    const coordinates = await getCoordinatesFromAddress(address);
    
    // 2. Vérifier si c'est pour aujourd'hui ou une date future
    const today = new Date().toISOString().split('T')[0];
    const targetDate = new Date(date).toISOString().split('T')[0];
    
    let weatherData;
    
    if (targetDate === today) {
      // Météo actuelle
      weatherData = await getCurrentWeather(coordinates.lat, coordinates.lon);
    } else {
      // Prévisions
      weatherData = await getWeatherForecast(coordinates.lat, coordinates.lon, date);
    }
    
    return {
      ...weatherData,
      location: coordinates.name,
      country: coordinates.country,
      coordinates: {
        lat: coordinates.lat,
        lon: coordinates.lon
      }
    };
    
  } catch (error) {
    console.error('Erreur service météo complet:', error);
    
    // Retourner des données par défaut en cas d'erreur
    return {
      temp: null,
      condition: 'Données indisponibles',
      humidity: 0,
      windSpeed: 0,
      rainChance: 0,
      sunrise: '6:30',
      sunset: '20:30',
      icon: '01d',
      error: true,
      errorMessage: error.message
    };
  }
};

// Traduire les conditions météo en français
export const translateWeatherCondition = (condition) => {
  const translations = {
    'clear sky': 'Ciel dégagé',
    'few clouds': 'Quelques nuages',
    'scattered clouds': 'Nuages épars',
    'broken clouds': 'Nuages fragmentés',
    'shower rain': 'Averses',
    'rain': 'Pluie',
    'thunderstorm': 'Orage',
    'snow': 'Neige',
    'mist': 'Brume',
    'fog': 'Brouillard',
    'overcast clouds': 'Très nuageux'
  };
  
  return translations[condition.toLowerCase()] || condition;
};

// Hook personnalisé pour utiliser le service météo
import { useState, useEffect } from 'react';

export const useWeather = (address, date) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const fetchWeather = async () => {
    if (!address || !date) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const weatherData = await getWeatherForCallSheet(address, date);
      setWeather(weatherData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchWeather();
  }, [address, date]);
  
  return {
    weather,
    loading,
    error,
    refetch: fetchWeather
  };
};