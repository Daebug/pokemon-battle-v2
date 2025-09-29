import { Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Context Providers
import { FavoritesProvider } from './context/FavoritesContext';
import { TeamProvider } from './context/TeamContext';
import { BattleHistoryProvider } from './context/BattleHistoryContext';

// Layout
import Layout from './components/layout/Layout';

// Pages
import Home from './pages/Home';
import Pokedex from './pages/Pokedex';
import PokemonDetails from './pages/PokemonDetails';
import Favorites from './pages/Favorites';
import Teams from './pages/Teams';
import Battle from './pages/Battle';
import History from './pages/History';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time to show the loading animation
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-space-dark">
        <div className="cosmic-pulse">
          <div className="text-4xl font-bold text-center mb-4">
            <span className="text-cosmic-blue">C</span>
            <span className="text-cosmic-purple">O</span>
            <span className="text-cosmic-pink">S</span>
            <span className="text-cosmic-blue">M</span>
            <span className="text-cosmic-purple">I</span>
            <span className="text-cosmic-pink">C</span>
          </div>
          <div className="text-2xl text-center">
            <span className="text-cosmic-green">POKÉMON</span>
            <span className="text-white ml-2">BATTLE</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FavoritesProvider>
      <TeamProvider>
        <BattleHistoryProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/pokedex" element={<Pokedex />} />
              <Route path="/pokemon/:id" element={<PokemonDetails />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/battle" element={<Battle />} />
              <Route path="/history" element={<History />} />
            </Routes>
          </Layout>
        </BattleHistoryProvider>
      </TeamProvider>
    </FavoritesProvider>
  );
}

export default App;