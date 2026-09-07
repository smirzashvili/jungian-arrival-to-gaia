import React from 'react'
import stageFrame from '../assets/stageFrame.png'
import { useNavigate } from 'react-router-dom'

function CoinStageItem({i, index, text, image, onSelect, actionStageIndex, onNextStage}) {

  const navigate = useNavigate();

  return (
    <div className={`coinStageItem ${actionStageIndex === i ? 'noHover' : ''}`}>
      <h3>{index}</h3>
      <div className='imageContainer' onClick={onSelect}>
          <img src={stageFrame}/>
          <img src={image}/>
      </div>
      <div className='textContainer'>
          <p>{text}</p>
      </div>

      {actionStageIndex === i && (
        <div className="stageActions">
          <button
            className="stageActionButton shadow"
            onClick={() => onNextStage(1)}
          >
            Meet the Shadow Goddess
          </button>

          <button
            className="stageActionButton compensatory"
            onClick={() => onNextStage(3)}
          >
            Meet the Compensatory Goddess
          </button>
        </div>
      )}
    </div>
  )
}

export default CoinStageItem