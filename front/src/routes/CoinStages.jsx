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
      setSelectedStageIndex(stageNumber);
    };

    const handleModalClose = () => {
        setSelectedStageIndex(null);
    };

    const handleCoinSelected = ({ stageNumber, coinId }) => {
      coinId = Number(coinId)
      setSelectedCoins(prev => {
        const updated = { ...prev }

        if (coinId === undefined) {
          delete updated[stageNumber]
        } else {
          updated[stageNumber] = coinId
        }

        return updated
      })
    };

    const handleActionOpen = ({ stageNumber }) => {
      setActionStageIndex(stageNumber);
    };

    const handleNavigate = ({ route, currentStep }) => {
      if (!route) return

      navigate(route, {
          state: {
              stepIndex: currentStep
          }
      })
    }

    socket.on('stage:modal:open', handleModalOpen);
    socket.on('stage:modal:close', handleModalClose);
    socket.on('stage:coin:selected', handleCoinSelected);
    socket.on('stage:action:open', handleActionOpen);
    socket.on('journey:navigate', handleNavigate);

    return () => {
      socket.off('stage:modal:open', handleModalOpen);
      socket.off('stage:modal:close', handleModalClose);
      socket.off('stage:coin:selected', handleCoinSelected);
      socket.off('stage:action:open', handleActionOpen);
      socket.off('journey:navigate', handleNavigate);
    };
  }, [socket, selectedCoins, navigate]);

  const handleSelect = (index) => {
    socket?.emit('stage:modal:open', {
      stageNumber: index,
    });
  }

  const handleCoinSelect = (coin) => {
    if (selectedStageIndex === null) return;

    socket?.emit('stage:coin:selected', {
      stageNumber: selectedStageIndex,
      coinId: coin ?? null,
    });
  }

  const handleHideModal = () => {
    socket?.emit('stage:modal:close');
  };

  const handleNextStage = (stepIndex) => {
    if (actionStageIndex === null) return;
    // setSelectedStageIndex(null);
    socket?.emit('journey:navigate', {
      currentStep: stepIndex,
      route: `../coin-stage-info/${actionStageIndex + 1}`,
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
        selectedCoin={
          selectedCoins[selectedStageIndex] ?? null
        }
        onHide={handleHideModal} 
        // onNextStage={handleNextStage} 
        onCoinSelect={handleCoinSelect}
      />}
    </div>
  )
}

export default CoinStages