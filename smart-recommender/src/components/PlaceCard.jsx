import { Star, MapPin, ExternalLink, ImageOff } from 'lucide-react';

const PlaceCard = ({ place }) => {
  const hasRating = place.rating && place.rating !== 'N/A';

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-zinc-100 overflow-hidden mb-4 animate-fade-in">
      
      {/* Image Container */}
      <div className="relative h-48">
        {place.photoUrl ? (
          <img src={place.photoUrl} alt={place.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-slate-200 flex items-center justify-center">
            <ImageOff className="text-slate-400" size={40} />
          </div>
        )}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/60 to-transparent"></div>
        
        {/* Rating */}
        {hasRating && (
          <span className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-xs font-bold">
            <Star size={14} fill="currentColor" /> {place.rating}
          </span>
        )}

        {/* External Link */}
        <a 
            href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-3 right-3 p-2 bg-white/90 text-slate-800 rounded-full hover:bg-white hover:scale-110 transition-all shadow-md"
            aria-label="Get directions"
          >
            <ExternalLink size={18} />
        </a>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
          {place.name}
        </h3>

        <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
          <MapPin size={16} className="shrink-0" />
          <p className="truncate">{place.address}</p>
        </div>

        <div className="mt-4">
          <span className="text-sm font-bold text-amber-600">
            {'$'.repeat(place.price)}
            <span className="text-slate-300">{'$'.repeat(4 - place.price)}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;