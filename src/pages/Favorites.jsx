import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Search, Trash2 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import PokemonCard from '../components/pokedex/PokemonCard';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';

const Favorites = () => {
  const { favorites, removeFavorite } = useFavorites();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [showClearModal, setShowClearModal] = useState(false);

  // Update filtered favorites when favorites or search term changes
  useEffect(() => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      setFilteredFavorites(
        favorites.filter(
          pokemon =>
            pokemon.name.toLowerCase().includes(term) ||
            pokemon.id.toString().includes(term) ||
            pokemon.types.some(type => type.type.name.toLowerCase().includes(term))
        )
      );
    } else {
      setFilteredFavorites(favorites);
    }
  }, [favorites, searchTerm]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Handle clear search button click
  const handleClearSearch = () => {
    setSearchTerm('');
  };

  // Handle clear all favorites
  const handleClearAll = () => {
    // Clear all favorites logic would go here
    favorites.forEach(pokemon => removeFavorite(pokemon.id));
    setShowClearModal(false);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 24 },
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center mb-2">
          <Heart size={28} className="text-cosmic-pink mr-2" />
          <h1 className="text-3xl font-bold">Favorite Pokémon</h1>
        </div>
        <p className="text-gray-400">
          Your collection of favorite Pokémon from across the cosmos
        </p>
      </div>

      {/* Search and actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative w-full sm:w-auto sm:flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-10 py-2 bg-space-medium border border-space-light rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-pink"
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
          {searchTerm && (
            <button
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={handleClearSearch}
            >
              <Trash2 size={18} className="text-gray-400 hover:text-white" />
            </button>
          )}
        </div>

        {/* Clear all button */}
        <Button
          variant="danger"
          size="small"
          onClick={() => setShowClearModal(true)}
          icon={<Trash2 size={16} />}
          disabled={favorites.length === 0}
        >
          Clear All
        </Button>
      </div>

      {/* Stats bar */}
      <div className="py-2 px-4 bg-space-medium rounded-lg text-sm text-gray-400">
        {filteredFavorites.length === 0 && searchTerm
          ? `No favorites matching "${searchTerm}"`
          : `Showing ${filteredFavorites.length} favorite${filteredFavorites.length !== 1 ? 's' : ''}`}
      </div>

      {/* Favorites list */}
      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <Heart size={64} className="text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-medium mb-2">No Favorite Pokémon Yet</h3>
          <p className="text-gray-400 mb-6">
            Add some Pokémon to your favorites to see them here.
          </p>
          <Button variant="primary" link="/pokedex">
            Explore Pokédex
          </Button>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="text-center py-12">
          <Search size={64} className="text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-medium mb-2">No Matches Found</h3>
          <p className="text-gray-400">
            Try adjusting your search to find your favorite Pokémon.
          </p>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredFavorites.map((pokemon) => (
            <motion.div key={pokemon.id} variants={itemVariants}>
              <PokemonCard pokemon={pokemon} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Clear All Confirmation Modal */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Clear All Favorites"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to remove all {favorites.length} Pokémon from your favorites?
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="ghost"
              onClick={() => setShowClearModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleClearAll}
              icon={<Trash2 size={16} />}
            >
              Clear All
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Favorites;