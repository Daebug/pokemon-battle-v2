import { useState, useEffect } from 'react';
import PokemonCard from './PokemonCard';
import Loading from '../common/Loading';

const PokedexList = ({ pokemons, isLoading, error }) => {
  const [displayPokemons, setDisplayPokemons] = useState([]);

  // Set up an animation delay for each Pokemon card
  useEffect(() => {
    if (pokemons && pokemons.length > 0) {
      const timer = setTimeout(() => {
        setDisplayPokemons(pokemons);
      }, 100); // Small delay for animation setup

      return () => clearTimeout(timer);
    }
  }, [pokemons]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loading color="multi" text="Loading Pokémon..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl text-cosmic-pink mb-2">Something went wrong</h3>
        <p className="text-gray-400">Unable to load Pokémon data. Please try again later.</p>
      </div>
    );
  }

  if (!pokemons || pokemons.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl mb-2">No Pokémon found</h3>
        <p className="text-gray-400">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {displayPokemons.map((pokemon, index) => (
        <div
          key={pokemon.id}
          style={{ animationDelay: `${index * 50}ms` }}
          className="animate-fadeIn"
        >
          <PokemonCard pokemon={pokemon} />
        </div>
      ))}
    </div>
  );
};

export default PokedexList;