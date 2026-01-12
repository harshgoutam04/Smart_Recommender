import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Coffee, Heart, Zap, Banknote, MapPin, Search } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { fetchNearbyPlaces } from './api/tomtom';
import FilterBar from './components/FilterBar';
import PlaceCard from './components/PlaceCard';


// --- LEAFLET ICON SETUP ---
const createIcon = (iconUrl) => new L.Icon({
    iconUrl,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const userIcon = createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png');
const defaultIcon = createIcon('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png');
const highlightedIcon = createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png');

L.Marker.prototype.options.icon = defaultIcon;


// --- HELPER COMPONENTS ---
const RecenterMap = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
        if (coords) map.setView([coords.lat, coords.lng], 14);
    }, [coords, map]);
    return null;
}

const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Finding the best spots near you...</p>
    </div>
);

const EmptyState = () => (
    <div className="text-center py-20 px-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/80">
        <Search className="mx-auto text-slate-400 mb-3" size={40} />
        <h3 className="text-slate-700 font-semibold text-lg">Discover Your Next Spot</h3>
        <p className="text-slate-500 font-medium mt-1">Pick a vibe above to get started!</p>
    </div>
);


// --- MAIN APP COMPONENT ---
function App() {
    const [location, setLocation] = useState(null); // Start with null location
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true); // Start loading initially for location
    const [activeMood, setActiveMood] = useState(null);
    const [hoveredPlaceId, setHoveredPlaceId] = useState(null);

    // 1. Get User Location on Mount
    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                    setLoading(false);
                },
                (err) => {
                    console.log("Location denied, using default.", err);
                    setLocation({ lat: 19.0760, lng: 72.8777 }); // Default: Mumbai
                    setLoading(false);
                }
            );
        } else {
            setLocation({ lat: 19.0760, lng: 72.8777 }); // Default if no geolocation
            setLoading(false);
        }
    }, []);

    // 2. Fetch Places logic
    const handleMoodSelect = async (mood) => {
        if (!location) return;
        setLoading(true);
        setActiveMood(mood);
        const results = await fetchNearbyPlaces(location.lat, location.lng, mood);
        setPlaces(results);
        setLoading(false);
    };

    const moods = [
        { id: 'work', icon: <Coffee size={18}/>, label: 'Work' },
        { id: 'date', icon: <Heart size={18}/>, label: 'Date' },
        { id: 'quick_bite', icon: <Zap size={18}/>, label: 'Quick' },
        { id: 'budget', icon: <Banknote size={18}/>, label: 'Cheap' },
    ];

    return (
        <div className="flex h-screen w-full bg-slate-50 font-sans overflow-hidden">
            
            {/* LEFT SIDEBAR */}
            <aside className="w-full md:w-[450px] bg-white shadow-lg z-10 flex flex-col">
                <header className="p-6 border-b border-slate-200">
                    <h1 className="text-3xl font-black text-slate-800 tracking-tighter">VibeCheck</h1>
                    <p className="text-slate-500 text-sm mt-1">Find places that match your mood.</p>
                    
                    <FilterBar 
                        moods={moods}
                        activeMood={activeMood}
                        onMoodSelect={handleMoodSelect}
                    />
                </header>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {loading ? <LoadingSpinner /> : places.length > 0 ? (
                        places.map(place => (
                           <div 
                                key={place.id}
                                onMouseEnter={() => setHoveredPlaceId(place.id)}
                                onMouseLeave={() => setHoveredPlaceId(null)}
                           >
                                <PlaceCard place={place} />
                           </div>
                        ))
                    ) : (
                       <EmptyState />
                    )}
                </div>
            </aside>

            {/* RIGHT SIDE: Map */}
            <main className="hidden md:block flex-1 relative">
                {location && (
                     <MapContainer 
                        center={[location.lat, location.lng]} 
                        zoom={13} 
                        className="h-full w-full"
                        zoomControl={false}
                        scrollWheelZoom={false}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
                            url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
                        />
                        
                        <Marker position={[location.lat, location.lng]} icon={userIcon}>
                            <Popup><b>You are here</b></Popup>
                        </Marker>

                        {places.map(place => (
                            <Marker 
                                key={place.id} 
                                position={[place.lat, place.lng]}
                                icon={hoveredPlaceId === place.id ? highlightedIcon : defaultIcon}
                            >
                                <Popup>
                                    <div className="p-1">
                                        <h4 className="font-bold">{place.name}</h4>
                                        <p className="text-xs">{place.address}</p>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}

                        <RecenterMap coords={location} />
                    </MapContainer>
                )}
            </main>
        </div>
    );
}

export default App;