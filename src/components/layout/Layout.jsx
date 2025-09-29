import { useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import Navigation from './Navigation';
import { AnimatePresence, motion } from 'framer-motion';

const Layout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-space-dark text-white flex flex-col">
      <Header toggleMobileMenu={toggleMobileMenu} isMobileMenuOpen={isMobileMenuOpen} />
      
      <div className="flex flex-1">
        {/* Mobile Navigation Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              className="fixed inset-0 bg-space-dark bg-opacity-90 z-40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-4 pt-20">
                <Navigation onNavItemClick={() => setIsMobileMenuOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 p-4 bg-space-medium">
          <Navigation />
        </div>
        
        {/* Main Content */}
        <main className="flex-1 p-4 overflow-x-hidden">
          <div className="app-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default Layout;