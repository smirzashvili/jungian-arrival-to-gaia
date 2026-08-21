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
  
  const navigate = useNavigate();

  const handleSelect = (index) => {
    setSelectedStageIndex(index);
  }

  const handleNextStage = () => {
    // setSelectedStageIndex(null);
    navigate(`/coin-stage-info/${selectedStageIndex + 1}`)
  }

  console.log(coinSelectionData[selectedStageIndex], selectedStageIndex)

  return (
    <div className='coinStages'>
      <img className='backgroundSymbol' src={backgroundSymbolImg}/>

      <div className='container'>
        <img className='stagesBg' src={stagesBg}/>

        <h2>HEROINE'S QUEST:</h2>
        <Title />

        {coinStagesData.map((item, i) => {
          return <CoinStageItem key={item.id} index={item.id} text={item.text} image={item.img} onSelect={() => handleSelect(i)}/>
        })}
      </div>
      {selectedStageIndex !== null && <CoinSelectionModal keywordsData={coinSelectionData[selectedStageIndex]} onHide={()=> setSelectedStageIndex(null)} onNextStage={handleNextStage} />}
    </div>
  )
}

export default CoinStages