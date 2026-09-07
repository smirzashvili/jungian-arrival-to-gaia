import React from 'react'
import HomeButtonImg from '../assets/homeIcon.png'
import { useNavigate } from 'react-router-dom'

function HomeButton() { 

    const navigate = useNavigate();

  return (
    <button className={`homeButton`} onClick={() => navigate('../coin-stages')}>
      <img src={HomeButtonImg} />
    </button>
  )
}

export default HomeButton