import React from 'react'
import NextButtonImg from '../assets/arrow-right-circle.svg'

function NextButton({isEnabled, onClick}) {
  return (
    <button className={`nextButton ${isEnabled ? "enabled" : ""}`} onClick={onClick}>
        <img src={NextButtonImg} />
    </button>
  )
}

export default NextButton