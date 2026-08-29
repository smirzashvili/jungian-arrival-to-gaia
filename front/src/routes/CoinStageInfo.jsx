import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import AudioDescription from '../components/AudioDescription'
import NextButton from '../components/NextButton';
import goddessesData from '../data/goddesses.js';

function CoinStageInfo() {
    const [isNextButtonEnabled, setNextButtonEnabled] = useState(false);
    const [goddessData, setGoddessData] = useState(null);
    const [step, setStep] = useState(1);

    const { index } = useParams();

    useEffect(() => {
        setGoddessData(goddessesData[Number(index) - 1]);
    }, [])

    const handleNextClick = () => {
        setStep(step + 1);
        setNextButtonEnabled(false);
    }

    const handleStepEnd = () => {
        setNextButtonEnabled(true);
    }

  return (
    <div className='coinStageInfo'>
        {
        step === 1 ? <div className='firstGoddessVideo'>
           <VideoPlayer src={goddessData?.first.video1} onEnd={handleStepEnd} />
        </div>
        : step === 2 ? <div className='firstGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={goddessData?.first.video2} isMuted={true} />
            </div>
            <AudioDescription 
                audio1={goddessData?.first.audio1}  
                subtitles={goddessData?.first.subtitles}  
                audio2={goddessData?.first.audio2}  
                audio3={goddessData?.first.audio3}  
                onEnd={handleStepEnd} 
            />
        </div>
        : step === 3 ? <div className='secondGoddessVideo'>
           <VideoPlayer src={goddessData?.second.video1} onEnd={handleStepEnd} />
        </div>
        : <div className='secondGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={goddessData?.second.video2} isMuted={true} />
            </div>
            <AudioDescription 
                audio1={goddessData?.second.audio1}  
                subtitles={goddessData?.second.subtitles}  
                audio2={goddessData?.second.audio2}  
                audio3={goddessData?.second.audio3}  
                onEnd={handleStepEnd} 
            />
        </div>
        }

        <NextButton onClick={handleNextClick} isEnabled={isNextButtonEnabled}/>
    </div>
  )
}

export default CoinStageInfo