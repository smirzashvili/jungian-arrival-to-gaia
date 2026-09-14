import { useState, useEffect } from 'react';
import FullScreenOn from '../assets/fullscreenOn.svg';
import FullScreenOff from '../assets/fullscreenOff.svg';

function FullscreenButton() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        handleFullscreenChange
      );
    };
  }, []);

  return (
    <img 
        className="fullscreenButton" 
        src={!isFullscreen ? FullScreenOn : FullScreenOff} 
        onClick={toggleFullscreen} 
    />
  );
}

export default FullscreenButton;