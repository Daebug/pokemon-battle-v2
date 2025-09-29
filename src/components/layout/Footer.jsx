import { FaGithub, FaHeart } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-space-medium py-4 px-6 text-center">
      <div className="app-container">
        <p className="text-sm">
          <span className="text-gray-400">Cosmic Pokémon Battle</span>
          <span className="mx-2">|</span>
          <span className="text-gray-400">Made with</span>
          <FaHeart className="inline mx-1 text-cosmic-pink" />
          <span className="text-gray-400">and</span>
          <FaGithub className="inline mx-1" />
          <span className="text-gray-400">Using PokéAPI</span>
        </p>
        <p className="text-xs text-gray-500 mt-2">
          This is a fan project. Pokémon and all related properties are owned by The Pokémon Company.
        </p>
      </div>
    </footer>
  );
};

export default Footer;