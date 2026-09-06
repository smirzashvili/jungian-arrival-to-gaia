import React from 'react'
import NextButtonImg from '../assets/arrow-right-circle.svg'

function NextButton({isEnabled, onClick, textContent, style}) {
  return (
    <button className={`nextButton ${isEnabled ? "enabled" : ""} ${textContent ? "hasText" : ""}`} onClick={onClick} style={style}>
      {textContent && <p>{textContent}</p>}
      <img src={NextButtonImg} />
    </button>
  )
}

export default NextButton