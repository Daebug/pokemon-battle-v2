import { Heart, Zap, Plus, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import PokemonStats from './PokemonStats';
import { useFavorites } from '../../context/FavoritesContext';
import { useTeams } from '../../context/TeamContext';
import Modal from '../common/Modal';

const PokemonDetail = ({ pokemon, species }) => {
  const [isShiny, setIsShiny] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [showTeamModal, setShowTeamModal] = useState(false);
  
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { teams, addPokemonToTeam } = useTeams();
  
  const favorite = isFavorite(pokemon.id);

  // Helper function to format Pokémon ID
  const formatPokemonId = (id) => {
    return `#${String(id).padStart(3, '0')}`;
  };

  // Toggle favorite status
  const handleFavoriteToggle = () => {
    if (favorite) {
      removeFavorite(pokemon.id);
    } else {
      addFavorite(pokemon);
    }
  };

  // Toggle shiny sprite
  const handleShinyToggle = () => {
    setIsShiny(!isShiny);
  };

  // Get sprite URL based on current view (shiny or regular)
  const getMainSprite = () => {
    if (isShiny) {
      return pokemon.sprites.other['official-artwork'].front_shiny || 
             pokemon.sprites.front_shiny;
    }
    return pokemon.sprites.other['official-artwork'].front_default || 
           pokemon.sprites.front_default;
  };

  // Determine gender differences if available
  const hasGenderDifferences = pokemon.sprites.front_female !== null;

  // Add pokemon to a team
  const handleAddToTeam = (teamId) => {
    addPokemonToTeam(teamId, pokemon);
    setShowTeamModal(false);
  };

  // Process flavor text from species data
  const getFlavorText = () => {
    if (!species || !species.flavor_text_entries) return "No description available.";
    
    // Find the first English flavor text
    const englishEntry = species.flavor_text_entries.find(
      entry => entry.language.name === 'en'
    );
    
    return englishEntry 
      ? englishEntry.flavor_text.replace(/\f/g, ' ') 
      : "No description available.";
  };

  // Format height (convert from decimeters to meters)
  const formatHeight = (height) => {
    const meters = height / 10;
    return `${meters.toFixed(1)}m (${(meters * 3.28084).toFixed(1)}ft)`;
  };

  // Format weight (convert from hectograms to kilograms)
  const formatWeight = (weight) => {
    const kg = weight / 10;
    return `${kg.toFixed(1)}kg (${(kg * 2.20462).toFixed(1)}lbs)`;
  };

  // Get abilities list
  const getAbilities = () => {
    return pokemon.abilities.map(ability => ({
      name: ability.ability.name.replace('-', ' '),
      isHidden: ability.is_hidden
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header with name, ID, and types */}
      <div className="flex flex-col items-center text-center">
        <h1 className="text-3xl md:text-4xl font-bold capitalize mb-1">
          {pokemon.name}
        </h1>
        <div className="text-gray-400 mb-3">{formatPokemonId(pokemon.id)}</div>
        <div className="flex gap-2 mb-4">
          {pokemon.types.map(typeInfo => (
            <span
              key={typeInfo.type.name}
              className={`type-${typeInfo.type.name} px-3 py-1 rounded-full capitalize text-sm`}
            >
              {typeInfo.type.name}
            </span>
          ))}
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column: Pokemon image and actions */}
        <div className="md:col-span-1">
          <Card className="p-6">
            {/* Pokemon image */}
            <div className="relative aspect-square mb-4">
              <div className={`absolute inset-0 rounded-lg opacity-20 type-${pokemon.types[0].type.name}`} />
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={isShiny ? 'shiny' : 'regular'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <img 
                    src={getMainSprite()} 
                    alt={`${pokemon.name} ${isShiny ? 'shiny' : ''}`} 
                    className="w-full h-full object-contain cosmic-float"
                  />
                </motion.div>
              </AnimatePresence>
              
              {/* Shiny toggle button */}
              <button
                className="absolute bottom-0 right-0 bg-space-medium p-2 rounded-tl-lg rounded-br-lg text-xs"
                onClick={handleShinyToggle}
              >
                {isShiny ? 'Regular' : 'Shiny'}
              </button>
            </div>
            
            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={favorite ? 'danger' : 'primary'}
                onClick={handleFavoriteToggle}
                icon={<Heart size={16} className={favorite ? 'fill-white' : ''} />}
                fullWidth
              >
                {favorite ? 'Unfavorite' : 'Favorite'}
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => setShowTeamModal(true)}
                icon={<Plus size={16} />}
                fullWidth
                disabled={teams.length === 0}
              >
                Add to Team
              </Button>
              
              <Button
                variant="success"
                onClick={() => {}}
                icon={<Zap size={16} />}
                fullWidth
                className="col-span-2"
              >
                Battle with this Pokémon
              </Button>
            </div>
          </Card>
        </div>
        
        {/* Right column: Pokemon details */}
        <div className="md:col-span-2">
          <Card className="p-6">
            {/* Tabs for different sections */}
            <div className="flex border-b border-space-light mb-4">
              <button
                className={`px-4 py-2 border-b-2 ${
                  activeTab === 'about' 
                    ? 'border-cosmic-blue text-cosmic-blue' 
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveTab('about')}
              >
                About
              </button>
              <button
                className={`px-4 py-2 border-b-2 ${
                  activeTab === 'stats' 
                    ? 'border-cosmic-blue text-cosmic-blue' 
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveTab('stats')}
              >
                Stats
              </button>
              <button
                className={`px-4 py-2 border-b-2 ${
                  activeTab === 'moves' 
                    ? 'border-cosmic-blue text-cosmic-blue' 
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveTab('moves')}
              >
                Moves
              </button>
            </div>
            
            {/* Tab content */}
            <div className="py-2">
              {/* About tab */}
              {activeTab === 'about' && (
                <div className="space-y-6">
                  {/* Description */}
                  <div>
                    <p className="text-gray-300 italic">
                      {getFlavorText()}
                    </p>
                  </div>
                  
                  {/* Basic info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Height</h4>
                      <p>{formatHeight(pokemon.height)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Weight</h4>
                      <p>{formatWeight(pokemon.weight)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Abilities</h4>
                      <ul>
                        {getAbilities().map((ability, index) => (
                          <li key={index} className="capitalize">
                            {ability.name}
                            {ability.isHidden && (
                              <span className="text-xs text-gray-400 ml-1">(Hidden)</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Base Experience</h4>
                      <p>{pokemon.base_experience || 'Unknown'}</p>
                    </div>
                  </div>
                  
                  {/* Gender ratio if available */}
                  {species && species.gender_rate !== -1 && (
                    <div>
                      <h4 className="text-sm text-gray-400 mb-2">Gender Ratio</h4>
                      <div className="h-4 bg-space-light rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-cosmic-blue" 
                          style={{ width: `${(8 - species.gender_rate) / 8 * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs mt-1">
                        <span className="text-cosmic-blue">♂ {((8 - species.gender_rate) / 8 * 100).toFixed(1)}%</span>
                        <span className="text-cosmic-pink">♀ {(species.gender_rate / 8 * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Generation info */}
                  {species && species.generation && (
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Generation</h4>
                      <p className="capitalize">
                        {species.generation.name.replace('generation-', 'Generation ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
              
              {/* Stats tab */}
              {activeTab === 'stats' && (
                <PokemonStats stats={pokemon.stats} />
              )}
              
              {/* Moves tab */}
              {activeTab === 'moves' && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold mb-4">Moves</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {pokemon.moves.slice(0, 15).map((moveInfo, index) => (
                      <div
                        key={moveInfo.move.name}
                        className="bg-space-light p-2 rounded capitalize text-sm"
                      >
                        {moveInfo.move.name.replace('-', ' ')}
                      </div>
                    ))}
                    
                    {pokemon.moves.length > 15 && (
                      <div className="bg-space-light p-2 rounded text-sm text-gray-400">
                        +{pokemon.moves.length - 15} more moves...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
      
      {/* Add to Team Modal */}
      <Modal
        isOpen={showTeamModal}
        onClose={() => setShowTeamModal(false)}
        title="Add to Team"
      >
        <div className="space-y-4">
          <p className="text-gray-300 mb-4">Select a team to add {pokemon.name} to:</p>
          
          {teams.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-gray-400 mb-4">You don't have any teams yet.</p>
              <Link to="/teams">
                <Button variant="primary" icon={<Users size={16} />}>
                  Create a Team
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {teams.map(team => (
                <div 
                  key={team.id}
                  className="bg-space-light p-3 rounded flex justify-between items-center"
                >
                  <div>
                    <h4 className="font-medium">{team.name}</h4>
                    <p className="text-xs text-gray-400">
                      {team.pokemons.length}/6 Pokémon
                    </p>
                  </div>
                  <Button
                    size="small"
                    onClick={() => handleAddToTeam(team.id)}
                    disabled={team.pokemons.length >= 6 || team.pokemons.some(p => p.id === pokemon.id)}
                  >
                    {team.pokemons.some(p => p.id === pokemon.id)
                      ? 'Already Added'
                      : team.pokemons.length >= 6
                      ? 'Team Full'
                      : 'Add'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default PokemonDetail;