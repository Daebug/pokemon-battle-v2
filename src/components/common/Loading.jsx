import { motion } from 'framer-motion';

const Loading = ({ size = 'medium', color = 'blue', text = 'Loading...' }) => {
  // Size variations
  const sizeMap = {
    small: {
      outer: 'h-12 w-12',
      inner: 'h-8 w-8',
      text: 'text-sm',
    },
    medium: {
      outer: 'h-20 w-20',
      inner: 'h-12 w-12',
      text: 'text-base',
    },
    large: {
      outer: 'h-32 w-32',
      inner: 'h-20 w-20',
      text: 'text-lg',
    },
  };

  // Color variations
  const colorMap = {
    blue: 'from-cosmic-blue to-indigo-600',
    purple: 'from-cosmic-purple to-fuchsia-600',
    pink: 'from-cosmic-pink to-rose-600',
    green: 'from-cosmic-green to-emerald-600',
    multi: 'from-cosmic-blue via-cosmic-purple to-cosmic-pink',
  };

  // Animation for the spinning outer ring
  const spinnerVariants = {
    animate: {
      rotate: 360,
      transition: {
        repeat: Infinity,
        duration: 1.5,
        ease: "linear",
      },
    },
  };
  
  // Animation for the pulsing inner circle
  const pulseVariants = {
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.7, 1, 0.7],
      transition: {
        repeat: Infinity,
        duration: 2,
        ease: "easeInOut",
      },
    },
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        <motion.div
          className={`rounded-full bg-gradient-to-r ${colorMap[color]} ${sizeMap[size].outer}`}
          variants={spinnerVariants}
          animate="animate"
          style={{ filter: 'blur(4px)' }}
        />
        <motion.div
          className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full bg-space-dark ${sizeMap[size].inner}`}
          variants={pulseVariants}
          animate="animate"
        />
      </div>
      {text && (
        <p className={`mt-4 text-white ${sizeMap[size].text}`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default Loading;