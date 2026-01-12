// Read the TomTom API key from Vite env
const API_KEY = import.meta.env.VITE_TOMTOM_API_KEY || '';
if (!API_KEY) console.warn('VITE_TOMTOM_API_KEY is not set. Requests to TomTom will fail.');

// Mapping Moods to TomTom Category IDs
const MOOD_MAPPING = {
    work: '9376006',       // Coffee Shop
    date: '7315',       // Restaurant
    quick_bite: '7315', // Restaurant
    budget: '7315'      // Restaurant
};

const fetchPlaceDetails = async (placeId) => {
    const detailsUrl = `https://api.tomtom.com/search/2/poiDetails.json?key=${API_KEY}&id=${placeId}`;
    try {
        const response = await fetch(detailsUrl);
        if (!response.ok) return null;
        const details = await response.json();
        const photoId = details.result?.photos?.[0]?.id;
        
        return {
            rating: details.result?.rating?.value?.toFixed(1) || 'N/A',
            price: details.result?.priceRange?.value || 1,
            photoUrl: photoId ? `https://api.tomtom.com/search/2/photo.jpg?key=${API_KEY}&id=${photoId}` : null
        };
    } catch (error) {
        console.error("Error fetching place details:", error);
        return null;
    }
};

export const fetchNearbyPlaces = async (lat, lng, mood = 'dining', limit = 10) => {
    if (!API_KEY) {
        console.log("Using mock data for development.");
        return [
            { id: 'mock-1', name: 'The Friendly Bean', address: '123 Example St, Cityville', rating: '4.5', price: 2, isOpen: true, lat: lat + 0.005, lng: lng + 0.005, photoUrl: 'https://source.unsplash.com/random/400x300/?cafe' },
            { id: 'mock-2', name: 'Date Night Bistro', address: '456 Sample Ave, Townsville', rating: '4.8', price: 3, isOpen: false, lat: lat - 0.005, lng: lng - 0.005, photoUrl: 'https://source.unsplash.com/random/400x300/?restaurant' },
            { id: 'mock-3', name: 'Quick Eats Corner', address: '789 Main Blvd, Metropolis', rating: '4.1', price: 1, isOpen: true, lat: lat + 0.002, lng: lng - 0.003, photoUrl: 'https://source.unsplash.com/random/400x300/?food' },
        ];
    }

    const categorySet = MOOD_MAPPING[mood] || '7315';
    const searchUrl = `https://api.tomtom.com/search/2/nearbySearch/.json?key=${API_KEY}&lat=${lat}&lon=${lng}&radius=5000&limit=${limit}&categorySet=${categorySet}`;

    try {
        const response = await fetch(searchUrl);
        if (!response.ok) {
            const body = await response.text();
            throw new Error(`Network response was not ok: ${response.status} ${body}`);
        }
        const data = await response.json();
        if (!data?.results?.length) return [];

        const placesWithDetails = await Promise.all(
            data.results
                .filter(place => place.position?.lat && place.position?.lon)
                .map(async (place) => {
                    const details = await fetchPlaceDetails(place.id);
                    return {
                        id: place.id,
                        name: place.poi?.name || 'No name available',
                        address: place.address?.freeformAddress || 'No address available',
                        lat: place.position.lat,
                        lng: place.position.lon,
                        rating: details?.rating || 'N/A',
                        price: details?.price || 1,
                        photoUrl: details?.photoUrl || null,
                        isOpen: null, // Opening hours are in a separate, more complex API
                    };
                })
        );
        
        return placesWithDetails;

    } catch (error) {
        console.error("Error fetching nearby places:", error);
        return [];
    }
};
