import axios from "axios";
import { Coordinates, WeatherData } from "../types";

/**
 * Serviço de dados climáticos.
 * Consome a API do OpenWeatherMap (plano gratuito).
 * Documentação: https://openweathermap.org/current
 */
export async function fetchWeather(
  coords: Coordinates
): Promise<WeatherData> {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  // ─── Modo Mock (sem chave configurada) ───────────────────────────────────
  if (!apiKey || apiKey === "...") {
    console.warn("[Weather] Usando dados simulados (sem OPENWEATHER_API_KEY)");
    return getMockWeather(coords);
  }

  // ─── Integração Real ──────────────────────────────────────────────────────
  try {
    const url = "https://api.openweathermap.org/data/2.5/weather";
    const response = await axios.get(url, {
      params: {
        lat: coords.latitude,
        lon: coords.longitude,
        appid: apiKey,
        units: "metric",   // Celsius
        lang: "pt_br",     // Descrições em português
      },
      timeout: 5000,
    });

    const data = response.data;
    return {
      description: data.weather[0].description,
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // m/s → km/h
      cityName: data.name,
    };
  } catch (err) {
    console.error("[Weather] Erro na API, usando mock:", err);
    return getMockWeather(coords);
  }
}

/**
 * Retorna dados climáticos simulados realistas.
 * Varia de acordo com a hora do dia para maior verossimilhança.
 */
function getMockWeather(coords: Coordinates): WeatherData {
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;

  // Contexto climático baseado na hora do dia
  const scenarios = isDay
    ? [
        { description: "céu parcialmente nublado", temperature: 28, humidity: 72 },
        { description: "sol com algumas nuvens", temperature: 31, humidity: 65 },
        { description: "nublado", temperature: 26, humidity: 80 },
      ]
    : [
        { description: "noite clara", temperature: 22, humidity: 78 },
        { description: "céu encoberto", temperature: 20, humidity: 85 },
      ];

  const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];

  return {
    ...scenario,
    windSpeed: Math.floor(Math.random() * 15) + 5,
    cityName: inferCityName(coords),
  };
}

/** Infere um nome de cidade a partir das coordenadas (simplificado para o mock) */
function inferCityName(coords: Coordinates): string {
  // Recife e arredores como referência para o projeto
  if (
    coords.latitude > -8.2 &&
    coords.latitude < -7.9 &&
    coords.longitude > -35.0 &&
    coords.longitude < -34.8
  ) {
    return "Recife";
  }
  return "sua cidade";
}
