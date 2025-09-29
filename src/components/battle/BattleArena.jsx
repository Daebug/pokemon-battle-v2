import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import PokemonBattleCard from './PokemonBattleCard';
import BattleControls from './BattleControls';
import Button from '../common/Button';

const BattleArena = ({
  playerTeam,
  opponentTeam,
  battleState,
  onMoveSelect,
  onPokemonSelect,
  onSwitchPokemon,
  onRestartBattle,
  battleLog = [],
}) => {
  const [showBattleLog, setShowBattleLog] = useState(false);
  const battleLogRef = useRef(null);
  
  const activePokemon = playerTeam.find(p => p.id === battleState.activePlayerPokemonId);
  const activeOpponent = opponentTeam.find(p => p.id === battleState.activeOpponentPokemonId);

  // Auto-scroll battle log to bottom when new messages are added
  useEffect(() => {
    if (battleLogRef.current && showBattleLog) {
      battleLogRef.current.scrollTop = battleLogRef.current.scrollHeight;
    }
  }, [battleLog, showBattleLog]);

  return (
    <div className="space-y-6">
      {/* Battle arena */}
      <div className="relative overflow-hidden rounded-xl bg-space-dark p-6">
        {/* Cosmic background */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Stars */}
          {[...Array(100)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                opacity: Math.random() * 0.7 + 0.3,
              }}
              animate={{
                opacity: [0.3, 1, 0.3],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: Math.random() * 3 + 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
          
          {/* Nebula effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-cosmic-blue/5 via-cosmic-purple/5 to-cosmic-pink/5" />
        </div>
        
        {/* Battle content */}
        <div className="relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            {/* Opponent side */}
            <div className="order-1 md:order-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeOpponent?.id || 'no-opponent'}
                  initial={{ x: -100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 100, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                >
                  {activeOpponent ? (
                    <PokemonBattleCard
                      pokemon={activeOpponent}
                      isPlayer={false}
                      currentHP={battleState.opponentHP[activeOpponent.id] || 0}
                      maxHP={activeOpponent.stats.find(s => s.stat.name === 'hp')?.base_stat || 100}
                      isDefending={battleState.isPlayerAttacking}
                      isFainted={battleState.opponentHP[activeOpponent.id] <= 0}
                    />
                  ) : (
                    <div className="h-40 bg-space-medium rounded-lg flex items-center justify-center text-gray-400">
                      No opponent selected
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            
            {/* Player side */}
            <div className="order-2 md:order-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePokemon?.id || 'no-pokemon'}
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -100, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                >
                  {activePokemon ? (
                    <PokemonBattleCard
                      pokemon={activePokemon}
                      isPlayer={true}
                      currentHP={battleState.playerHP[activePokemon.id] || 0}
                      maxHP={activePokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 100}
                      isAttacking={battleState.isPlayerAttacking}
                      isFainted={battleState.playerHP[activePokemon.id] <= 0}
                    />
                  ) : (
                    <div className="h-40 bg-space-medium rounded-lg flex items-center justify-center text-gray-400">
                      Select your Pokémon
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          
          {/* VS text */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <motion.div
              className="text-5xl font-bold text-white opacity-20"
              animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              VS
            </motion.div>
          </div>
          
          {/* Battle messages overlay */}
          <AnimatePresence>
            {battleState.battleMessage && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center z-30 bg-black bg-opacity-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className="bg-space-medium p-6 rounded-lg text-center max-w-md"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                >
                  <h3 className="text-2xl font-bold mb-4">
                    {battleState.winner === 'player' ? (
                      <span className="text-cosmic-green">Victory!</span>
                    ) : battleState.winner === 'opponent' ? (
                      <span className="text-cosmic-pink">Defeat!</span>
                    ) : (
                      <span>{battleState.battleMessage}</span>
                    )}
                  </h3>
                  
                  {battleState.winner && (
                    <Button 
                      variant="primary" 
                      onClick={onRestartBattle}
                    >
                      Battle Again
                    </Button>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Team selection and battle controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Player team */}
        <div className="md:col-span-2">
          <h3 className="text-lg font-medium mb-3">Your Team</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3">
            {playerTeam.map((pokemon) => (
              <PokemonBattleCard
                key={pokemon.id}
                pokemon={pokemon}
                isPlayer={true}
                currentHP={battleState.playerHP[pokemon.id] || 0}
                maxHP={pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 100}
                isActive={pokemon.id === battleState.activePlayerPokemonId}
                onSelect={() => onPokemonSelect(pokemon.id)}
                isFainted={battleState.playerHP[pokemon.id] <= 0}
              />
            ))}
            
            {/* Empty slots */}
            {playerTeam.length < 6 && (
              Array.from({ length: 6 - playerTeam.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="aspect-square rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center"
                />
              ))
            )}
          </div>
        </div>
        
        {/* Battle controls */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-medium">Battle Controls</h3>
            <Button
              variant={showBattleLog ? 'primary' : 'ghost'}
              size="small"
              onClick={() => setShowBattleLog(!showBattleLog)}
              icon={<MessageCircle size={16} />}
            >
              {showBattleLog ? 'Hide Log' : 'Battle Log'}
            </Button>
          </div>
          
          <BattleControls
            activePokemon={activePokemon}
            onMoveSelect={onMoveSelect}
            onSwitchPokemon={onSwitchPokemon}
            isPlayerTurn={battleState.isPlayerTurn}
            isBattleOver={!!battleState.winner}
            battleState={battleState}
            onRestartBattle={onRestartBattle}
          />
        </div>
      </div>
      
      {/* Battle log */}
      <AnimatePresence>
        {showBattleLog && (
          <motion.div
            className="bg-space-medium rounded-lg p-4 relative"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Battle Log</h3>
              <Button
                variant="ghost"
                size="small"
                onClick={() => setShowBattleLog(false)}
                icon={<X size={16} />}
                className="p-1"
              />
            </div>
            
            <div 
              ref={battleLogRef}
              className="max-h-60 overflow-y-auto space-y-1 pr-2"
              style={{ scrollBehavior: 'smooth' }}
            >
              {battleLog.length === 0 ? (
                <p className="text-center text-gray-400 py-4">Battle has not started yet</p>
              ) : (
                battleLog.map((log, index) => (
                  <div 
                    key={index} 
                    className="text-sm py-1 border-b border-space-light last:border-0"
                  >
                    {log}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BattleArena;