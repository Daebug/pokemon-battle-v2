import { createContext, useState, useEffect, useContext } from 'react';

const TeamContext = createContext();

export const useTeams = () => useContext(TeamContext);

export const TeamProvider = ({ children }) => {
  const [teams, setTeams] = useState([]);
  const [activeTeamId, setActiveTeamId] = useState(null);

  // Load teams from localStorage on initial mount
  useEffect(() => {
    const storedTeams = localStorage.getItem('cosmic-pokemon-teams');
    if (storedTeams) {
      try {
        const parsedTeams = JSON.parse(storedTeams);
        setTeams(parsedTeams);
        
        // If there's at least one team, set it as active
        if (parsedTeams.length > 0) {
          setActiveTeamId(parsedTeams[0].id);
        }
      } catch (error) {
        console.error('Failed to parse teams from localStorage:', error);
        localStorage.removeItem('cosmic-pokemon-teams');
      }
    }
  }, []);

  // Save teams to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('cosmic-pokemon-teams', JSON.stringify(teams));
  }, [teams]);

  const createTeam = (name) => {
    const newTeam = {
      id: Date.now().toString(),
      name,
      pokemons: [],
      createdAt: new Date().toISOString(),
    };

    setTeams((prevTeams) => [...prevTeams, newTeam]);
    
    // If this is the first team, set it as active
    if (teams.length === 0) {
      setActiveTeamId(newTeam.id);
    }
    
    return newTeam;
  };

  const updateTeam = (teamId, updatedTeam) => {
    setTeams((prevTeams) =>
      prevTeams.map((team) => (team.id === teamId ? { ...team, ...updatedTeam } : team))
    );
  };

  const deleteTeam = (teamId) => {
    setTeams((prevTeams) => prevTeams.filter((team) => team.id !== teamId));
    
    // If the active team is deleted, set the first remaining team as active (if any)
    if (teamId === activeTeamId) {
      setActiveTeamId((prevActiveTeamId) => {
        const remainingTeams = teams.filter((team) => team.id !== teamId);
        return remainingTeams.length > 0 ? remainingTeams[0].id : null;
      });
    }
  };

  const addPokemonToTeam = (teamId, pokemon) => {
    setTeams((prevTeams) =>
      prevTeams.map((team) => {
        if (team.id === teamId) {
          // Check if team is already full (max 6 Pokémon)
          if (team.pokemons.length >= 6) {
            return team;
          }
          
          // Check if Pokémon is already in the team
          if (team.pokemons.some((p) => p.id === pokemon.id)) {
            return team;
          }
          
          return {
            ...team,
            pokemons: [...team.pokemons, pokemon],
          };
        }
        return team;
      })
    );
  };

  const removePokemonFromTeam = (teamId, pokemonId) => {
    setTeams((prevTeams) =>
      prevTeams.map((team) => {
        if (team.id === teamId) {
          return {
            ...team,
            pokemons: team.pokemons.filter((pokemon) => pokemon.id !== pokemonId),
          };
        }
        return team;
      })
    );
  };

  const getTeam = (teamId) => {
    return teams.find((team) => team.id === teamId) || null;
  };

  const getActiveTeam = () => {
    return teams.find((team) => team.id === activeTeamId) || null;
  };

  const setActiveTeam = (teamId) => {
    setActiveTeamId(teamId);
  };

  return (
    <TeamContext.Provider
      value={{
        teams,
        activeTeamId,
        createTeam,
        updateTeam,
        deleteTeam,
        addPokemonToTeam,
        removePokemonFromTeam,
        getTeam,
        getActiveTeam,
        setActiveTeam,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
};

export default TeamContext;