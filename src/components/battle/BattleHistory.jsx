import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ChevronDown, ChevronUp, Trash2, Zap, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../common/Card';
import Button from '../common/Button';

const BattleHistory = ({ 
  battleHistory = [], 
  onClearHistory, 
  onDeleteBattle 
}) => {
  const [expandedBattleId, setExpandedBattleId] = useState(null);

  // Toggle expanded state for a battle record
  const toggleExpanded = (battleId) => {
    setExpandedBattleId(expandedBattleId === battleId ? null : battleId);
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return 'Unknown time';
    }
  };

  // Get icon based on battle mode
  const getBattleModeIcon = (mode) => {
    return mode === 'team' ? (
      <Users size={16} className="text-cosmic-purple" />
    ) : (
      <Zap size={16} className="text-cosmic-blue" />
    );
  };

  // Get background color based on battle result
  const getResultBackground = (result) => {
    return result === 'win'
      ? 'bg-cosmic-green bg-opacity-20'
      : 'bg-cosmic-pink bg-opacity-20';
  };

  return (
    <div className="space-y-4">
      {/* Header with clear button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Battle History</h2>
        {battleHistory.length > 0 && (
          <Button
            variant="danger"
            size="small"
            onClick={onClearHistory}
            icon={<Trash2 size={16} />}
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Battle history list */}
      {battleHistory.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400">No battles recorded yet.</p>
          <p className="text-sm text-gray-500 mt-2">
            Start battling to see your history here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {battleHistory.map((battle) => (
            <Card key={battle.id} className="overflow-hidden">
              {/* Battle summary */}
              <button
                className="w-full p-4 text-left flex items-center justify-between"
                onClick={() => toggleExpanded(battle.id)}
              >
                <div className="flex items-center">
                  <div className={`p-2 rounded-full mr-3 ${getResultBackground(battle.result)}`}>
                    {getBattleModeIcon(battle.mode)}
                  </div>
                  
                  <div>
                    <h3 className="font-bold">
                      {battle.result === 'win' ? 'Victory' : 'Defeat'} -{' '}
                      {battle.mode === 'team' ? 'Team Battle' : 'Single Battle'}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {formatTimestamp(battle.timestamp)} • 
                      Difficulty: {battle.difficulty.charAt(0).toUpperCase() + battle.difficulty.slice(1)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  {expandedBattleId === battle.id ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </div>
              </button>
              
              {/* Expanded battle details */}
              <AnimatePresence>
                {expandedBattleId === battle.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-4 pb-4 border-t border-space-light pt-4">
                      {/* Teams */}
                      <div className="mb-4">
                        <div className="grid grid-cols-2 gap-4">
                          {/* Player team */}
                          <div>
                            <h4 className="text-sm font-medium mb-2">Your Team</h4>
                            <div className="flex flex-wrap gap-2">
                              {battle.playerTeam.map((pokemon) => (
                                <div
                                  key={pokemon.id}
                                  className="bg-space-light rounded-lg p-2 flex flex-col items-center"
                                >
                                  <img
                                    src={pokemon.sprites.front_default}
                                    alt={pokemon.name}
                                    className="w-12 h-12"
                                  />
                                  <span className="text-xs capitalize">
                                    {pokemon.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Opponent team */}
                          <div>
                            <h4 className="text-sm font-medium mb-2">Opponent Team</h4>
                            <div className="flex flex-wrap gap-2">
                              {battle.opponentTeam.map((pokemon) => (
                                <div
                                  key={pokemon.id}
                                  className="bg-space-light rounded-lg p-2 flex flex-col items-center"
                                >
                                  <img
                                    src={pokemon.sprites.front_default}
                                    alt={pokemon.name}
                                    className="w-12 h-12"
                                  />
                                  <span className="text-xs capitalize">
                                    {pokemon.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Battle log */}
                      {battle.log && battle.log.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Battle Log</h4>
                          <div className="bg-space-dark p-3 rounded-lg max-h-40 overflow-y-auto text-sm">
                            {battle.log.map((entry, index) => (
                              <div key={index} className="py-1 border-b border-space-light last:border-0">
                                {entry}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Delete button */}
                      <div className="mt-4 flex justify-end">
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => onDeleteBattle(battle.id)}
                          icon={<Trash2 size={14} />}
                        >
                          Delete Record
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default BattleHistory;