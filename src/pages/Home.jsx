import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Database, Heart, Users, Zap, History } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useFavorites } from '../context/FavoritesContext';
import { useTeams } from '../context/TeamContext';
import { useBattleHistory } from '../context/BattleHistoryContext';
import { fetchPokemons } from '../services/api';

const Home = () => {
  const { favorites } = useFavorites();
  const { teams } = useTeams();
  const { battleHistory } = useBattleHistory();
  const [featuredPokemon, setFeaturedPokemon] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch a random featured Pokémon on component mount
  useEffect(() => {
    const getRandomPokemon = async () => {
      try {
        setIsLoading(true);
        // Get a random offset between 1 and 800 to get a random Pokémon
        const randomOffset = Math.floor(Math.random() * 800);
        const response = await fetchPokemons(1, randomOffset);
        if (response.pokemons && response.pokemons.length > 0) {
          setFeaturedPokemon(response.pokemons[0]);
        }
      } catch (error) {
        console.error('Error fetching featured Pokémon:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getRandomPokemon();
  }, []);

  // Animation variants for staggered reveal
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

  // Feature cards for the homepage
  const featureCards = [
    {
      title: 'Pokédex',
      description: 'Explore all Pokémon with detailed information.',
      icon: <Database size={40} className="text-cosmic-blue" />,
      link: '/pokedex',
      color: 'from-cosmic-blue to-indigo-600',
    },
    {
      title: 'Favorites',
      description: `Save your favorite Pokémon (${favorites.length} saved).`,
      icon: <Heart size={40} className="text-cosmic-pink" />,
      link: '/favorites',
      color: 'from-cosmic-pink to-rose-600',
    },
    {
      title: 'Teams',
      description: `Create and manage your battle teams (${teams.length} teams).`,
      icon: <Users size={40} className="text-cosmic-purple" />,
      link: '/teams',
      color: 'from-cosmic-purple to-fuchsia-600',
    },
    {
      title: 'Battle',
      description: 'Challenge opponents in cosmic Pokémon battles.',
      icon: <Zap size={40} className="text-cosmic-green" />,
      link: '/battle',
      color: 'from-cosmic-green to-emerald-600',
    },
    {
      title: 'History',
      description: `View your battle history (${battleHistory.length} battles).`,
      icon: <History size={40} className="text-cosmic-blue" />,
      link: '/history',
      color: 'from-cosmic-blue to-indigo-600',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-2xl bg-space-medium p-8 md:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-cosmic-blue/20 via-cosmic-purple/20 to-cosmic-pink/20" />
        
        {/* Stars background */}
        <div className="absolute inset-0">
          {[...Array(100)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute bg-white rounded-full"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
              }}
              animate={{
                opacity: [0.2, 1, 0.2],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: Math.random() * 3 + 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <motion.h1
              className="text-4xl md:text-5xl font-bold mb-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-cosmic-blue">Cosmic</span>{' '}
              <span className="text-cosmic-green">Pokémon</span>{' '}
              <span className="text-white">Battle</span>
            </motion.h1>
            
            <motion.p
              className="text-gray-300 text-lg mb-6 max-w-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Explore the cosmic universe of Pokémon, build your teams, and battle in a space-themed adventure!
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Button size="large" onClick={() => {}} iconPosition="right">
                Get Started
              </Button>
            </motion.div>
          </div>
          
          {featuredPokemon && (
            <motion.div
              className="cosmic-float"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cosmic-blue via-cosmic-purple to-cosmic-pink blur-xl opacity-50 transform scale-125" />
                
                {/* Pokémon image */}
                <img
                  src={featuredPokemon.sprites.other['official-artwork'].front_default || featuredPokemon.sprites.front_default}
                  alt={featuredPokemon.name}
                  className="relative z-10 w-40 h-40 md:w-60 md:h-60 object-contain"
                />
              </div>
              
              <div className="mt-4 text-center">
                <h3 className="text-xl font-medium capitalize">{featuredPokemon.name}</h3>
                <p className="text-gray-400">Featured Pokémon</p>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Feature cards */}
      <motion.section
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {featureCards.map((card) => (
          <motion.div key={card.title} variants={itemVariants}>
            <Link to={card.link}>
              <Card className="h-full p-6">
                <div className="flex flex-col items-center text-center h-full">
                  <div className={`mb-4 p-4 rounded-full bg-gradient-to-br ${card.color} bg-opacity-20`}>
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                  <p className="text-gray-400 mb-4">{card.description}</p>
                  <div className="mt-auto">
                    <Button variant="ghost" size="small">
                      Explore {card.title}
                    </Button>
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.section>
    </div>
  );
};

export default Home;