import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../common/Card';
import { useFavorites } from '../../context/FavoritesContext';

const PokemonCard = ({ pokemon }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(pokemon.id);

  // Get the sprite URL (with fallbacks)
  const spriteUrl = 
    pokemon.sprites?.other?.['official-artwork']?.front_default ||
    pokemon.sprites?.front_default ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;

  // Handle favorite toggle
  const handleFavoriteToggle = (e) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation(); // Prevent event bubbling
    
    if (favorite) {
      removeFavorite(pokemon.id);
    } else {
      addFavorite(pokemon);
    }
  };

  // Format Pokémon ID to display with leading zeros
  const formatPokemonId = (id) => {
    return `#${String(id).padStart(3, '0')}`;
  };

  return (
    <Link to={`/pokemon/${pokemon.id}`}>
      <Card className="h-full">
        <div className="relative">
          {/* Pokemon image with loading animation */}
          <div 
            className="relative aspect-square flex items-center justify-center overflow-hidden mb-4"
          >
            {/* Background type color */}
            <div 
              className={`absolute inset-0 opacity-20 rounded-lg type-${pokemon.types[0].type.name}`}
            />
            
            {/* Loading spinner */}
            {!isImageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-10 w-10 rounded-full border-4 border-cosmic-blue border-t-transparent animate-spin" />
              </div>
            )}
            
            <motion.img
              src={spriteUrl}
              alt={pokemon.name}
              className={`w-full h-full object-contain ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: isImageLoaded ? 1 : 0.8, opacity: isImageLoaded ? 1 : 0 }}
              transition={{ duration: 0.3 }}
              onLoad={() => setIsImageLoaded(true)}
              loading="lazy"
            />
          </div>
          
          {/* Pokemon ID badge */}
          <div className="absolute top-2 left-2 bg-space-dark bg-opacity-70 rounded-full px-2 py-1 text-xs">
            {formatPokemonId(pokemon.id)}
          </div>
          
          {/* Favorite button */}
          <button
            className="absolute top-2 right-2 p-2 rounded-full bg-space-dark bg-opacity-70 hover:bg-opacity-90 transition-colors"
            onClick={handleFavoriteToggle}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              size={16}
              className={favorite ? "fill-cosmic-pink text-cosmic-pink" : "text-white"}
            />
          </button>
        </div>
        
        {/* Pokemon name and types */}
        <div className="text-center">
          <h3 className="font-bold text-lg capitalize mb-2">{pokemon.name}</h3>
          
          <div className="flex justify-center gap-2">
            {pokemon.types.map((typeInfo) => (
              <span
                key={typeInfo.type.name}
                className={`type-${typeInfo.type.name} text-xs px-2 py-1 rounded-full capitalize`}
              >
                {typeInfo.type.name}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default PokemonCard;