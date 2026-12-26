export type Place = {
  id: string;
  kind: "ciudad" | "pais";
  name: string;
  country: string;
  label: string;
  lat: number;
  lng: number;
};

// [ciudad, país, latitud, longitud]. La primera ciudad de cada país sirve de referencia para el país.
const RAW: ReadonlyArray<readonly [string, string, number, number]> = [
  ["Madrid", "España", 40.4168, -3.7038],
  ["Barcelona", "España", 41.3874, 2.1686],
  ["Valencia", "España", 39.4699, -0.3763],
  ["Sevilla", "España", 37.3891, -5.9845],
  ["Málaga", "España", 36.7213, -4.4214],
  ["Bilbao", "España", 43.263, -2.935],
  ["Zaragoza", "España", 41.6488, -0.8891],
  ["Palma de Mallorca", "España", 39.5696, 2.6502],
  ["Las Palmas de Gran Canaria", "España", 28.1235, -15.4363],
  ["Lisboa", "Portugal", 38.7223, -9.1393],
  ["Oporto", "Portugal", 41.1579, -8.6291],
  ["París", "Francia", 48.8566, 2.3522],
  ["Lyon", "Francia", 45.764, 4.8357],
  ["Marsella", "Francia", 43.2965, 5.3698],
  ["Londres", "Reino Unido", 51.5072, -0.1276],
  ["Mánchester", "Reino Unido", 53.4808, -2.2426],
  ["Edimburgo", "Reino Unido", 55.9533, -3.1883],
  ["Dublín", "Irlanda", 53.3498, -6.2603],
  ["Berlín", "Alemania", 52.52, 13.405],
  ["Múnich", "Alemania", 48.1351, 11.582],
  ["Hamburgo", "Alemania", 53.5511, 9.9937],
  ["Fráncfort", "Alemania", 50.1109, 8.6821],
  ["Roma", "Italia", 41.9028, 12.4964],
  ["Milán", "Italia", 45.4642, 9.19],
  ["Nápoles", "Italia", 40.8518, 14.2681],
  ["Ámsterdam", "Países Bajos", 52.3676, 4.9041],
  ["Bruselas", "Bélgica", 50.8503, 4.3517],
  ["Zúrich", "Suiza", 47.3769, 8.5417],
  ["Ginebra", "Suiza", 46.2044, 6.1432],
  ["Viena", "Austria", 48.2082, 16.3738],
  ["Praga", "República Checa", 50.0755, 14.4378],
  ["Varsovia", "Polonia", 52.2297, 21.0122],
  ["Budapest", "Hungría", 47.4979, 19.0402],
  ["Bucarest", "Rumanía", 44.4268, 26.1025],
  ["Atenas", "Grecia", 37.9838, 23.7275],
  ["Estocolmo", "Suecia", 59.3293, 18.0686],
  ["Oslo", "Noruega", 59.9139, 10.7522],
  ["Copenhague", "Dinamarca", 55.6761, 12.5683],
  ["Helsinki", "Finlandia", 60.1699, 24.9384],
  ["Kiev", "Ucrania", 50.4501, 30.5234],
  ["Estambul", "Turquía", 41.0082, 28.9784],
  ["Ankara", "Turquía", 39.9334, 32.8597],
  ["Moscú", "Rusia", 55.7558, 37.6173],
  ["Rabat", "Marruecos", 34.0209, -6.8416],
  ["Casablanca", "Marruecos", 33.5731, -7.5898],
  ["Marrakech", "Marruecos", 31.6295, -7.9811],
  ["Tánger", "Marruecos", 35.7595, -5.834],
  ["Argel", "Argelia", 36.7538, 3.0588],
  ["Orán", "Argelia", 35.6971, -0.6308],
  ["Túnez", "Túnez", 36.8065, 10.1815],
  ["El Cairo", "Egipto", 30.0444, 31.2357],
  ["Lagos", "Nigeria", 6.5244, 3.3792],
  ["Dakar", "Senegal", 14.7167, -17.4677],
  ["Abiyán", "Costa de Marfil", 5.36, -4.0083],
  ["Acra", "Ghana", 5.6037, -0.187],
  ["Nairobi", "Kenia", -1.2921, 36.8219],
  ["Adís Abeba", "Etiopía", 9.03, 38.74],
  ["Johannesburgo", "Sudáfrica", -26.2041, 28.0473],
  ["Ciudad del Cabo", "Sudáfrica", -33.9249, 18.4241],
  ["Dubái", "Emiratos Árabes Unidos", 25.2048, 55.2708],
  ["Abu Dabi", "Emiratos Árabes Unidos", 24.4539, 54.3773],
  ["Riad", "Arabia Saudí", 24.7136, 46.6753],
  ["Doha", "Catar", 25.2854, 51.531],
  ["Tel Aviv", "Israel", 32.0853, 34.7818],
  ["Nueva Delhi", "India", 28.6139, 77.209],
  ["Bombay", "India", 19.076, 72.8777],
  ["Bangalore", "India", 12.9716, 77.5946],
  ["Karachi", "Pakistán", 24.8607, 67.0011],
  ["Daca", "Bangladés", 23.8103, 90.4125],
  ["Bangkok", "Tailandia", 13.7563, 100.5018],
  ["Singapur", "Singapur", 1.3521, 103.8198],
  ["Kuala Lumpur", "Malasia", 3.139, 101.6869],
  ["Yakarta", "Indonesia", -6.2088, 106.8456],
  ["Manila", "Filipinas", 14.5995, 120.9842],
  ["Ho Chi Minh", "Vietnam", 10.8231, 106.6297],
  ["Pekín", "China", 39.9042, 116.4074],
  ["Shanghái", "China", 31.2304, 121.4737],
  ["Hong Kong", "China", 22.3193, 114.1694],
  ["Seúl", "Corea del Sur", 37.5665, 126.978],
  ["Tokio", "Japón", 35.6762, 139.6503],
  ["Osaka", "Japón", 34.6937, 135.5023],
  ["Sídney", "Australia", -33.8688, 151.2093],
  ["Melbourne", "Australia", -37.8136, 144.9631],
  ["Auckland", "Nueva Zelanda", -36.8509, 174.7645],
  ["Nueva York", "Estados Unidos", 40.7128, -74.006],
  ["Los Ángeles", "Estados Unidos", 34.0522, -118.2437],
  ["Chicago", "Estados Unidos", 41.8781, -87.6298],
  ["Miami", "Estados Unidos", 25.7617, -80.1918],
  ["Houston", "Estados Unidos", 29.7604, -95.3698],
  ["San Francisco", "Estados Unidos", 37.7749, -122.4194],
  ["Washington D. C.", "Estados Unidos", 38.9072, -77.0369],
  ["Toronto", "Canadá", 43.6532, -79.3832],
  ["Montreal", "Canadá", 45.5019, -73.5674],
  ["Vancouver", "Canadá", 49.2827, -123.1207],
  ["Ciudad de México", "México", 19.4326, -99.1332],
  ["Guadalajara", "México", 20.6597, -103.3496],
  ["Monterrey", "México", 25.6866, -100.3161],
  ["Ciudad de Guatemala", "Guatemala", 14.6349, -90.5069],
  ["San José", "Costa Rica", 9.9281, -84.0907],
  ["Ciudad de Panamá", "Panamá", 8.9824, -79.5199],
  ["La Habana", "Cuba", 23.1136, -82.3666],
  ["Santo Domingo", "República Dominicana", 18.4861, -69.9312],
  ["San Juan", "Puerto Rico", 18.4655, -66.1057],
  ["Bogotá", "Colombia", 4.711, -74.0721],
  ["Medellín", "Colombia", 6.2442, -75.5812],
  ["Caracas", "Venezuela", 10.4806, -66.9036],
  ["Quito", "Ecuador", -0.1807, -78.4678],
  ["Guayaquil", "Ecuador", -2.1709, -79.9224],
  ["Lima", "Perú", -12.0464, -77.0428],
  ["La Paz", "Bolivia", -16.4897, -68.1193],
  ["Santiago", "Chile", -33.4489, -70.6693],
  ["Buenos Aires", "Argentina", -34.6037, -58.3816],
  ["Córdoba", "Argentina", -31.4201, -64.1888],
  ["Montevideo", "Uruguay", -34.9011, -56.1645],
  ["Asunción", "Paraguay", -25.2637, -57.5759],
  ["São Paulo", "Brasil", -23.5505, -46.6333],
  ["Río de Janeiro", "Brasil", -22.9068, -43.1729],
  ["Brasilia", "Brasil", -15.7939, -47.8828],
];

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function slug(value: string): string {
  return normalizeText(value).replace(/[^a-z0-9]+/g, "-");
}

export const CITIES: Place[] = RAW.map(([name, country, lat, lng]) => ({
  id: `ciudad-${slug(name)}-${slug(country)}`,
  kind: "ciudad",
  name,
  country,
  label: `${name}, ${country}`,
  lat,
  lng,
}));

export const COUNTRIES: Place[] = (() => {
  const seen = new Map<string, Place>();
  for (const [name, country, lat, lng] of RAW) {
    void name;
    if (!seen.has(country)) {
      seen.set(country, {
        id: `pais-${slug(country)}`,
        kind: "pais",
        name: country,
        country,
        label: country,
        lat,
        lng,
      });
    }
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
})();

export const PLACES: Place[] = [...CITIES, ...COUNTRIES];

export function findPlace(id: string): Place | undefined {
  return PLACES.find((place) => place.id === id);
}
