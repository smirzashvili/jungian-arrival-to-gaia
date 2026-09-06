import React from 'react'
import NextButtonImg from '../assets/arrow-right-circle.svg'

function BackButton({isEnabled, onClick}) {
  return (
    <button className={`backButton ${isEnabled ? "enabled" : ""}`} onClick={onClick}>
        <img src={NextButtonImg} />
    </button>
  )
}

export default BackButton