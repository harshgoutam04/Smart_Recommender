// Read the Foursquare API key from Vite env (create a .env with VITE_FOURSQUARE_API_KEY)
const API_KEY = import.meta.env.VITE_FOURSQUARE_API_KEY || '';
console.log('API Key:', API_KEY);
if (!API_KEY) console.warn('VITE_FOURSQUARE_API_KEY is not set. Requests to Foursquare will return 401.');

// Mapping Moods to Foursquare Category IDs
const MOOD_MAPPING = {
  work: '13032',       // Coffee Shops / Libraries
  date: '13065',       // Wine Bars / Romantic spots
  quick_bite: '13145', // Fast Food / Snacks
  budget: '13037'      // Cafeterias / Cheap Eats
};

// lat, lng, mood are required for searching - keep simple and predictable
export const fetchNearbyPlaces = async (lat, lng, mood = 'dining', limit = 20) => {
  // Safely resolve category id (default to a generic dining category)
  const categoryId = MOOD_MAPPING[mood] || '13000';

  // If API key is missing, return mock data so UI can be tested offline
  if (!API_KEY) {
    return [
      { id: 'mock-1', name: 'Mock Cafe', address: '123 Example St', rating: '4.2', price: 2, isOpen: true, lat: lat + 0.005, lng: lng + 0.005 },
      { id: 'mock-2', name: 'Mock Bistro', address: '456 Sample Ave', rating: '4.0', price: 3, isOpen: false, lat: lat - 0.005, lng: lng - 0.005 }
    ];
  }

  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      Authorization: API_KEY
    }
  };

  console.log('Request options:', options);

  try {
    // We search within a 5km radius (5000 meters)
    const url = `https://api.foursquare.com/v3/places/search?ll=${lat},${lng}&categories=${categoryId}&radius=5000&limit=${limit}&fields=fsq_id,name,location,rating,price,photos,hours,geocodes`;
    const response = await fetch(url, options);
    if (!response.ok) {
      // try to capture any response body for better debugging
      let body = '';
      try { body = await response.text(); } catch (e) { /* ignore */ }
      throw new Error(`Network response was not ok: ${response.status} ${body}`);
    }
    const data = await response.json();
    if (!data?.results?.length) return [];

    // Clean up the data before returning it to the UI; filter out entries without coords
    return data.results
      .filter(place => place.geocodes?.main?.latitude && place.geocodes?.main?.longitude)
      .map(place => ({
        id: place.fsq_id || place.fsqId || place.id,
        name: place.name,
        address: place.location?.formatted_address || place.location?.address || '',
        rating: place.rating ? (place.rating / 2).toFixed(1) : 'N/A', // convert 0-10 to ~0-5
        price: place.price || 1, // 1 (Cheap) to 4 (Expensive)
        isOpen: place.hours?.is_open_now ?? null,
        lat: place.geocodes.main.latitude,
        lng: place.geocodes.main.longitude
      }));
  } catch (error) {
    console.error("Error fetching places:", error);
    return [];
  }
};