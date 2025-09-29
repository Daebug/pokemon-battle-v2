import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

import PokemonDetail from '../components/pokemon/PokemonDetail';
import PokemonEvolution from '../components/pokemon/PokemonEvolution';
import Loading from '../components/common/Loading';
import Button from '../components/common/Button';
import Card from '../components/common/Card';

import { fetchPokemonById, fetchPokemonSpecies } from '../services/api';

const PokemonDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [pokemon, setPokemon] = useState(null);
  const [species, setSpecies] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPokemonData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Reset state when changing Pokémon
        setPokemon(null);
        setSpecies(null);
        
        // Fetch basic Pokémon data
        const pokemonData = await fetchPokemonById(id);
        setPokemon(pokemonData);
        
        // Fetch species data
        const speciesData = await fetchPokemonSpecies(id);
        setSpecies(speciesData);
      } catch (err) {
        console.error('Error fetching Pokémon data:', err);
        setError('Failed to load Pokémon data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPokemonData();
  }, [id]);

  // Handle back button click
  const handleBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loading color="multi" text="Loading Pokémon data..." />
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl text-cosmic-pink mb-4">Something went wrong</h2>
        <p className="text-gray-400 mb-6">{error || 'Failed to load Pokémon data.'}</p>
        <Button variant="primary" onClick={handleBack} icon={<ArrowLeft size={16} />}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <Button 
          variant="ghost" 
          size="small" 
          onClick={handleBack}
          icon={<ArrowLeft size={16} />}
        >
          Back to Pokédex
        </Button>
      </div>
      
      {/* Main Pokemon details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PokemonDetail pokemon={pokemon} species={species} />
      </motion.div>
      
      {/* Evolution chain section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="p-6">
          <PokemonEvolution pokemonId={pokemon.id} />
        </Card>
      </motion.div>
      
      {/* Navigation to previous/next Pokemon */}
      <div className="flex justify-between pt-4">
        <Button
          variant="ghost"
          onClick={() => navigate(`/pokemon/${pokemon.id - 1}`)}
          disabled={pokemon.id <= 1}
          icon={<ArrowLeft size={16} />}
        >
          Previous
        </Button>
        <Button
          variant="ghost"
          onClick={() => navigate(`/pokemon/${pokemon.id + 1}`)}
          iconPosition="right"
          icon={<ArrowLeft size={16} className="transform rotate-180" />}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default PokemonDetails;