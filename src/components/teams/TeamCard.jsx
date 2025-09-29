import { Edit, Trash2, Zap, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../common/Card';
import Button from '../common/Button';

const TeamCard = ({ 
  team, 
  onEdit, 
  onDelete, 
  onBattle, 
  isActive = false, 
  onSetActive 
}) => {
  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card 
      className={`h-full border-2 ${isActive ? 'border-cosmic-purple' : 'border-transparent'}`}
      hover={false}
    >
      <div className="flex flex-col h-full">
        {/* Team header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold">{team.name}</h3>
            <p className="text-xs text-gray-400">Created {formatDate(team.createdAt)}</p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="small"
              onClick={() => onEdit(team)}
              icon={<Edit size={16} />}
              className="p-1"
              aria-label="Edit team"
            />
            <Button
              variant="ghost"
              size="small"
              onClick={() => onDelete(team.id)}
              icon={<Trash2 size={16} />}
              className="p-1"
              aria-label="Delete team"
            />
          </div>
        </div>

        {/* Pokemon list */}
        <div className="flex-1 mb-4">
          {team.pokemons.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-sm italic">
              No Pokémon in this team yet
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {/* Show existing Pokemon */}
              {team.pokemons.map((pokemon) => (
                <div key={pokemon.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-space-light">
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-center text-xs mt-1 truncate capitalize">
                    {pokemon.name}
                  </p>
                </div>
              ))}
              
              {/* Show empty slots */}
              {Array.from({ length: Math.max(0, 6 - team.pokemons.length) }).map((_, i) => (
                <div 
                  key={`empty-${i}`} 
                  className="aspect-square rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center"
                >
                  <span className="text-gray-600 text-2xl">+</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-auto grid grid-cols-2 gap-2">
          <Button
            variant={isActive ? 'success' : 'primary'}
            onClick={() => onSetActive(team.id)}
            disabled={isActive}
            icon={isActive ? <Check size={16} /> : null}
            fullWidth
          >
            {isActive ? 'Active' : 'Set Active'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => onBattle(team)}
            icon={<Zap size={16} />}
            disabled={team.pokemons.length === 0}
            fullWidth
          >
            Battle
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default TeamCard;