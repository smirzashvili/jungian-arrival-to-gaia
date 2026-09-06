import React from 'react'
import NextButtonImg from '../assets/arrow-right-circle.svg'

function BackButton({isEnabled, onClick, style}) {
  return (
    <button className={`backButton ${isEnabled ? "enabled" : ""}`} onClick={onClick} style={style}>
        <img src={NextButtonImg} />
    </button>
  )
}

export default BackButton