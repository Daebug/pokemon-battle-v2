import { fetchTypeEffectiveness } from './api';

// Type effectiveness multipliers
const SUPER_EFFECTIVE = 2;
const NOT_VERY_EFFECTIVE = 0.5;
const NO_EFFECT = 0;
const NORMAL_EFFECT = 1;

// Stat weights for AI difficulty
const DIFFICULTY_MODIFIERS = {
  easy: 0.75,
  normal: 1,
  hard: 1.25
};

// Calculate damage modifier based on attacking move type and defending Pokémon types
export const calculateTypeEffectiveness = async (moveType, defenderTypes) => {
  try {
    const typeData = await fetchTypeEffectiveness(moveType.name);
    
    let effectiveness = NORMAL_EFFECT;
    
    for (const defenderType of defenderTypes) {
      // Check for super effective
      if (typeData.doubleDamageTo.some(type => type.name === defenderType.name)) {
        effectiveness *= SUPER_EFFECTIVE;
      }
      
      // Check for not very effective
      if (typeData.halfDamageTo.some(type => type.name === defenderType.name)) {
        effectiveness *= NOT_VERY_EFFECTIVE;
      }
      
      // Check for no effect
      if (typeData.noDamageTo.some(type => type.name === defenderType.name)) {
        effectiveness = NO_EFFECT;
        break; // If one type is immune, the move has no effect regardless of other types
      }
    }
    
    return effectiveness;
  } catch (error) {
    console.error('Error calculating type effectiveness:', error);
    return NORMAL_EFFECT; // Default to normal effectiveness if there's an error
  }
};

// Calculate damage dealt by a move
export const calculateDamage = (attacker, defender, move, effectiveness) => {
  // Base formula similar to the games but simplified
  // Damage = ((2 * Level / 5 + 2) * Power * (Attack / Defense) / 50 + 2) * Modifiers
  
  const level = 50; // Default level for battles
  const attackStat = move.damage_class.name === 'physical' ? attacker.stats.find(s => s.stat.name === 'attack').base_stat : attacker.stats.find(s => s.stat.name === 'special-attack').base_stat;
  const defenseStat = move.damage_class.name === 'physical' ? defender.stats.find(s => s.stat.name === 'defense').base_stat : defender.stats.find(s => s.stat.name === 'special-defense').base_stat;
  
  // STAB (Same Type Attack Bonus)
  const stab = attacker.types.some(type => type.type.name === move.type.name) ? 1.5 : 1;
  
  // Random factor (0.85 to 1.0)
  const random = 0.85 + Math.random() * 0.15;
  
  // Calculate base damage
  let damage = ((2 * level / 5 + 2) * move.power * (attackStat / defenseStat) / 50 + 2);
  
  // Apply modifiers
  damage = damage * stab * effectiveness * random;
  
  return Math.floor(damage);
};

// Select a random move for the AI
export const selectAIMove = (pokemon, difficulty = 'normal') => {
  if (!pokemon.moves || pokemon.moves.length === 0) {
    return null;
  }
  
  // For hard difficulty, AI tries to pick more damaging moves more often
  if (difficulty === 'hard') {
    // Sort moves by power (if available)
    const sortedMoves = [...pokemon.moves].sort((a, b) => {
      const powerA = a.move.power || 0;
      const powerB = b.move.power || 0;
      return powerB - powerA;
    });
    
    // Pick from top 3 moves (or fewer if not enough moves)
    const topMoves = sortedMoves.slice(0, Math.min(3, sortedMoves.length));
    return topMoves[Math.floor(Math.random() * topMoves.length)];
  }
  
  // For easy difficulty, AI might pick less optimal moves
  if (difficulty === 'easy') {
    // Randomly select any move with higher chance for weaker moves
    const sortedMoves = [...pokemon.moves].sort((a, b) => {
      const powerA = a.move.power || 0;
      const powerB = b.move.power || 0;
      return powerA - powerB; // Sort ascending (weaker first)
    });
    
    // Higher probability to pick from first half
    const cutoff = Math.ceil(sortedMoves.length / 2);
    if (Math.random() < 0.7) {
      return sortedMoves[Math.floor(Math.random() * cutoff)];
    }
  }
  
  // For normal difficulty or fallbacks, pick completely random
  return pokemon.moves[Math.floor(Math.random() * pokemon.moves.length)];
};

// Simulate a single turn of battle between two Pokémon
export const simulateTurn = async (attacker, defender, move, difficulty = 'normal') => {
  // Calculate effectiveness of the move against defender's types
  const defenderTypes = defender.types.map(t => t.type);
  const effectiveness = await calculateTypeEffectiveness(move.type, defenderTypes);
  
  // Calculate base damage
  let damage = calculateDamage(attacker, defender, move, effectiveness);
  
  // Apply difficulty modifier
  damage = Math.floor(damage * DIFFICULTY_MODIFIERS[difficulty]);
  
  // Determine if the move hits (accuracy check)
  const accuracyCheck = Math.random() * 100 < (move.accuracy || 100);
  
  // Determine effectiveness message
  let effectivenessMessage = '';
  if (effectiveness === NO_EFFECT) {
    effectivenessMessage = "It has no effect...";
    damage = 0;
  } else if (effectiveness > NORMAL_EFFECT) {
    effectivenessMessage = "It's super effective!";
  } else if (effectiveness < NORMAL_EFFECT) {
    effectivenessMessage = "It's not very effective...";
  }
  
  // Calculate remaining HP
  const remainingHP = Math.max(0, defender.currentHP - (accuracyCheck ? damage : 0));
  
  return {
    damage: accuracyCheck ? damage : 0,
    remainingHP,
    missed: !accuracyCheck,
    effectiveness,
    effectivenessMessage,
    isCritical: Math.random() < 0.0625, // 1/16 chance for critical hit
  };
};

// Simulate a full battle between two teams
export const simulateTeamBattle = async (playerTeam, opponentTeam, difficulty = 'normal') => {
  // Clone teams to avoid modifying the original objects
  const playerPokemon = JSON.parse(JSON.stringify(playerTeam));
  const opponentPokemon = JSON.parse(JSON.stringify(opponentTeam));
  
  // Initialize current HP for all Pokémon
  playerPokemon.forEach(pokemon => {
    pokemon.currentHP = pokemon.stats.find(s => s.stat.name === 'hp').base_stat;
  });
  
  opponentPokemon.forEach(pokemon => {
    pokemon.currentHP = pokemon.stats.find(s => s.stat.name === 'hp').base_stat;
  });
  
  // Start with the first Pokémon from each team
  let currentPlayerPokemon = 0;
  let currentOpponentPokemon = 0;
  
  const battleLog = [];
  let battleResult = null;
  
  // Battle until one team has no Pokémon left
  while (true) {
    const activePokemon = playerPokemon[currentPlayerPokemon];
    const activeOpponent = opponentPokemon[currentOpponentPokemon];
    
    // Check if battle should end
    if (playerPokemon.every(p => p.currentHP <= 0)) {
      battleResult = {
        winner: 'opponent',
        playerTeam: playerPokemon,
        opponentTeam: opponentPokemon,
      };
      battleLog.push(`All your Pokémon have fainted! You lost the battle.`);
      break;
    }
    
    if (opponentPokemon.every(p => p.currentHP <= 0)) {
      battleResult = {
        winner: 'player',
        playerTeam: playerPokemon,
        opponentTeam: opponentPokemon,
      };
      battleLog.push(`All opponent's Pokémon have fainted! You won the battle.`);
      break;
    }
    
    // Determine which Pokémon goes first based on speed stat
    const playerSpeed = activePokemon.stats.find(s => s.stat.name === 'speed').base_stat;
    const opponentSpeed = activeOpponent.stats.find(s => s.stat.name === 'speed').base_stat;
    
    // Apply difficulty modifier to opponent speed
    const modifiedOpponentSpeed = opponentSpeed * DIFFICULTY_MODIFIERS[difficulty];
    
    const playerFirst = playerSpeed >= modifiedOpponentSpeed;
    
    // Execute turns
    if (playerFirst) {
      // Player's turn
      // (In a real implementation, you'd get the move from the player's input)
      const playerMove = activePokemon.moves[Math.floor(Math.random() * activePokemon.moves.length)];
      const playerTurnResult = await simulateTurn(activePokemon, activeOpponent, playerMove, difficulty);
      
      battleLog.push(`${activePokemon.name} used ${playerMove.name}!`);
      
      if (playerTurnResult.missed) {
        battleLog.push(`But it missed!`);
      } else {
        if (playerTurnResult.effectivenessMessage) {
          battleLog.push(playerTurnResult.effectivenessMessage);
        }
        
        if (playerTurnResult.isCritical) {
          battleLog.push(`Critical hit!`);
        }
        
        battleLog.push(`${activeOpponent.name} took ${playerTurnResult.damage} damage!`);
        activeOpponent.currentHP = playerTurnResult.remainingHP;
        
        if (activeOpponent.currentHP <= 0) {
          battleLog.push(`${activeOpponent.name} fainted!`);
          currentOpponentPokemon++;
          
          if (currentOpponentPokemon < opponentPokemon.length) {
            battleLog.push(`Opponent sent out ${opponentPokemon[currentOpponentPokemon].name}!`);
            continue; // Skip opponent's turn if their Pokémon fainted
          }
        }
      }
      
      // Opponent's turn (if their Pokémon is still conscious)
      if (activeOpponent.currentHP > 0) {
        const opponentMove = selectAIMove(activeOpponent, difficulty);
        const opponentTurnResult = await simulateTurn(activeOpponent, activePokemon, opponentMove, difficulty);
        
        battleLog.push(`${activeOpponent.name} used ${opponentMove.name}!`);
        
        if (opponentTurnResult.missed) {
          battleLog.push(`But it missed!`);
        } else {
          if (opponentTurnResult.effectivenessMessage) {
            battleLog.push(opponentTurnResult.effectivenessMessage);
          }
          
          if (opponentTurnResult.isCritical) {
            battleLog.push(`Critical hit!`);
          }
          
          battleLog.push(`${activePokemon.name} took ${opponentTurnResult.damage} damage!`);
          activePokemon.currentHP = opponentTurnResult.remainingHP;
          
          if (activePokemon.currentHP <= 0) {
            battleLog.push(`${activePokemon.name} fainted!`);
            currentPlayerPokemon++;
            
            if (currentPlayerPokemon < playerPokemon.length) {
              battleLog.push(`You sent out ${playerPokemon[currentPlayerPokemon].name}!`);
            }
          }
        }
      }
    } else {
      // Opponent goes first - similar logic as above but reversed order
      const opponentMove = selectAIMove(activeOpponent, difficulty);
      const opponentTurnResult = await simulateTurn(activeOpponent, activePokemon, opponentMove, difficulty);
      
      battleLog.push(`${activeOpponent.name} used ${opponentMove.name}!`);
      
      if (opponentTurnResult.missed) {
        battleLog.push(`But it missed!`);
      } else {
        if (opponentTurnResult.effectivenessMessage) {
          battleLog.push(opponentTurnResult.effectivenessMessage);
        }
        
        if (opponentTurnResult.isCritical) {
          battleLog.push(`Critical hit!`);
        }
        
        battleLog.push(`${activePokemon.name} took ${opponentTurnResult.damage} damage!`);
        activePokemon.currentHP = opponentTurnResult.remainingHP;
        
        if (activePokemon.currentHP <= 0) {
          battleLog.push(`${activePokemon.name} fainted!`);
          currentPlayerPokemon++;
          
          if (currentPlayerPokemon < playerPokemon.length) {
            battleLog.push(`You sent out ${playerPokemon[currentPlayerPokemon].name}!`);
            continue; // Skip player's turn if their Pokémon fainted
          }
        }
      }
      
      // Player's turn (if their Pokémon is still conscious)
      if (activePokemon.currentHP > 0) {
        const playerMove = activePokemon.moves[Math.floor(Math.random() * activePokemon.moves.length)];
        const playerTurnResult = await simulateTurn(activePokemon, activeOpponent, playerMove, difficulty);
        
        battleLog.push(`${activePokemon.name} used ${playerMove.name}!`);
        
        if (playerTurnResult.missed) {
          battleLog.push(`But it missed!`);
        } else {
          if (playerTurnResult.effectivenessMessage) {
            battleLog.push(playerTurnResult.effectivenessMessage);
          }
          
          if (playerTurnResult.isCritical) {
            battleLog.push(`Critical hit!`);
          }
          
          battleLog.push(`${activeOpponent.name} took ${playerTurnResult.damage} damage!`);
          activeOpponent.currentHP = playerTurnResult.remainingHP;
          
          if (activeOpponent.currentHP <= 0) {
            battleLog.push(`${activeOpponent.name} fainted!`);
            currentOpponentPokemon++;
            
            if (currentOpponentPokemon < opponentPokemon.length) {
              battleLog.push(`Opponent sent out ${opponentPokemon[currentOpponentPokemon].name}!`);
            }
          }
        }
      }
    }
  }
  
  return {
    result: battleResult,
    log: battleLog
  };
};