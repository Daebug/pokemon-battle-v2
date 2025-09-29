import { useState } from 'react';
import { History as HistoryIcon, Trash2, AlertCircle } from 'lucide-react';
import BattleHistory from '../components/battle/BattleHistory';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { useBattleHistory } from '../context/BattleHistoryContext';

const History = () => {
  const { battleHistory, clearBattleHistory, addBattleRecord } = useBattleHistory();
  const [showClearModal, setShowClearModal] = useState(false);
  const [battleToDelete, setBattleToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Statistics
  const totalBattles = battleHistory.length;
  const victories = battleHistory.filter(battle => battle.result === 'win').length;
  const defeats = battleHistory.filter(battle => battle.result === 'loss').length;
  const winRate = totalBattles > 0 ? Math.round((victories / totalBattles) * 100) : 0;

  // Clear all battle history
  const handleClearHistory = () => {
    clearBattleHistory();
    setShowClearModal(false);
  };

  // Delete a single battle record
  const handleDeleteBattle = (battleId) => {
    setBattleToDelete(battleId);
    setShowDeleteModal(true);
  };

  // Confirm deletion of a single battle record
  const confirmDeleteBattle = () => {
    if (!battleToDelete) return;
    
    // Create new battle history without the deleted battle
    const newHistory = battleHistory.filter(battle => battle.id !== battleToDelete);
    
    // Clear all and then add back the filtered records
    // (Since we don't have a direct deleteBattleRecord method)
    clearBattleHistory();
    newHistory.forEach(battle => addBattleRecord(battle));
    
    setBattleToDelete(null);
    setShowDeleteModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center mb-2">
          <HistoryIcon size={28} className="text-cosmic-blue mr-2" />
          <h1 className="text-3xl font-bold">Battle History</h1>
        </div>
        <p className="text-gray-400">
          View your cosmic battle records and statistics
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-space-medium p-4 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Total Battles</div>
          <div className="text-2xl font-bold">{totalBattles}</div>
        </div>
        
        <div className="bg-space-medium p-4 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Victories</div>
          <div className="text-2xl font-bold text-cosmic-green">{victories}</div>
        </div>
        
        <div className="bg-space-medium p-4 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Defeats</div>
          <div className="text-2xl font-bold text-cosmic-pink">{defeats}</div>
        </div>
        
        <div className="bg-space-medium p-4 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Win Rate</div>
          <div className="text-2xl font-bold">{winRate}%</div>
        </div>
      </div>

      {/* Battle history component */}
      <div className="bg-space-medium p-6 rounded-lg">
        <BattleHistory
          battleHistory={battleHistory}
          onClearHistory={() => setShowClearModal(true)}
          onDeleteBattle={handleDeleteBattle}
        />
      </div>

      {/* Empty state */}
      {battleHistory.length === 0 && (
        <div className="text-center py-8">
          <div className="inline-block p-4 rounded-full bg-space-medium mb-4">
            <HistoryIcon size={48} className="text-gray-600" />
          </div>
          <h2 className="text-xl font-medium mb-2">No Battle Records Yet</h2>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Start battling with your Pokémon to build your battle history and statistics.
          </p>
          <Button
            variant="primary"
            link="/battle"
          >
            Go to Battle
          </Button>
        </div>
      )}

      {/* Tip card */}
      <div className="rounded-lg bg-space-medium p-4 flex items-start gap-3 mt-6">
        <div className="text-cosmic-blue mt-1 flex-shrink-0">
          <AlertCircle size={20} />
        </div>
        <div>
          <h4 className="font-medium mb-1">Battle History Tip</h4>
          <p className="text-sm text-gray-300">
            Your battle history records are stored locally on your device.
            Clearing browser data may remove your battle history.
          </p>
        </div>
      </div>

      {/* Clear all confirmation modal */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Clear Battle History"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to clear all battle history? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="ghost"
              onClick={() => setShowClearModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleClearHistory}
              icon={<Trash2 size={16} />}
            >
              Clear All
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete battle confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setBattleToDelete(null);
        }}
        title="Delete Battle Record"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete this battle record? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="ghost"
              onClick={() => {
                setShowDeleteModal(false);
                setBattleToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={confirmDeleteBattle}
              icon={<Trash2 size={16} />}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default History;