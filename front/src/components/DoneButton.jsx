import React from 'react'

function DoneButton({isEnabled, onClick, textContent, style}) {
  return (
    <button className={`doneButton ${isEnabled ? "enabled" : ""} ${textContent ? "hasText" : ""}`} onClick={onClick} style={style}>
      {textContent && <p>{textContent}</p>}
      {!textContent && '✓'}
    </button>
  )
}

export default DoneButton