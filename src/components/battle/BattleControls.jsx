import { useState, useEffect } from 'react';
import { Zap, Shield, RotateCcw, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button';

const BattleControls = ({
  activePokemon,
  onMoveSelect,
  onSwitchPokemon,
  isPlayerTurn,
  isBattleOver,
  battleState,
  onRestartBattle,
}) => {
  const [selectedMoveIndex, setSelectedMoveIndex] = useState(null);
  const [showMoves, setShowMoves] = useState(false);

  // Reset selected move when active Pokémon changes
  useEffect(() => {
    setSelectedMoveIndex(null);
  }, [activePokemon]);

  // Handle move click
  const handleMoveClick = (move, index) => {
    setSelectedMoveIndex(index);
    
    // Small delay for visual feedback before executing the move
    setTimeout(() => {
      onMoveSelect(move);
      setSelectedMoveIndex(null);
    }, 300);
  };

  // Get move effectiveness class
  const getMoveEffectivenessClass = (type) => {
    switch (type) {
      case 'physical':
        return 'bg-cosmic-pink';
      case 'special':
        return 'bg-cosmic-blue';
      default:
        return 'bg-cosmic-green';
    }
  };

  // Format move name for display
  const formatMoveName = (name) => {
    return name.replace('-', ' ');
  };

  // Render battle controls based on current state
  const renderControls = () => {
    if (isBattleOver) {
      return (
        <div className="text-center p-4">
          <h3 className="text-xl font-bold mb-4">
            {battleState.winner === 'player' ? (
              <span className="text-cosmic-green">Victory!</span>
            ) : (
              <span className="text-cosmic-pink">Defeat!</span>
            )}
          </h3>
          <Button
            variant="primary"
            onClick={onRestartBattle}
            icon={<RotateCcw size={16} />}
          >
            Battle Again
          </Button>
        </div>
      );
    }

    if (!isPlayerTurn) {
      return (
        <div className="text-center p-6">
          <div className="inline-block cosmic-pulse">
            <Zap size={32} className="text-cosmic-blue" />
          </div>
          <p className="text-lg mt-2">Opponent's turn...</p>
        </div>
      );
    }

    if (!activePokemon) {
      return (
        <div className="text-center p-6">
          <AlertTriangle size={32} className="text-cosmic-pink mx-auto mb-2" />
          <p className="text-lg">Select a Pokémon to battle</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Battle Controls</h3>
          <Button
            variant="secondary"
            size="small"
            onClick={() => onSwitchPokemon()}
            icon={<RotateCcw size={16} />}
          >
            Switch Pokémon
          </Button>
        </div>

        <div className="space-y-2">
          <Button
            variant={showMoves ? 'primary' : 'ghost'}
            fullWidth
            onClick={() => setShowMoves(!showMoves)}
            icon={<Zap size={18} />}
          >
            {showMoves ? 'Hide Moves' : 'Show Moves'}
          </Button>

          <AnimatePresence>
            {showMoves && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {activePokemon.moves.slice(0, 4).map((moveInfo, index) => (
                    <motion.button
                      key={moveInfo.move.name}
                      className={`cosmic-button flex items-center justify-between p-3 rounded-lg capitalize text-sm ${
                        selectedMoveIndex === index ? 'ring-2 ring-white' : ''
                      }`}
                      onClick={() => handleMoveClick(moveInfo.move, index)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span>{formatMoveName(moveInfo.move.name)}</span>
                      {moveInfo.move.damage_class && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${getMoveEffectivenessClass(
                            moveInfo.move.damage_class.name
                          )}`}
                        >
                          {moveInfo.move.damage_class.name}
                        </span>
                      )}
                    </motion.button>
                  ))}
                  {activePokemon.moves.length === 0 && (
                    <div className="col-span-2 text-center py-3 bg-space-light rounded-lg">
                      <p className="text-gray-400">No moves available</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-space-medium rounded-lg p-4">
      {renderControls()}
    </div>
  );
};

export default BattleControls;