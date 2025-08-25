import { useEffect } from 'react';

export const useRemoveAutofillBackground = () => {
  useEffect(() => {
    // Function to remove autofill background
    const removeAutofillBackground = () => {
      const inputs = document.querySelectorAll('input, textarea, select');
      
      inputs.forEach(input => {
        // Set initial styles
        input.setAttribute('autocomplete', 'off');
        
        // Handle autofill detection
        const handleAnimationStart = (e: AnimationEvent) => {
          if (e.animationName === 'onAutoFillStart') {
            const target = e.target as HTMLElement;
            target.style.backgroundColor = 'transparent';
            target.style.backgroundImage = 'none';
          }
        };
        
        input.addEventListener('animationstart', handleAnimationStart as any, false);
        
        // Cleanup
        return () => {
          input.removeEventListener('animationstart', handleAnimationStart as any);
        };
      });
    };
    
    // Run on mount and after a short delay to catch any dynamic inputs
    removeAutofillBackground();
    const timer = setTimeout(removeAutofillBackground, 1000);
    
    // Cleanup
    return () => {
      clearTimeout(timer);
    };
  }, []);
};
