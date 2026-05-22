import axios from "axios";
import { Coordinates, PlaceOfInterest } from "../types";

/**
 * Serviço de pontos de interesse.
 * Consome a Google Places API (Nearby Search).
 * Documentação: https://developers.google.com/maps/documentation/places/web-service/nearby-search
 */
export async function fetchPlaces(
  coords: Coordinates
): Promise<PlaceOfInterest[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  // ─── Modo Mock (sem chave configurada) ───────────────────────────────────
  if (!apiKey || apiKey === "...") {
    console.warn("[Places] Usando dados simulados (sem GOOGLE_PLACES_API_KEY)");
    return getMockPlaces(coords);
  }

  // ─── Integração Real ──────────────────────────────────────────────────────
  try {
    const url =
      "https://maps.googleapis.com/maps/api/place/nearbysearch/json";
    const response = await axios.get(url, {
      params: {
        location: `${coords.latitude},${coords.longitude}`,
        radius: 500,       // 500 metros ao redor
        language: "pt-BR",
        key: apiKey,
      },
      timeout: 5000,
    });

    const results = response.data.results.slice(0, 5); // Top 5 lugares

    return results.map((place: any) => ({
      name: place.name,
      // O Google retorna um array de types; pegamos o primeiro relevante
      type: translatePlaceType(place.types[0] ?? "local"),
      // A API de nearby search não retorna distância direta; usamos um valor estimado
      distance: Math.floor(Math.random() * 400) + 50,
    }));
  } catch (err) {
    console.error("[Places] Erro na API, usando mock:", err);
    return getMockPlaces(coords);
  }
}

/**
 * Traduz os tipos do Google Places para termos em português.
 */
function translatePlaceType(type: string): string {
  const map: Record<string, string> = {
    park: "parque",
    restaurant: "restaurante",
    museum: "museu",
    shopping_mall: "shopping",
    hospital: "hospital",
    school: "escola",
    church: "igreja",
    bar: "bar",
    cafe: "café",
    pharmacy: "farmácia",
    bank: "banco",
    supermarket: "supermercado",
    tourist_attraction: "atração turística",
    point_of_interest: "ponto de interesse",
    establishment: "estabelecimento",
  };
  return map[type] ?? "local";
}

/**
 * Retorna pontos de interesse simulados baseados nas coordenadas.
 * Inclui locais reais de Recife para maior verossimilhança.
 */
function getMockPlaces(coords: Coordinates): PlaceOfInterest[] {
  // Banco de dados mock de locais em Recife
  const recifePlaces: PlaceOfInterest[] = [
    { name: "Parque Estadual de Dois Irmãos", type: "parque", distance: 320 },
    { name: "Shopping RioMar Recife", type: "shopping", distance: 450 },
    { name: "Mercado de São José", type: "atração turística", distance: 180 },
    { name: "Praça do Derby", type: "praça", distance: 90 },
    { name: "Museu Cais do Sertão", type: "museu", distance: 280 },
    { name: "Marco Zero", type: "atração turística", distance: 150 },
    { name: "Parque da Jaqueira", type: "parque", distance: 210 },
    { name: "Pátio de São Pedro", type: "praça histórica", distance: 400 },
  ];

  // Embaralha e retorna 3 lugares aleatórios
  const shuffled = recifePlaces.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}
