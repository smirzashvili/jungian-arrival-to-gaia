import React, { useEffect, useState } from 'react'
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import stagesBg from '../assets/stagesBg.png'
import CoinStageItem from '../components/CoinStageItem'
import coinStagesData from "../data/coinStages"
import CoinSelectionModal from '../components/CoinSelectionModal'
import coinSelectionData from "../data/coinSelection";
import { useNavigate } from 'react-router-dom'
import Title from '../components/Title'
import { useSocket } from '../context/SocketContext';

function CoinStages() {
  const [selectedStageIndex, setSelectedStageIndex] = useState(null)
  const [selectedCoins, setSelectedCoins] = useState({})
  const [actionStageIndex, setActionStageIndex] = useState(null)

  const navigate = useNavigate();
  const { socket, connected } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleModalOpen = ({ stageNumber }) => {
        setSelectedStageIndex(stageNumber - 1);
    };

    const handleModalClose = () => {
        setSelectedStageIndex(null);
    };

    const handleCoinSelected = ({ stageNumber, coinId }) => {
      setSelectedCoins((prev) => ({
          ...prev,
          [stageNumber]: coinId,
      }));
    };

    socket.on('stage:modal:open', handleModalOpen);
    socket.on('stage:modal:close', handleModalClose);
    socket.on('stage:coin:selected', handleCoinSelected);

    return () => {
      socket.off('stage:modal:open', handleModalOpen);
      socket.off('stage:modal:close', handleModalClose);
      socket.off('stage:coin:selected', handleCoinSelected);
    };
  }, [socket]);

  const handleSelect = (index) => {
    if (selectedCoins[index]) {
      setActionStageIndex(index);
      return;
    }

    setSelectedStageIndex(index);

    socket?.emit('stage:modal:open', {
      stageNumber: index + 1,
    });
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

    socket?.emit('stage:coin:selected', {
      stageNumber: selectedStageIndex + 1,
      coinId: coin ?? null,
    });
  }

  const handleHideModal = () => {
    setSelectedStageIndex(null);
    socket?.emit('stage:modal:close');
  };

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
        onHide={handleHideModal} 
        // onNextStage={handleNextStage} 
        onCoinSelect={handleCoinSelect}
      />}
    </div>
  )
}

export default CoinStages