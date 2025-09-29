import { useState, useEffect } from 'react';
import { X, Search, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button';
import Modal from '../common/Modal';
import Card from '../common/Card';
import Loading from '../common/Loading';
import { getPokemonData } from '../../services/api';

const TeamCreator = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialTeam = null 
}) => {
  const [teamName, setTeamName] = useState('');
  const [selectedPokemons, setSelectedPokemons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Set initial team data if editing an existing team
  useEffect(() => {
    if (initialTeam) {
      setTeamName(initialTeam.name);
      setSelectedPokemons(initialTeam.pokemons || []);
    } else {
      // Reset form for new team
      setTeamName('');
      setSelectedPokemons([]);
    }
  }, [initialTeam, isOpen]);

  // Handle team name change
  const handleNameChange = (e) => {
    setTeamName(e.target.value);
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Handle search submission
  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    try {
      setIsSearching(true);
      setSearchError(null);
      
      // Try to search by name or ID
      const result = await getPokemonData({ 
        name: searchTerm.toLowerCase().trim() 
      });
      
      setSearchResults([result]);
    } catch (error) {
      console.error('Error searching for Pokémon:', error);
      setSearchError('Pokémon not found. Try another name or ID.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Add Pokémon to team
  const addPokemonToTeam = (pokemon) => {
    // Check if team is already full
    if (selectedPokemons.length >= 6) {
      return;
    }
    
    // Check if Pokémon is already in the team
    if (selectedPokemons.some(p => p.id === pokemon.id)) {
      return;
    }
    
    setSelectedPokemons([...selectedPokemons, pokemon]);
    setShowSearchModal(false);
    setSearchResults([]);
    setSearchTerm('');
  };

  // Remove Pokémon from team
  const removePokemonFromTeam = (pokemonId) => {
    setSelectedPokemons(selectedPokemons.filter(p => p.id !== pokemonId));
  };

  // Handle save
  const handleSave = () => {
    if (!teamName.trim()) {
      // Validate team name
      alert('Please enter a team name');
      return;
    }
    
    const teamData = {
      id: initialTeam?.id,
      name: teamName.trim(),
      pokemons: selectedPokemons,
      createdAt: initialTeam?.createdAt || new Date().toISOString(),
    };
    
    onSave(teamData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTeam ? 'Edit Team' : 'Create New Team'}
      size="large"
    >
      <div className="space-y-6">
        {/* Team name input */}
        <div>
          <label htmlFor="teamName" className="block text-sm font-medium text-gray-300 mb-1">
            Team Name
          </label>
          <input
            type="text"
            id="teamName"
            className="w-full px-4 py-2 bg-space-medium border border-space-light rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-blue"
            placeholder="Enter team name..."
            value={teamName}
            onChange={handleNameChange}
            autoFocus
          />
        </div>
        
        {/* Team members section */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-medium">Team Members ({selectedPokemons.length}/6)</h3>
            <Button
              variant="primary"
              size="small"
              onClick={() => setShowSearchModal(true)}
              icon={<Plus size={16} />}
              disabled={selectedPokemons.length >= 6}
            >
              Add Pokémon
            </Button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {/* Selected Pokémon */}
            {selectedPokemons.map((pokemon) => (
              <motion.div
                key={pokemon.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-2 relative group">
                  <button
                    className="absolute -top-2 -right-2 p-1 bg-cosmic-pink text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removePokemonFromTeam(pokemon.id)}
                    aria-label="Remove Pokémon"
                  >
                    <X size={14} />
                  </button>
                  <div className="aspect-square">
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-center text-sm truncate capitalize mt-1">
                    {pokemon.name}
                  </p>
                </Card>
              </motion.div>
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: Math.max(0, 6 - selectedPokemons.length) }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-square rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center cursor-pointer hover:border-cosmic-blue transition-colors"
                onClick={() => setShowSearchModal(true)}
              >
                <Plus size={24} className="text-gray-600" />
              </div>
            ))}
          </div>
        </div>
        
        {/* Action buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-space-light">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={!teamName.trim()}
          >
            {initialTeam ? 'Update Team' : 'Create Team'}
          </Button>
        </div>
      </div>
      
      {/* Search Pokémon Modal */}
      <Modal
        isOpen={showSearchModal}
        onClose={() => {
          setShowSearchModal(false);
          setSearchResults([]);
          setSearchTerm('');
          setSearchError(null);
        }}
        title="Add Pokémon to Team"
        size="medium"
      >
        <div className="space-y-6">
          {/* Search input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-4 py-2 bg-space-medium border border-space-light rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-blue"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleSearch}
              disabled={!searchTerm.trim() || isSearching}
            >
              Search
            </Button>
          </div>
          
          {/* Search results */}
          <div className="min-h-40">
            {isSearching ? (
              <div className="flex justify-center py-6">
                <Loading color="blue" size="small" text="Searching..." />
              </div>
            ) : searchError ? (
              <div className="text-center py-6">
                <p className="text-cosmic-pink mb-2">{searchError}</p>
                <p className="text-sm text-gray-400">
                  Try searching for a different Pokémon by name or ID.
                </p>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {searchResults.map((pokemon) => (
                    <motion.div
                      key={pokemon.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Card className="p-3">
                        <div className="flex items-center">
                          <div className="w-16 h-16 mr-4">
                            <img
                              src={pokemon.sprites.front_default}
                              alt={pokemon.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold capitalize">{pokemon.name}</h4>
                            <div className="flex gap-1 mt-1">
                              {pokemon.types.map((typeInfo) => (
                                <span
                                  key={typeInfo.type.name}
                                  className={`type-${typeInfo.type.name} text-xs px-2 py-0.5 rounded-full capitalize`}
                                >
                                  {typeInfo.type.name}
                                </span>
                              ))}
                            </div>
                          </div>
                          <Button
                            variant="primary"
                            size="small"
                            onClick={() => addPokemonToTeam(pokemon)}
                            disabled={
                              selectedPokemons.length >= 6 ||
                              selectedPokemons.some((p) => p.id === pokemon.id)
                            }
                            icon={<Plus size={16} />}
                          >
                            {selectedPokemons.some((p) => p.id === pokemon.id)
                              ? 'Added'
                              : selectedPokemons.length >= 6
                              ? 'Team Full'
                              : 'Add'}
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : searchTerm ? (
              <div className="text-center py-6 text-gray-400">
                Enter a Pokémon name or ID and press search
              </div>
            ) : (
              <div className="text-center py-6 text-gray-400">
                Search for a Pokémon to add to your team
              </div>
            )}
          </div>
        </div>
      </Modal>
    </Modal>
  );
};

export default TeamCreator;