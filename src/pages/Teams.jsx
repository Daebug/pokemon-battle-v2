import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import TeamCard from '../components/teams/TeamCard';
import TeamCreator from '../components/teams/TeamCreator';
import { useTeams } from '../context/TeamContext';

const Teams = () => {
  const navigate = useNavigate();
  const { teams, createTeam, updateTeam, deleteTeam, activeTeamId, setActiveTeam } = useTeams();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState(null);
  const [teamToEdit, setTeamToEdit] = useState(null);

  // Handle create/edit team submission
  const handleSaveTeam = (teamData) => {
    if (teamData.id) {
      // Update existing team
      updateTeam(teamData.id, teamData);
    } else {
      // Create new team
      createTeam(teamData.name);
    }
  };

  // Handle delete team confirmation
  const handleDeleteConfirm = () => {
    if (teamToDelete) {
      deleteTeam(teamToDelete);
      setTeamToDelete(null);
      setShowDeleteModal(false);
    }
  };

  // Open delete confirmation modal
  const handleDeleteClick = (teamId) => {
    setTeamToDelete(teamId);
    setShowDeleteModal(true);
  };

  // Open edit team modal
  const handleEditClick = (team) => {
    setTeamToEdit(team);
    setShowCreateModal(true);
  };

  // Navigate to battle page with selected team
  const handleBattleClick = (team) => {
    setActiveTeam(team.id);
    navigate('/battle');
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 24 },
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center mb-2">
            <Users size={28} className="text-cosmic-purple mr-2" />
            <h1 className="text-3xl font-bold">Pokémon Teams</h1>
          </div>
          <p className="text-gray-400">
            Create and manage your battle teams
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setTeamToEdit(null);
            setShowCreateModal(true);
          }}
          icon={<Plus size={16} />}
        >
          Create New Team
        </Button>
      </div>

      {/* Teams grid */}
      {teams.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-space-medium rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
            <Users size={48} className="text-gray-500" />
          </div>
          <h3 className="text-xl font-medium mb-2">No Teams Created Yet</h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Create your first team to start battling with your favorite Pokémon.
          </p>
          <Button
            variant="primary"
            onClick={() => {
              setTeamToEdit(null);
              setShowCreateModal(true);
            }}
            icon={<Plus size={16} />}
          >
            Create Your First Team
          </Button>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {teams.map((team) => (
            <motion.div key={team.id} variants={itemVariants}>
              <TeamCard
                team={team}
                isActive={team.id === activeTeamId}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                onBattle={handleBattleClick}
                onSetActive={setActiveTeam}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Team tip */}
      <div className="rounded-lg bg-space-medium p-4 flex items-start gap-3 mt-6">
        <div className="text-cosmic-blue mt-1 flex-shrink-0">
          <AlertCircle size={20} />
        </div>
        <div>
          <h4 className="font-medium mb-1">Team Battle Tip</h4>
          <p className="text-sm text-gray-300">
            Create balanced teams with different Pokémon types to be prepared for various battle scenarios.
            Set a team as active to quickly access it during battles.
          </p>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setTeamToDelete(null);
        }}
        title="Delete Team"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete this team? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="ghost"
              onClick={() => {
                setShowDeleteModal(false);
                setTeamToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Delete Team
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create/Edit team modal */}
      <TeamCreator
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setTeamToEdit(null);
        }}
        onSave={handleSaveTeam}
        initialTeam={teamToEdit}
      />
    </div>
  );
};

export default Teams;