import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  onClick,
  hover = true,
  glowing = false,
  ...props
}) => {
  const baseClasses = 'cosmic-card p-4 overflow-hidden';
  const hoverClasses = hover ? 'hover:shadow-lg transition-all duration-300' : '';
  const glowingClasses = glowing ? 'shadow-glow' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';
  
  const cardClasses = `${baseClasses} ${hoverClasses} ${glowingClasses} ${clickableClasses} ${className}`;

  return (
    <motion.div
      className={cardClasses}
      onClick={onClick}
      whileHover={hover ? { y: -5, scale: 1.02 } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;