import { NavLink } from 'react-router-dom';
import { Home, Database, Heart, Users, Zap, History } from 'lucide-react';
import { motion } from 'framer-motion';

const Navigation = ({ onNavItemClick = () => {} }) => {
  const navItems = [
    { to: '/', icon: <Home size={20} />, label: 'Home' },
    { to: '/pokedex', icon: <Database size={20} />, label: 'Pokédex' },
    { to: '/favorites', icon: <Heart size={20} />, label: 'Favorites' },
    { to: '/teams', icon: <Users size={20} />, label: 'Teams' },
    { to: '/battle', icon: <Zap size={20} />, label: 'Battle' },
    { to: '/history', icon: <History size={20} />, label: 'History' },
  ];

  return (
    <nav className="space-y-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex items-center px-4 py-3 rounded-lg transition-all ${
              isActive
                ? 'bg-space-light text-cosmic-pink'
                : 'text-white hover:bg-space-light hover:text-cosmic-blue'
            }`
          }
          onClick={onNavItemClick}
        >
          {({ isActive }) => (
            <>
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: isActive ? 1.1 : 1 }}
                transition={{ duration: 0.2 }}
                className="mr-3"
              >
                {item.icon}
              </motion.div>
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <motion.div
                  className="ml-auto h-2 w-2 rounded-full bg-cosmic-pink"
                  layoutId="nav-indicator"
                  transition={{ duration: 0.2, type: "spring" }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default Navigation;