import { useState, useEffect, useRef } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';

const SearchFilter = ({
  onSearch,
  onFilter,
  placeholder = 'Search...',
  filters = [],
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({});
  const filterRef = useRef(null);

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  // Clear search input
  const handleClearSearch = () => {
    setSearchTerm('');
    onSearch('');
  };

  // Toggle filter dropdown
  const toggleFilters = () => {
    setShowFilters((prev) => !prev);
  };

  // Handle filter selection
  const handleFilterChange = (filterKey, filterValue) => {
    setSelectedFilters((prev) => {
      const updatedFilters = {
        ...prev,
        [filterKey]: prev[filterKey]?.includes(filterValue)
          ? prev[filterKey].filter((value) => value !== filterValue)
          : [...(prev[filterKey] || []), filterValue],
      };
      
      // If no values selected for a filter, remove the key
      if (updatedFilters[filterKey].length === 0) {
        delete updatedFilters[filterKey];
      }
      
      // Callback to parent component
      onFilter(updatedFilters);
      
      return updatedFilters;
    });
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedFilters({});
    onFilter({});
  };

  // Count how many filters are active
  const activeFilterCount = Object.values(selectedFilters).reduce(
    (count, values) => count + values.length,
    0
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-10 py-2 bg-space-medium border border-space-light rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-blue"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleSearchChange}
        />
        {searchTerm && (
          <button
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            onClick={handleClearSearch}
          >
            <X size={18} className="text-gray-400 hover:text-white" />
          </button>
        )}
      </div>

      {/* Filter controls */}
      {filters.length > 0 && (
        <div className="relative" ref={filterRef}>
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="small"
              onClick={toggleFilters}
              icon={<Filter size={16} />}
              iconPosition="left"
            >
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-cosmic-blue rounded-full text-xs">
                  {activeFilterCount}
                </span>
              )}
            </Button>
            
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="small"
                onClick={clearAllFilters}
              >
                Clear all
              </Button>
            )}
          </div>

          {/* Filter dropdown */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute z-10 mt-2 w-full bg-space-medium border border-space-light rounded-lg shadow-lg p-4"
              >
                <div className="space-y-4">
                  {filters.map((filter) => (
                    <div key={filter.key} className="space-y-2">
                      <h4 className="font-medium text-white">{filter.label}</h4>
                      <div className="flex flex-wrap gap-2">
                        {filter.options.map((option) => {
                          const isSelected = selectedFilters[filter.key]?.includes(option.value);
                          
                          return (
                            <button
                              key={option.value}
                              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                                isSelected
                                  ? 'bg-cosmic-blue text-white'
                                  : 'bg-space-light text-gray-300 hover:bg-space-light hover:text-white'
                              }`}
                              onClick={() => handleFilterChange(filter.key, option.value)}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default SearchFilter;