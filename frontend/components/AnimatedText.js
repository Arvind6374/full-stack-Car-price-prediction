import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const AnimatedText = ({ text, className = '', delay = 0, duration = 0.05, type = 'typewriter' }) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (type === 'typewriter') {
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayText(text.substring(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(interval);
        }
      }, duration * 1000);

      return () => clearInterval(interval);
    }
  }, [text, delay, duration, type]);

  if (type === 'typewriter') {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay }}
      >
        {displayText}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="inline-block w-1 h-6 bg-white ml-1 align-middle"
        ></motion.span>
      </motion.div>
    );
  }

  // Default fade-in animation
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      {text}
    </motion.div>
  );
};

export default AnimatedText;