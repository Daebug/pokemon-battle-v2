import { createContext, useState, useEffect, useContext } from 'react';

const BattleHistoryContext = createContext();

export const useBattleHistory = () => useContext(BattleHistoryContext);

export const BattleHistoryProvider = ({ children }) => {
  const [battleHistory, setBattleHistory] = useState([]);

  // Load battle history from localStorage on initial mount
  useEffect(() => {
    const storedHistory = localStorage.getItem('cosmic-pokemon-battle-history');
    if (storedHistory) {
      try {
        setBattleHistory(JSON.parse(storedHistory));
      } catch (error) {
        console.error('Failed to parse battle history from localStorage:', error);
        localStorage.removeItem('cosmic-pokemon-battle-history');
      }
    }
  }, []);

  // Save battle history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cosmic-pokemon-battle-history', JSON.stringify(battleHistory));
  }, [battleHistory]);

  const addBattleRecord = (record) => {
    const battleRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...record,
    };

    setBattleHistory((prevHistory) => [battleRecord, ...prevHistory]);
    return battleRecord;
  };

  const clearBattleHistory = () => {
    setBattleHistory([]);
  };

  return (
    <BattleHistoryContext.Provider
      value={{
        battleHistory,
        addBattleRecord,
        clearBattleHistory,
      }}
    >
      {children}
    </BattleHistoryContext.Provider>
  );
};

export default BattleHistoryContext;