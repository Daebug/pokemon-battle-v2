import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import Button from '../common/Button';
import Loading from '../common/Loading';
import Card from '../common/Card';
import { simulateTeamBattle } from '../../services/battleLogic';

const TeamBattle = ({ 
  playerTeam, 
  opponentTeam, 
  difficulty = 'normal',
  onBattleEnd,
  onRestart
}) => {
  const [battleState, setBattleState] = useState({
    isLoading: true,
    error: null,
    result: null,
    log: [],
    currentLogIndex: 0,
    isSimulationComplete: false,
  });

  // Start battle simulation when component mounts
  useEffect(() => {
    const simulateBattle = async () => {
      try {
        setBattleState(prev => ({ ...prev, isLoading: true, error: null }));
        
        // Simulate the entire battle at once
        const battleResult = await simulateTeamBattle(
          playerTeam,
          opponentTeam,
          difficulty
        );
        
        setBattleState(prev => ({
          ...prev,
          isLoading: false,
          result: battleResult.result,
          log: battleResult.log,
          isSimulationComplete: true,
        }));
        
        // Notify parent component about battle result
        if (onBattleEnd) {
          onBattleEnd(battleResult);
        }
        
      } catch (err) {
        console.error('Error simulating team battle:', err);
        setBattleState(prev => ({
          ...prev,
          isLoading: false,
          error: 'An error occurred during battle simulation.',
        }));
      }
    };

    simulateBattle();
  }, [playerTeam, opponentTeam, difficulty, onBattleEnd]);

  // Navigate through battle log
  const navigateLog = (direction) => {
    setBattleState(prev => ({
      ...prev,
      currentLogIndex: Math.max(
        0, 
        Math.min(
          prev.log.length - 1,
          direction === 'next' ? prev.currentLogIndex + 1 : prev.currentLogIndex - 1
        )
      )
    }));
  };

  // Jump to specific log index
  const jumpToLogIndex = (index) => {
    setBattleState(prev => ({
      ...prev,
      currentLogIndex: Math.max(0, Math.min(prev.log.length - 1, index))
    }));
  };

  // Get the current visible log entries
  const getVisibleLogs = () => {
    const { log, currentLogIndex } = battleState;
    return log.slice(0, currentLogIndex + 1);
  };

  // Get status of each Pokemon at current log point
  const getPokemonStatus = () => {
    const { result, isSimulationComplete, currentLogIndex, log } = battleState;
    
    if (!result || !isSimulationComplete) {
      return {
        player: playerTeam.map(p => ({ ...p, status: 'active', currentHP: p.stats.find(s => s.stat.name === 'hp')?.base_stat || 100 })),
        opponent: opponentTeam.map(p => ({ ...p, status: 'active', currentHP: p.stats.find(s => s.stat.name === 'hp')?.base_stat || 100 }))
      };
    }
    
    // Get the Pokemon status based on the current log position
    const playerStatus = result.playerTeam.map(p => {
      const maxHP = p.stats.find(s => s.stat.name === 'hp')?.base_stat || 100;
      
      // Search log up to current index to determine Pokemon status
      const visibleLogs = log.slice(0, currentLogIndex + 1);
      const faintedIndex = visibleLogs.findIndex(entry => 
        entry.includes(`${p.name} fainted!`)
      );
      
      return {
        ...p,
        status: faintedIndex >= 0 ? 'fainted' : 'active',
        currentHP: faintedIndex >= 0 ? 0 : p.currentHP
      };
    });
    
    const opponentStatus = result.opponentTeam.map(p => {
      const maxHP = p.stats.find(s => s.stat.name === 'hp')?.base_stat || 100;
      
      // Search log up to current index to determine Pokemon status
      const visibleLogs = log.slice(0, currentLogIndex + 1);
      const faintedIndex = visibleLogs.findIndex(entry => 
        entry.includes(`${p.name} fainted!`)
      );
      
      return {
        ...p,
        status: faintedIndex >= 0 ? 'fainted' : 'active',
        currentHP: faintedIndex >= 0 ? 0 : p.currentHP
      };
    });
    
    return { player: playerStatus, opponent: opponentStatus };
  };

  // Render the battle result
  const renderBattleResult = () => {
    const { result, isSimulationComplete } = battleState;
    
    if (!isSimulationComplete || !result) return null;
    
    return (
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">
          {result.winner === 'player' ? (
            <span className="text-cosmic-green">Victory!</span>
          ) : (
            <span className="text-cosmic-pink">Defeat!</span>
          )}
        </h2>
        <p className="text-gray-400">
          {result.winner === 'player'
            ? 'Your team emerged victorious from the cosmic battle!'
            : 'Your team was defeated in the cosmic battle!'}
        </p>
      </div>
    );
  };

  // Show loading state
  if (battleState.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loading color="multi" text="Simulating team battle..." />
        <p className="text-gray-400 mt-4">
          The cosmic battle is unfolding...
        </p>
      </div>
    );
  }

  // Show error state
  if (battleState.error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl text-cosmic-pink mb-4">Battle Simulation Failed</h2>
        <p className="text-gray-400 mb-6">{battleState.error}</p>
        <Button variant="primary" onClick={onRestart} icon={<RotateCcw size={16} />}>
          Try Again
        </Button>
      </div>
    );
  }

  // Get Pokemon status for current log point
  const pokemonStatus = getPokemonStatus();

  return (
    <div className="space-y-6">
      {/* Battle result (if simulation complete) */}
      {renderBattleResult()}
      
      {/* Battle teams */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Player team */}
        <Card className="p-4">
          <h3 className="text-lg font-bold mb-3">Your Team</h3>
          <div className="grid grid-cols-3 gap-2">
            {pokemonStatus.player.map((pokemon) => (
              <div 
                key={pokemon.id} 
                className={`relative rounded-lg p-2 ${
                  pokemon.status === 'fainted' ? 'opacity-50' : ''
                }`}
              >
                <img 
                  src={pokemon.sprites.back_default} 
                  alt={pokemon.name}
                  className={`w-full ${pokemon.status === 'fainted' ? 'grayscale' : ''}`}
                />
                <div className="mt-1">
                  <div className="text-xs truncate capitalize text-center">
                    {pokemon.name}
                  </div>
                  <div className="h-1 bg-gray-700 rounded-full mt-1">
                    <motion.div 
                      className={`h-full rounded-full ${
                        (pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) > 0.5
                          ? 'bg-green-500'
                          : (pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) > 0.25
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      initial={{ width: '100%' }}
                      animate={{ 
                        width: `${(pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) * 100}%` 
                      }}
                      transition={{ type: 'spring', stiffness: 100 }}
                    />
                  </div>
                </div>
                {pokemon.status === 'fainted' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">
                      Fainted
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
        
        {/* Opponent team */}
        <Card className="p-4">
          <h3 className="text-lg font-bold mb-3">Opponent Team</h3>
          <div className="grid grid-cols-3 gap-2">
            {pokemonStatus.opponent.map((pokemon) => (
              <div 
                key={pokemon.id} 
                className={`relative rounded-lg p-2 ${
                  pokemon.status === 'fainted' ? 'opacity-50' : ''
                }`}
              >
                <img 
                  src={pokemon.sprites.front_default} 
                  alt={pokemon.name}
                  className={`w-full ${pokemon.status === 'fainted' ? 'grayscale' : ''}`}
                />
                <div className="mt-1">
                  <div className="text-xs truncate capitalize text-center">
                    {pokemon.name}
                  </div>
                  <div className="h-1 bg-gray-700 rounded-full mt-1">
                    <motion.div 
                      className={`h-full rounded-full ${
                        (pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) > 0.5
                          ? 'bg-green-500'
                          : (pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) > 0.25
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      initial={{ width: '100%' }}
                      animate={{ 
                        width: `${(pokemon.currentHP / pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat) * 100}%` 
                      }}
                      transition={{ type: 'spring', stiffness: 100 }}
                    />
                  </div>
                </div>
                {pokemon.status === 'fainted' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">
                      Fainted
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
      
      {/* Battle log */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold">Battle Log</h3>
          <div className="text-sm text-gray-400">
            {battleState.currentLogIndex + 1} / {battleState.log.length}
          </div>
        </div>
        
        <div className="bg-space-dark rounded-lg p-4 h-60 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {getVisibleLogs().map((entry, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className={`py-1 text-sm ${
                  index === battleState.currentLogIndex ? 'text-white' : 'text-gray-400'
                }`}
              >
                {entry}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        
        {/* Navigation controls */}
        <div className="flex justify-between items-center mt-3">
          <Button
            variant="ghost"
            size="small"
            onClick={() => jumpToLogIndex(0)}
            disabled={battleState.currentLogIndex === 0}
          >
            Start
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="small"
              onClick={() => navigateLog('prev')}
              disabled={battleState.currentLogIndex === 0}
              icon={<ChevronLeft size={16} />}
            >
              Previous
            </Button>
            
            <Button
              variant="ghost"
              size="small"
              onClick={() => navigateLog('next')}
              disabled={battleState.currentLogIndex === battleState.log.length - 1}
              icon={<ChevronRight size={16} />}
              iconPosition="right"
            >
              Next
            </Button>
          </div>
          
          <Button
            variant="ghost"
            size="small"
            onClick={() => jumpToLogIndex(battleState.log.length - 1)}
            disabled={battleState.currentLogIndex === battleState.log.length - 1}
          >
            End
          </Button>
        </div>
      </Card>
      
      {/* Bottom actions */}
      <div className="flex justify-center pt-4">
        <Button
          variant="primary"
          onClick={onRestart}
          icon={<RotateCcw size={16} />}
        >
          New Battle
        </Button>
      </div>
    </div>
  );
};

export default TeamBattle;