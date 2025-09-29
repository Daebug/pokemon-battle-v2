import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PokemonBattleCard = ({
  pokemon,
  isPlayer = true,
  currentHP,
  maxHP,
  isActive = false,
  onSelect,
  isAttacking = false,
  isDefending = false,
  isFainted = false,
}) => {
  const [displayHP, setDisplayHP] = useState(currentHP);
  
  // Smoothly animate HP changes
  useEffect(() => {
    if (currentHP !== displayHP) {
      const interval = setInterval(() => {
        setDisplayHP(prev => {
          if (prev > currentHP) {
            return Math.max(currentHP, prev - Math.ceil((prev - currentHP) / 10));
          }
          if (prev < currentHP) {
            return Math.min(currentHP, prev + Math.ceil((currentHP - prev) / 10));
          }
          return prev;
        });
      }, 50);
      
      return () => clearInterval(interval);
    }
  }, [currentHP, displayHP]);

  // Calculate HP percentage for the health bar
  const hpPercentage = (displayHP / maxHP) * 100;
  
  // Determine HP bar color based on remaining HP
  const getHPColor = () => {
    if (hpPercentage > 50) return 'bg-green-500';
    if (hpPercentage > 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div 
      className={`relative rounded-lg p-4 transition-colors ${
        isActive 
          ? 'bg-space-light ring-2 ring-cosmic-blue' 
          : 'bg-space-medium hover:bg-space-light'
      } ${isFainted ? 'opacity-50' : 'opacity-100'} ${onSelect && !isFainted ? 'cursor-pointer' : ''}`}
      onClick={() => onSelect && !isFainted && onSelect(pokemon)}
    >
      <div className="flex flex-col h-full">
        {/* Pokemon name and HP */}
        <div className="flex justify-between items-center mb-2">
          <div className="truncate capitalize font-bold pr-2">
            {pokemon.name}
          </div>
          <div className="text-xs whitespace-nowrap">
            {Math.max(0, Math.floor(displayHP))}/{maxHP} HP
          </div>
        </div>
        
        {/* HP bar */}
        <div className="h-2 bg-gray-700 rounded-full mb-3 overflow-hidden">
          <motion.div
            className={`h-full ${getHPColor()}`}
            initial={{ width: `${hpPercentage}%` }}
            animate={{ width: `${hpPercentage}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>
        
        {/* Pokemon image */}
        <div 
          className={`relative flex items-center justify-center ${isPlayer ? 'mb-2' : 'mt-2'}`}
        >
          {/* Type background */}
          <div 
            className={`absolute inset-0 opacity-20 rounded-lg type-${pokemon.types[0].type.name}`}
          />
          
          {/* Pokemon sprite */}
          <motion.div
            animate={{
              y: isAttacking ? -10 : 0,
              x: isAttacking ? (isPlayer ? 20 : -20) : 0,
              scale: isDefending ? [1, 0.9, 1] : 1,
              opacity: isFainted ? 0.5 : 1,
            }}
            transition={{
              y: { type: 'spring', stiffness: 300, damping: 10 },
              x: { type: 'spring', stiffness: 300, damping: 10 },
              scale: { duration: 0.2 },
            }}
          >
            <img
              src={isPlayer ? pokemon.sprites.back_default : pokemon.sprites.front_default}
              alt={pokemon.name}
              className={`w-24 h-24 object-contain ${isFainted ? 'grayscale' : ''}`}
            />
          </motion.div>
          
          {/* Status indicators */}
          <AnimatePresence>
            {isAttacking && (
              <motion.div
                className="absolute top-0 left-0 right-0 text-center text-cosmic-blue font-bold"
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: -20 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                Attacking!
              </motion.div>
            )}
            {isDefending && (
              <motion.div
                className="absolute top-0 left-0 right-0 text-center text-cosmic-pink font-bold"
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: -20 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                Defending!
              </motion.div>
            )}
            {isFainted && (
              <motion.div
                className="absolute top-0 left-0 right-0 text-center text-red-500 font-bold"
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: -20 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                Fainted!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Type badges */}
        <div className="flex justify-center gap-1 mt-auto">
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
    </div>
  );
};

export default PokemonBattleCard;