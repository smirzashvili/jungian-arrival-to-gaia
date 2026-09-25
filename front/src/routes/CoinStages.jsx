import React, { useState } from 'react'
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import stagesBg from '../assets/stagesBg.png'
import CoinStageItem from '../components/CoinStageItem'
import coinStagesData from "../data/coinStages"
import CoinSelectionModal from '../components/CoinSelectionModal'
import coinSelectionData from "../data/coinSelection";
import { useNavigate } from 'react-router-dom'
import Title from '../components/Title'

function CoinStages() {
  const [selectedStageIndex, setSelectedStageIndex] = useState(null)
  const [selectedCoins, setSelectedCoins] = useState({})
  const [actionStageIndex, setActionStageIndex] = useState(null)

  const navigate = useNavigate();

  const handleSelect = (index) => {
    if (selectedCoins[index]) {
      setActionStageIndex(index);
      return;
    }

    setSelectedStageIndex(index);
  }

  const handleCoinSelect = (coin) => {
    setSelectedCoins(prev => {
      const updated = { ...prev }

      if (coin === undefined) {
        delete updated[selectedStageIndex]
      } else {
        updated[selectedStageIndex] = coin
      }

      return updated
    })
  }

  const handleNextStage = (stepIndex) => {
    // setSelectedStageIndex(null);
    navigate(`../coin-stage-info/${actionStageIndex + 1}`, {
      state: {
          stepIndex
      }
    });
  }

  return (
    <div className='coinStages'>
      <img className='backgroundSymbol' src={backgroundSymbolImg}/>

      <div className='container'>
        <img className='stagesBg' src={stagesBg}/>

        <h2>HEROINE'S QUEST:</h2>
        <Title />

        {coinStagesData.map((item, i) => {
          const hasNotCompensatoryGoddess = i === coinStagesData.length - 1;
          return (<CoinStageItem
            key={i}
            i={i}
            index={item.id}
            text={item.text}
            hoverTextTitle={item.hoverTextTitle}
            hoverTextDescription={item.hoverTextDescription}
            image={item.img}
            onSelect={() => handleSelect(i)}
            actionStageIndex={actionStageIndex}
            onNextStage={handleNextStage} 
            hasNotCompensatoryGoddess={hasNotCompensatoryGoddess}
          />
        )})}
      </div>
      {selectedStageIndex !== null && <CoinSelectionModal 
        keywordsData={coinSelectionData[selectedStageIndex]} 
        onHide={()=> setSelectedStageIndex(null)} 
        // onNextStage={handleNextStage} 
        onCoinSelect={handleCoinSelect}
      />}
    </div>
  )
}

export default CoinStages