import { motion } from 'framer-motion';

const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = false,
  icon = null,
  iconPosition = 'left',
  type = 'button',
  className = '',
  ...props
}) => {
  // Base classes for all buttons
  const baseClasses = 'cosmic-button inline-flex items-center justify-center font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-space-dark transition-all';
  
  // Size variations
  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg',
  };
  
  // Variant variations
  const variantClasses = {
    primary: 'bg-gradient-to-r from-cosmic-blue to-cosmic-purple hover:shadow-lg focus:ring-cosmic-blue',
    secondary: 'bg-gradient-to-r from-cosmic-purple to-cosmic-pink hover:shadow-lg focus:ring-cosmic-purple',
    success: 'bg-gradient-to-r from-cosmic-green to-cosmic-blue hover:shadow-lg focus:ring-cosmic-green',
    danger: 'bg-gradient-to-r from-cosmic-pink to-cosmic-purple hover:shadow-lg focus:ring-cosmic-pink',
    ghost: 'bg-transparent text-white hover:bg-space-light focus:ring-white',
  };
  
  // Disabled state
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95';
  
  // Width classes
  const widthClasses = fullWidth ? 'w-full' : '';
  
  // Combine all classes
  const buttonClasses = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabledClasses} ${widthClasses} ${className}`;

  return (
    <motion.button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      {...props}
    >
      {icon && iconPosition === 'left' && <span className="mr-2">{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className="ml-2">{icon}</span>}
    </motion.button>
  );
};

export default Button;