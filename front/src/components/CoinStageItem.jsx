import React from 'react'
import stageFrame from '../assets/stageFrame.png'
import { useNavigate } from 'react-router-dom'

function CoinStageItem({index, text, image, onSelect}) {

  const navigate = useNavigate();

  return (
    <div className='coinStageItem'>
        <h3>{index}</h3>
        <div className='imageContainer' onClick={onSelect}>
            <img src={stageFrame}/>
            <img src={image}/>
        </div>
        <div className='textContainer'>
            <p>{text}</p>
        </div>
    </div>
  )
}

export default CoinStageItem