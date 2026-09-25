import React, {useState} from 'react'
import stageFrame from '../assets/stageFrame.png'
import { useNavigate } from 'react-router-dom'

function CoinStageItem({i, index, text, image, onSelect, actionStageIndex, onNextStage, hoverTextTitle, hoverTextDescription, hasNotCompensatoryGoddess}) {
  const [showHoverText, setShowHoverText] = useState(false);

  const handleImageClick = () => {
    const isMobile = window.matchMedia('(hover: none)').matches;

    if (isMobile && !showHoverText) {
      // First tap: only show the description
      setShowHoverText(true);
      return;
    }

    // Desktop click OR second mobile tap
    onSelect();
  };

  return (
    <div className={`coinStageItem ${actionStageIndex === i ? 'noHover' : ''}`}>
      <h3>{index}</h3>
      <div className='imageContainer' onClick={handleImageClick}>
          <img src={stageFrame}/>
          <img src={image}/>

        <div className="hoverText">
          <h4>{hoverTextTitle}</h4>
          <p>{hoverTextDescription}</p>
        </div>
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
            Meet the Mirroring Goddess
          </button>

          {!hasNotCompensatoryGoddess &&
            <button
              className="stageActionButton compensatory"
              onClick={() => onNextStage(3)}
            >
              Meet the Guiding Goddess
            </button>
          }
        </div>
      )}
    </div>
  )
}

export default CoinStageItem