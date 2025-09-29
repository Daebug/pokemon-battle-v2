import axios from 'axios';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';
const LOCAL_API_URL = 'http://localhost:3001';

// PokeAPI Requests
export const fetchPokemons = async (limit = 20, offset = 0) => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/pokemon`, {
      params: { limit, offset }
    });
    
    // Get detailed data for each Pokemon
    const pokemonDetails = await Promise.all(
      response.data.results.map(async (pokemon) => {
        const detailResponse = await axios.get(pokemon.url);
        return detailResponse.data;
      })
    );

    return {
      pokemons: pokemonDetails,
      count: response.data.count,
      next: response.data.next,
      previous: response.data.previous
    };
  } catch (error) {
    console.error('Error fetching pokemons:', error);
    throw error;
  }
};

export const fetchPokemonById = async (id) => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/pokemon/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemon with id ${id}:`, error);
    throw error;
  }
};

export const fetchPokemonByName = async (name) => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/pokemon/${name.toLowerCase()}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemon with name ${name}:`, error);
    throw error;
  }
};

export const fetchPokemonSpecies = async (id) => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/pokemon-species/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemon species with id ${id}:`, error);
    throw error;
  }
};

export const fetchEvolutionChain = async (url) => {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching evolution chain:', error);
    throw error;
  }
};

export const fetchPokemonTypes = async () => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/type`);
    return response.data.results;
  } catch (error) {
    console.error('Error fetching pokemon types:', error);
    throw error;
  }
};

// Function to get type effectiveness data
export const fetchTypeEffectiveness = async (typeId) => {
  try {
    const response = await axios.get(`${POKEAPI_BASE_URL}/type/${typeId}`);
    return {
      doubleDamageTo: response.data.damage_relations.double_damage_to,
      halfDamageTo: response.data.damage_relations.half_damage_to,
      noDamageTo: response.data.damage_relations.no_damage_to,
      doubleDamageFrom: response.data.damage_relations.double_damage_from,
      halfDamageFrom: response.data.damage_relations.half_damage_from,
      noDamageFrom: response.data.damage_relations.no_damage_from,
    };
  } catch (error) {
    console.error(`Error fetching type effectiveness for type ${typeId}:`, error);
    throw error;
  }
};

// Local JSON Server Requests (Backup for PokeAPI rate limits)
export const fetchLocalPokemons = async (limit = 20, offset = 0) => {
  try {
    const response = await axios.get(`${LOCAL_API_URL}/pokemons`, {
      params: { _limit: limit, _start: offset }
    });
    const count = parseInt(response.headers['x-total-count'] || 0);
    
    return {
      pokemons: response.data,
      count,
      next: offset + limit < count ? `${LOCAL_API_URL}/pokemons?_limit=${limit}&_start=${offset + limit}` : null,
      previous: offset > 0 ? `${LOCAL_API_URL}/pokemons?_limit=${limit}&_start=${Math.max(0, offset - limit)}` : null
    };
  } catch (error) {
    console.error('Error fetching local pokemons:', error);
    throw error;
  }
};

export const fetchLocalPokemonById = async (id) => {
  try {
    const response = await axios.get(`${LOCAL_API_URL}/pokemons/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching local pokemon with id ${id}:`, error);
    throw error;
  }
};

// Helper function to determine which API to use
export const getPokemonData = async (options = {}) => {
  const { id, name, limit, offset, useLocal = false } = options;
  
  try {
    if (useLocal) {
      if (id) {
        return await fetchLocalPokemonById(id);
      } else {
        return await fetchLocalPokemons(limit, offset);
      }
    } else {
      if (id) {
        return await fetchPokemonById(id);
      } else if (name) {
        return await fetchPokemonByName(name);
      } else {
        return await fetchPokemons(limit, offset);
      }
    }
  } catch (error) {
    console.error('Error in getPokemonData:', error);
    // Fallback to local API if PokeAPI fails
    if (!useLocal) {
      console.log('Falling back to local API...');
      return getPokemonData({ ...options, useLocal: true });
    }
    throw error;
  }
};