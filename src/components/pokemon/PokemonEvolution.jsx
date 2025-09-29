import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../common/Card';
import Loading from '../common/Loading';
import { fetchPokemonSpecies, fetchEvolutionChain, fetchPokemonByName } from '../../services/api';

const PokemonEvolution = ({ pokemonId }) => {
  const [evolutionChain, setEvolutionChain] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvolutionData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // First, get the species data which contains the evolution chain URL
        const speciesData = await fetchPokemonSpecies(pokemonId);
        
        if (!speciesData.evolution_chain?.url) {
          setEvolutionChain([]);
          return;
        }
        
        // Fetch the evolution chain
        const evolutionData = await fetchEvolutionChain(speciesData.evolution_chain.url);
        
        // Process the evolution chain into a flat array
        const chain = [];
        const processChain = async (evolutionData, chain) => {
          // Get pokemon data for the current evolution
          try {
            const pokemon = await fetchPokemonByName(evolutionData.species.name);
            chain.push(pokemon);
            
            // Process the next evolution if it exists
            if (evolutionData.evolves_to.length > 0) {
              for (const evolution of evolutionData.evolves_to) {
                await processChain(evolution, chain);
              }
            }
          } catch (err) {
            console.error(`Error fetching pokemon ${evolutionData.species.name}:`, err);
          }
        };
        
        await processChain(evolutionData.chain, chain);
        setEvolutionChain(chain);
      } catch (err) {
        console.error('Error fetching evolution data:', err);
        setError('Failed to load evolution data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvolutionData();
  }, [pokemonId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-6">
        <Loading color="purple" size="small" text="Loading evolution data..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-cosmic-pink">{error}</p>
      </div>
    );
  }

  if (evolutionChain.length <= 1) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-400">This Pokémon does not evolve.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold mb-4">Evolution Chain</h3>
      
      <div className="flex flex-wrap items-center justify-center gap-4">
        {evolutionChain.map((pokemon, index) => (
          <div key={pokemon.id} className="flex items-center">
            {/* Pokemon card */}
            <Link to={`/pokemon/${pokemon.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
              >
                <Card className="w-24 sm:w-32 p-2 text-center">
                  <div className="aspect-square flex items-center justify-center">
                    <img 
                      src={pokemon.sprites.front_default || 
                           `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                      alt={pokemon.name} 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-xs sm:text-sm mt-2 capitalize truncate">{pokemon.name}</p>
                </Card>
              </motion.div>
            </Link>
            
            {/* Arrow for evolution chain */}
            {index < evolutionChain.length - 1 && (
              <motion.div 
                className="mx-1 sm:mx-3"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.2 + 0.1 }}
              >
                <ArrowRight size={24} className="text-cosmic-purple" />
              </motion.div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PokemonEvolution;