import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';

const Header = ({ toggleMobileMenu, isMobileMenuOpen }) => {
  return (
    <header className="bg-space-medium py-4 px-6 shadow-lg relative z-50">
      <div className="flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <div className="cosmic-pulse">
            <motion.div 
              className="h-10 w-10 rounded-full bg-gradient-to-r from-cosmic-blue via-cosmic-purple to-cosmic-pink"
              animate={{ 
                rotate: [0, 180, 360],
                scale: [1, 1.1, 1],
              }}
              transition={{ 
                duration: 8, 
                repeat: Infinity,
                ease: "linear" 
              }}
            />
          </div>
          <div className="ml-3">
            <h1 className="text-2xl font-bold">
              <span className="text-cosmic-blue">C</span>
              <span className="text-cosmic-purple">O</span>
              <span className="text-cosmic-pink">S</span>
              <span className="text-cosmic-blue">M</span>
              <span className="text-cosmic-purple">I</span>
              <span className="text-cosmic-pink">C</span>
            </h1>
            <span className="text-cosmic-green text-sm">POKÉMON BATTLE</span>
          </div>
        </Link>

        {/* Mobile menu button */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 rounded-full hover:bg-space-light transition-colors"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMobileMenuOpen ? (
            <X size={24} className="text-white" />
          ) : (
            <Menu size={24} className="text-white" />
          )}
        </button>
        
        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center space-x-6">
          <Link to="/pokedex" className="text-white hover:text-cosmic-pink transition-colors">
            Pokédex
          </Link>
          <Link to="/favorites" className="text-white hover:text-cosmic-pink transition-colors">
            Favorites
          </Link>
          <Link to="/teams" className="text-white hover:text-cosmic-pink transition-colors">
            Teams
          </Link>
          <Link to="/battle" className="text-white hover:text-cosmic-pink transition-colors">
            Battle
          </Link>
          <Link to="/history" className="text-white hover:text-cosmic-pink transition-colors">
            History
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;