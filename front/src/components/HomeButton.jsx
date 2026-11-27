import React from 'react'
import HomeButtonImg from '../assets/homeIcon.png'
import { useNavigate } from 'react-router-dom'
import { useSocket } from '../context/SocketContext';

function HomeButton() { 

  const { socket } = useSocket();

    const navigate = useNavigate();
  
  const handleHomeClick = () => {
    navigate('../coin-stages');
    socket?.emit('journey:navigate', {
        currentStep: 'COIN_SELECTION',
        route: '../coin-stages',
        state: {},
    });
  };

  return (
    <button className={`homeButton`} onClick={handleHomeClick}>
      <img src={HomeButtonImg} />
    </button>
  )
}

export default HomeButton