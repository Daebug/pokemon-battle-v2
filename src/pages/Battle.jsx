import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Users, Dices, Settings, ChevronDown, Trophy, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Loading from '../components/common/Loading';
import BattleArena from '../components/battle/BattleArena';
import TeamBattle from '../components/battle/TeamBattle';
import { useTeams } from '../context/TeamContext';
import { useBattleHistory } from '../context/BattleHistoryContext';
import { fetchPokemonById, fetchPokemonByName } from '../services/api';
import { simulateTurn } from '../services/battleLogic';

const Battle = () => {
  const navigate = useNavigate();
  const { teams, activeTeamId, getActiveTeam } = useTeams();
  const { addBattleRecord } = useBattleHistory();
  
  // Battle state
  const [battleMode, setBattleMode] = useState(null); // 'single' or 'team'
  const [difficulty, setDifficulty] = useState('normal'); // 'easy', 'normal', 'hard'
  const [battleState, setBattleState] = useState({
    isPlayerTurn: true,
    activePlayerPokemonId: null,
    activeOpponentPokemonId: null,
    playerHP: {},
    opponentHP: {},
    isPlayerAttacking: false,
    winner: null,
    battleMessage: null,
  });
  const [battleLog, setBattleLog] = useState([]);
  
  // Pokemon data
  const [playerTeam, setPlayerTeam] = useState([]);
  const [opponentTeam, setOpponentTeam] = useState([]);
  const [opponentSelection, setOpponentSelection] = useState(null);
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [showOpponentModal, setShowOpponentModal] = useState(false);
  const [showRandomizerModal, setShowRandomizerModal] = useState(false);
  
  // Load player team on mount
  useEffect(() => {
    const activeTeam = getActiveTeam();
    
    if (activeTeam && activeTeam.pokemons.length > 0) {
      setPlayerTeam(activeTeam.pokemons);
      
      // Initialize player HP
      const initialPlayerHP = {};
      activeTeam.pokemons.forEach(pokemon => {
        initialPlayerHP[pokemon.id] = pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 100;
      });
      
      setBattleState(prev => ({
        ...prev,
        playerHP: initialPlayerHP,
      }));
    }
  }, [getActiveTeam]);

  // Initialize battle with opponent
  const initializeBattle = async (opponent, mode = 'single') => {
    try {
      setIsLoading(true);
      setError(null);
      setBattleLog([]);
      
      let opponentPokemon = [];
      
      if (Array.isArray(opponent)) {
        // Opponent is already a team of Pokemon
        opponentPokemon = opponent;
      } else if (typeof opponent === 'object' && opponent !== null) {
        // Opponent is a single Pokemon
        opponentPokemon = [opponent];
      } else if (typeof opponent === 'string' || typeof opponent === 'number') {
        // Opponent is a Pokemon ID or name
        const result = isNaN(opponent) 
          ? await fetchPokemonByName(opponent) 
          : await fetchPokemonById(opponent);
        
        opponentPokemon = [result];
      } else {
        throw new Error('Invalid opponent selection');
      }
      
      // Set opponent team
      setOpponentTeam(opponentPokemon);
      
      // Initialize HP for all Pokemon
      const initialOpponentHP = {};
      opponentPokemon.forEach(pokemon => {
        initialOpponentHP[pokemon.id] = pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 100;
      });
      
      // Initialize battle state
      setBattleState({
        isPlayerTurn: true,
        activePlayerPokemonId: playerTeam[0]?.id || null,
        activeOpponentPokemonId: opponentPokemon[0]?.id || null,
        playerHP: { ...battleState.playerHP },
        opponentHP: initialOpponentHP,
        isPlayerAttacking: false,
        winner: null,
        battleMessage: null,
      });
      
      // Set battle mode
      setBattleMode(mode);
      
      // Add initial battle log
      setBattleLog([
        'Battle started!',
        `Difficulty: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`,
        `You sent out ${playerTeam[0]?.name || 'your first Pokémon'}!`,
        `Opponent sent out ${opponentPokemon[0]?.name || 'their first Pokémon'}!`,
      ]);
      
      setOpponentSelection(null);
      
    } catch (err) {
      console.error('Error initializing battle:', err);
      setError('Failed to start battle. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Pokemon selection
  const handlePokemonSelect = (pokemonId) => {
    if (!battleState.isPlayerTurn || battleState.winner) return;
    
    const pokemon = playerTeam.find(p => p.id === pokemonId);
    if (!pokemon) return;
    
    // Check if Pokemon is fainted
    if (battleState.playerHP[pokemonId] <= 0) {
      addBattleLog(`${pokemon.name} has fainted and cannot battle!`);
      return;
    }
    
    // Check if Pokemon is already active
    if (battleState.activePlayerPokemonId === pokemonId) {
      addBattleLog(`${pokemon.name} is already in battle!`);
      return;
    }
    
    // Switch active Pokemon
    setBattleState(prev => ({
      ...prev,
      activePlayerPokemonId: pokemonId,
      isPlayerTurn: false, // Switching Pokemon uses a turn
    }));
    
    addBattleLog(`You switched to ${pokemon.name}!`);
    
    // Opponent's turn after switching
    setTimeout(() => {
      handleOpponentTurn();
    }, 1000);
  };

  // Handle move selection
  const handleMoveSelect = async (move) => {
    if (!battleState.isPlayerTurn || battleState.winner) return;
    
    const playerPokemon = playerTeam.find(p => p.id === battleState.activePlayerPokemonId);
    const opponentPokemon = opponentTeam.find(p => p.id === battleState.activeOpponentPokemonId);
    
    if (!playerPokemon || !opponentPokemon) return;
    
    // Set attacking animation
    setBattleState(prev => ({ ...prev, isPlayerAttacking: true }));
    
    // Add to battle log
    addBattleLog(`${playerPokemon.name} used ${move.name}!`);
    
    try {
      // Calculate damage
      const turnResult = await simulateTurn(playerPokemon, opponentPokemon, move, difficulty);
      
      // Log effects
      if (turnResult.missed) {
        addBattleLog('But it missed!');
      } else {
        if (turnResult.effectivenessMessage) {
          addBattleLog(turnResult.effectivenessMessage);
        }
        
        if (turnResult.isCritical) {
          addBattleLog('Critical hit!');
        }
        
        addBattleLog(`${opponentPokemon.name} took ${turnResult.damage} damage!`);
        
        // Update opponent HP
        setBattleState(prev => ({
          ...prev,
          opponentHP: {
            ...prev.opponentHP,
            [opponentPokemon.id]: turnResult.remainingHP,
          },
        }));
        
        // Check if opponent fainted
        if (turnResult.remainingHP <= 0) {
          addBattleLog(`${opponentPokemon.name} fainted!`);
          
          // Check if all opponent Pokemon have fainted
          const nextOpponent = opponentTeam.find(p => 
            p.id !== opponentPokemon.id && 
            (battleState.opponentHP[p.id] === undefined || battleState.opponentHP[p.id] > 0)
          );
          
          if (!nextOpponent) {
            // Player wins
            handleBattleEnd('player');
            return;
          } else {
            // Switch to next opponent Pokemon
            setTimeout(() => {
              setBattleState(prev => ({
                ...prev,
                activeOpponentPokemonId: nextOpponent.id,
              }));
              
              addBattleLog(`Opponent sent out ${nextOpponent.name}!`);
            }, 1000);
          }
        }
      }
    } catch (err) {
      console.error('Error processing move:', err);
      addBattleLog('Error processing move. Opponent\'s turn.');
    }
    
    // End attack animation
    setTimeout(() => {
      setBattleState(prev => ({ 
        ...prev, 
        isPlayerAttacking: false,
        isPlayerTurn: false,
      }));
      
      // Opponent's turn
      setTimeout(() => {
        handleOpponentTurn();
      }, 1000);
    }, 1000);
  };

  // Handle opponent's turn
  const handleOpponentTurn = async () => {
    if (battleState.winner) return;
    
    const playerPokemon = playerTeam.find(p => p.id === battleState.activePlayerPokemonId);
    const opponentPokemon = opponentTeam.find(p => p.id === battleState.activeOpponentPokemonId);
    
    if (!playerPokemon || !opponentPokemon) return;
    
    try {
      // Select a random move for the opponent
      const opponentMoves = opponentPokemon.moves.slice(0, 4);
      if (opponentMoves.length === 0) {
        addBattleLog(`${opponentPokemon.name} has no moves!`);
        endOpponentTurn();
        return;
      }
      
      const randomMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)].move;
      
      addBattleLog(`${opponentPokemon.name} used ${randomMove.name}!`);
      
      // Calculate damage
      const turnResult = await simulateTurn(opponentPokemon, playerPokemon, randomMove, difficulty);
      
      // Log effects
      if (turnResult.missed) {
        addBattleLog('But it missed!');
      } else {
        if (turnResult.effectivenessMessage) {
          addBattleLog(turnResult.effectivenessMessage);
        }
        
        if (turnResult.isCritical) {
          addBattleLog('Critical hit!');
        }
        
        addBattleLog(`${playerPokemon.name} took ${turnResult.damage} damage!`);
        
        // Update player HP
        setBattleState(prev => ({
          ...prev,
          playerHP: {
            ...prev.playerHP,
            [playerPokemon.id]: turnResult.remainingHP,
          },
        }));
        
        // Check if player Pokemon fainted
        if (turnResult.remainingHP <= 0) {
          addBattleLog(`${playerPokemon.name} fainted!`);
          
          // Check if all player Pokemon have fainted
          const nextPokemon = playerTeam.find(p => 
            p.id !== playerPokemon.id && battleState.playerHP[p.id] > 0
          );
          
          if (!nextPokemon) {
            // Opponent wins
            handleBattleEnd('opponent');
            return;
          } else {
            // Prompt player to select next Pokemon
            setBattleState(prev => ({
              ...prev,
              activePlayerPokemonId: null,
              battleMessage: 'Select your next Pokémon!',
            }));
            
            setTimeout(() => {
              setBattleState(prev => ({
                ...prev,
                battleMessage: null,
              }));
            }, 2000);
          }
        }
      }
      
      endOpponentTurn();
    } catch (err) {
      console.error('Error processing opponent turn:', err);
      addBattleLog('Error processing opponent turn. Your turn.');
      endOpponentTurn();
    }
  };

  // End opponent's turn
  const handleSwitchPokemon = () => {
    setBattleState(prev => ({
      ...prev,
      activePlayerPokemonId: null,
      battleMessage: 'Select a Pokémon to switch to',
    }));
    
    setTimeout(() => {
      setBattleState(prev => ({
        ...prev,
        battleMessage: null,
      }));
    }, 2000);
  };

  // End opponent's turn
  const endOpponentTurn = () => {
    setTimeout(() => {
      setBattleState(prev => ({ 
        ...prev, 
        isPlayerTurn: true 
      }));
    }, 1000);
  };

  // Handle battle end
  const handleBattleEnd = (winner) => {
    setBattleState(prev => ({ 
      ...prev, 
      winner,
      battleMessage: winner === 'player' ? 'Victory!' : 'Defeat!',
    }));
    
    // Add to battle log
    addBattleLog(winner === 'player' ? 'You won the battle!' : 'You lost the battle!');
    
    // Record battle in history
    const battleRecord = {
      mode: battleMode,
      difficulty,
      playerTeam: playerTeam.map(p => ({
        id: p.id,
        name: p.name,
        sprites: { front_default: p.sprites.front_default },
        types: p.types,
      })),
      opponentTeam: opponentTeam.map(p => ({
        id: p.id,
        name: p.name,
        sprites: { front_default: p.sprites.front_default },
        types: p.types,
      })),
      result: winner === 'player' ? 'win' : 'loss',
      log: [...battleLog],
    };
    
    addBattleRecord(battleRecord);
  };

  // Add message to battle log
  const addBattleLog = (message) => {
    setBattleLog(prev => [...prev, message]);
  };

  // Restart battle
  const handleRestartBattle = () => {
    initializeBattle(opponentTeam, battleMode);
  };

  // Start a random battle
  const startRandomBattle = async (count = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Generate random Pokemon IDs
      const randomIds = Array.from({ length: count }, () => 
        Math.floor(Math.random() * 898) + 1
      );
      
      // Fetch random Pokemon
      const randomPokemon = await Promise.all(
        randomIds.map(id => fetchPokemonById(id))
      );
      
      // Set opponent selection if single battle
      if (count === 1) {
        setOpponentSelection(randomPokemon[0]);
      }
      
      // Initialize battle
      initializeBattle(randomPokemon, count > 1 ? 'team' : 'single');
      
    } catch (err) {
      console.error('Error starting random battle:', err);
      setError('Failed to start random battle. Please try again.');
    } finally {
      setIsLoading(false);
      setShowRandomizerModal(false);
    }
  };

  // Show randomizer options
  const handleRandomizerClick = () => {
    if (playerTeam.length === 0) {
      setError('You need to create a team first!');
      return;
    }
    
    setShowRandomizerModal(true);
  };

  // Render main battle UI when no battle is active
  const renderBattleOptions = () => {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Cosmic Battles</h1>
          <p className="text-gray-400">Challenge opponents in space-themed Pokémon battles</p>
        </div>
        
        {/* Battle options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Single battle */}
          <Card className="p-6">
            <div className="flex flex-col h-full">
              <div className="mb-4 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cosmic-blue bg-opacity-20 mb-4">
                  <Zap size={32} className="text-cosmic-blue" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Single Battle</h2>
                <p className="text-gray-400 mb-6">
                  Face off against a single opponent in a 1v1 Pokémon battle
                </p>
              </div>
              
              <div className="mt-auto space-y-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => setShowOpponentModal(true)}
                  disabled={playerTeam.length === 0}
                >
                  Select Opponent
                </Button>
                
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => startRandomBattle(1)}
                  icon={<Dices size={16} />}
                  disabled={playerTeam.length === 0}
                >
                  Random Opponent
                </Button>
              </div>
            </div>
          </Card>
          
          {/* Team battle */}
          <Card className="p-6">
            <div className="flex flex-col h-full">
              <div className="mb-4 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cosmic-purple bg-opacity-20 mb-4">
                  <Users size={32} className="text-cosmic-purple" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Team Battle</h2>
                <p className="text-gray-400 mb-6">
                  Challenge a team of up to 6 Pokémon in an all-out battle
                </p>
              </div>
              
              <div className="mt-auto space-y-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => navigate('/teams')}
                  disabled={playerTeam.length === 0}
                >
                  Select Team
                </Button>
                
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={handleRandomizerClick}
                  icon={<Dices size={16} />}
                  disabled={playerTeam.length === 0}
                >
                  Random Team
                </Button>
              </div>
            </div>
          </Card>
        </div>
        
        {/* Difficulty settings */}
        <div className="flex justify-center">
          <Button
            variant="ghost"
            onClick={() => setShowDifficultyModal(true)}
            icon={<Settings size={16} />}
            iconPosition="left"
          >
            Difficulty: {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            <ChevronDown size={16} className="ml-1" />
          </Button>
        </div>
        
        {/* Team warning */}
        {playerTeam.length === 0 && (
          <div className="rounded-lg bg-space-medium p-4 flex items-start gap-3">
            <div className="text-cosmic-pink mt-1 flex-shrink-0">
              <AlertCircle size={20} />
            </div>
            <div>
              <h4 className="font-medium mb-1">No Active Team</h4>
              <p className="text-sm text-gray-300">
                You need to create a team before you can battle.
                Visit the Teams page to create or select a team.
              </p>
              <Button
                variant="ghost"
                size="small"
                className="mt-2"
                onClick={() => navigate('/teams')}
              >
                Go to Teams
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loading color="multi" text="Preparing battle..." />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <div className="text-cosmic-pink mb-4">
            <AlertCircle size={48} className="mx-auto" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Button variant="primary" onClick={() => setError(null)}>
            Try Again
          </Button>
        </div>
      ) : battleMode ? (
        // Active battle
        <BattleArena
          playerTeam={playerTeam}
          opponentTeam={opponentTeam}
          battleState={battleState}
          onMoveSelect={handleMoveSelect}
          onPokemonSelect={handlePokemonSelect}
          onSwitchPokemon={handleSwitchPokemon}
          onRestartBattle={handleRestartBattle}
          battleLog={battleLog}
        />
      ) : (
        // Battle selection
        renderBattleOptions()
      )}
      
      {/* Difficulty Modal */}
      <Modal
        isOpen={showDifficultyModal}
        onClose={() => setShowDifficultyModal(false)}
        title="Battle Difficulty"
      >
        <div className="space-y-4">
          <p className="text-gray-300 mb-4">
            Select the difficulty level for your battles:
          </p>
          
          <div className="space-y-3">
            <button
              className={`w-full text-left p-4 rounded-lg transition-colors ${
                difficulty === 'easy'
                  ? 'bg-cosmic-green bg-opacity-20 border border-cosmic-green'
                  : 'bg-space-light hover:bg-space-medium'
              }`}
              onClick={() => setDifficulty('easy')}
            >
              <h3 className="font-bold text-lg mb-1">Easy</h3>
              <p className="text-sm text-gray-300">
                Weaker opponents with reduced damage. Perfect for beginners.
              </p>
            </button>
            
            <button
              className={`w-full text-left p-4 rounded-lg transition-colors ${
                difficulty === 'normal'
                  ? 'bg-cosmic-blue bg-opacity-20 border border-cosmic-blue'
                  : 'bg-space-light hover:bg-space-medium'
              }`}
              onClick={() => setDifficulty('normal')}
            >
              <h3 className="font-bold text-lg mb-1">Normal</h3>
              <p className="text-sm text-gray-300">
                Balanced opponents with standard damage. The classic experience.
              </p>
            </button>
            
            <button
              className={`w-full text-left p-4 rounded-lg transition-colors ${
                difficulty === 'hard'
                  ? 'bg-cosmic-pink bg-opacity-20 border border-cosmic-pink'
                  : 'bg-space-light hover:bg-space-medium'
              }`}
              onClick={() => setDifficulty('hard')}
            >
              <h3 className="font-bold text-lg mb-1">Hard</h3>
              <p className="text-sm text-gray-300">
                Stronger opponents with increased damage. A true challenge.
              </p>
            </button>
          </div>
          
          <div className="flex justify-end mt-4">
            <Button
              variant="primary"
              onClick={() => setShowDifficultyModal(false)}
            >
              Save Difficulty
            </Button>
          </div>
        </div>
      </Modal>
      
      {/* Opponent Selection Modal */}
      <Modal
        isOpen={showOpponentModal}
        onClose={() => setShowOpponentModal(false)}
        title="Select Opponent"
      >
        <div className="space-y-4">
          <p className="text-gray-300 mb-4">
            Choose a Pokémon to battle against:
          </p>
          
          <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2">
            {playerTeam.map(pokemon => (
              <Card
                key={pokemon.id}
                className={`p-3 cursor-pointer ${
                  opponentSelection?.id === pokemon.id
                    ? 'ring-2 ring-cosmic-blue'
                    : ''
                }`}
                onClick={() => setOpponentSelection(pokemon)}
                hover={true}
              >
                <div className="flex items-center">
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className="w-12 h-12 mr-2"
                  />
                  <div>
                    <h4 className="font-medium capitalize">{pokemon.name}</h4>
                    <div className="flex gap-1 mt-1">
                      {pokemon.types.map(type => (
                        <span
                          key={type.type.name}
                          className={`type-${type.type.name} text-xs px-2 py-0.5 rounded-full capitalize`}
                        >
                          {type.type.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          
          <div className="flex justify-between mt-6">
            <Button
              variant="ghost"
              onClick={() => setShowOpponentModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (opponentSelection) {
                  initializeBattle(opponentSelection, 'single');
                  setShowOpponentModal(false);
                }
              }}
              disabled={!opponentSelection}
            >
              Start Battle
            </Button>
          </div>
        </div>
      </Modal>
      
      {/* Randomizer Modal */}
      <Modal
        isOpen={showRandomizerModal}
        onClose={() => setShowRandomizerModal(false)}
        title="Random Battle"
      >
        <div className="space-y-4">
          <p className="text-gray-300 mb-4">
            Choose how many random Pokémon you want to battle against:
          </p>
          
          <div className="space-y-3">
            <button
              className="w-full text-left p-4 rounded-lg bg-space-light hover:bg-space-medium transition-colors"
              onClick={() => startRandomBattle(1)}
            >
              <div className="flex items-center">
                <div className="mr-4 bg-cosmic-blue bg-opacity-20 p-2 rounded-full">
                  <Zap size={24} className="text-cosmic-blue" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Single Opponent</h3>
                  <p className="text-sm text-gray-300">
                    Battle against one random Pokémon
                  </p>
                </div>
              </div>
            </button>
            
            <button
              className="w-full text-left p-4 rounded-lg bg-space-light hover:bg-space-medium transition-colors"
              onClick={() => startRandomBattle(3)}
            >
              <div className="flex items-center">
                <div className="mr-4 bg-cosmic-purple bg-opacity-20 p-2 rounded-full">
                  <Users size={24} className="text-cosmic-purple" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Small Team (3)</h3>
                  <p className="text-sm text-gray-300">
                    Battle against three random Pokémon
                  </p>
                </div>
              </div>
            </button>
            
            <button
              className="w-full text-left p-4 rounded-lg bg-space-light hover:bg-space-medium transition-colors"
              onClick={() => startRandomBattle(6)}
            >
              <div className="flex items-center">
                <div className="mr-4 bg-cosmic-pink bg-opacity-20 p-2 rounded-full">
                  <Trophy size={24} className="text-cosmic-pink" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Full Team (6)</h3>
                  <p className="text-sm text-gray-300">
                    Battle against six random Pokémon
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Battle;