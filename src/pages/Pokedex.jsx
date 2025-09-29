import { useState, useEffect } from 'react';
import { fetchPokemons, fetchPokemonTypes } from '../services/api';
import PokedexList from '../components/pokedex/PokedexList';
import Pagination from '../components/common/Pagination';
import SearchFilter from '../components/common/SearchFilter';
import Loading from '../components/common/Loading';

const Pokedex = () => {
  // State for Pokemon data
  const [pokemons, setPokemons] = useState([]);
  const [filteredPokemons, setFilteredPokemons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);
  
  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [typeOptions, setTypeOptions] = useState([]);
  const [isTypesLoading, setIsTypesLoading] = useState(true);

  // Fetch Pokemon data
  useEffect(() => {
    const fetchPokemonData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const offset = (currentPage - 1) * pageSize;
        const response = await fetchPokemons(pageSize, offset);
        
        setPokemons(response.pokemons || []);
        setFilteredPokemons(response.pokemons || []);
        setTotalCount(response.count || 0);
        setTotalPages(Math.ceil((response.count || 0) / pageSize));
      } catch (err) {
        console.error('Error fetching Pokemon data:', err);
        setError('Failed to load Pokémon data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPokemonData();
  }, [currentPage, pageSize]);

  // Fetch Pokemon types for filters
  useEffect(() => {
    const getTypes = async () => {
      try {
        setIsTypesLoading(true);
        const types = await fetchPokemonTypes();
        
        // Format types for the filter dropdown
        const formattedTypes = types.map(type => ({
          label: type.name.charAt(0).toUpperCase() + type.name.slice(1),
          value: type.name
        }));
        
        setTypeOptions(formattedTypes);
      } catch (err) {
        console.error('Error fetching Pokemon types:', err);
      } finally {
        setIsTypesLoading(false);
      }
    };

    getTypes();
  }, []);

  // Handle search and filter updates
  useEffect(() => {
    if (isLoading) return;

    const applySearchAndFilters = () => {
      let filtered = [...pokemons];
      
      // Apply search term filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          pokemon => 
            pokemon.name.toLowerCase().includes(term) || 
            pokemon.id.toString().includes(term)
        );
      }
      
      // Apply type filters
      if (activeFilters.type && activeFilters.type.length > 0) {
        filtered = filtered.filter(pokemon => 
          pokemon.types.some(t => activeFilters.type.includes(t.type.name))
        );
      }
      
      setFilteredPokemons(filtered);
    };

    applySearchAndFilters();
  }, [searchTerm, activeFilters, pokemons, isLoading]);

  // Handle search input
  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  // Handle filter changes
  const handleFilter = (filters) => {
    setActiveFilters(filters);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle page size change
  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  // Define filter options
  const filterOptions = [
    {
      key: 'type',
      label: 'Type',
      options: typeOptions,
    },
    // Could add more filter categories here (generation, color, habitat, etc.)
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Cosmic Pokédex</h1>
        <p className="text-gray-400">
          Explore the universe of Pokémon with our cosmic-themed Pokédex
        </p>
      </div>

      {/* Search and Filters */}
      <SearchFilter
        onSearch={handleSearch}
        onFilter={handleFilter}
        placeholder="Search by name or number..."
        filters={!isTypesLoading ? filterOptions : []}
      />

      {/* Stats bar */}
      <div className="flex justify-between items-center py-2 px-4 bg-space-medium rounded-lg">
        <div className="text-sm text-gray-400">
          {isLoading ? (
            'Loading...'
          ) : (
            <>
              Showing {filteredPokemons.length} of {totalCount} Pokémon
              {searchTerm && ` matching "${searchTerm}"`}
            </>
          )}
        </div>
        
        {/* Sort options could be added here */}
      </div>

      {/* Pokemon List */}
      <PokedexList
        pokemons={filteredPokemons}
        isLoading={isLoading}
        error={error}
      />

      {/* Pagination */}
      {!isLoading && !error && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={[10, 20, 50, 100]}
        />
      )}
    </div>
  );
};

export default Pokedex;