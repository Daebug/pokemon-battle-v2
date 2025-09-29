import { motion } from 'framer-motion';

const PokemonStats = ({ stats }) => {
  // Function to determine the color based on stat value
  const getStatColor = (value) => {
    if (value < 50) return 'from-red-500 to-red-700';
    if (value < 70) return 'from-yellow-500 to-yellow-700';
    if (value < 90) return 'from-green-500 to-green-700';
    return 'from-cosmic-blue to-cosmic-purple';
  };

  // Function to format stat name for display
  const formatStatName = (statName) => {
    switch (statName) {
      case 'hp':
        return 'HP';
      case 'attack':
        return 'Attack';
      case 'defense':
        return 'Defense';
      case 'special-attack':
        return 'Sp. Atk';
      case 'special-defense':
        return 'Sp. Def';
      case 'speed':
        return 'Speed';
      default:
        return statName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  // Calculate maximum stat value for scaling the bars
  const maxStatValue = Math.max(...stats.map(stat => stat.base_stat), 100);

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold mb-4">Base Stats</h3>
      
      <div className="space-y-3">
        {stats.map((stat, index) => (
          <div key={stat.stat.name} className="space-y-1">
            <div className="flex justify-between">
              <span className="text-sm font-medium">{formatStatName(stat.stat.name)}</span>
              <span className="text-sm">{stat.base_stat}</span>
            </div>
            
            <div className="h-3 bg-space-light rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${getStatColor(stat.base_stat)} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${(stat.base_stat / maxStatValue) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Total stats calculation */}
      <div className="pt-2 border-t border-space-light">
        <div className="flex justify-between">
          <span className="font-bold">Total</span>
          <span className="font-bold">
            {stats.reduce((total, stat) => total + stat.base_stat, 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PokemonStats;