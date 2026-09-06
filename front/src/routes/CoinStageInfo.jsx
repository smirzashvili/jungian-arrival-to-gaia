import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import AudioDescription from '../components/AudioDescription'
import NextButton from '../components/NextButton';
import goddessesData from '../data/goddesses.js';
import BackButton from '../components/BackButton.jsx';

function CoinStageInfo({setActiveGoddessIndex}) {
    const [goddessData, setGoddessData] = useState(null);
    
    const { index } = useParams();

    const navigate = useNavigate();
    const location = useLocation();
    
    const stepIndex = location.state?.stepIndex ?? 1;

    const [step, setStep] = useState(stepIndex);

    useEffect(() => {
        setGoddessData(goddessesData[Number(index) - 1]);
        setActiveGoddessIndex([Number(index), step === 1 ? 1 : 2])
    }, [])

    useEffect(() => {
        if(step > 2) {
            setActiveGoddessIndex([Number(index), 2])
        } else {
            setActiveGoddessIndex([Number(index), 1])
        }
    }, [step])

    const handleNextClick = () => {
        setStep(step + 1);
        // setNextButtonEnabled(false);
    }

    const handleBackClick = () => {
        if(step === 1) {
            navigate('../coin-stages')
        } else {
            setStep(step - 1);
        }
    }

    const handleStepEnd = () => {
        // setNextButtonEnabled(true);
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
                <VideoPlayer src={goddessData?.first.video2} isMuted={true} showPause={false} showReplay={false} showMute={false} />
            </div>
            <AudioDescription 
                audioBg={goddessData?.first.audioBg}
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
                <VideoPlayer src={goddessData?.second.video2} isMuted={true} showPause={false} showReplay={false} showMute={false} />
            </div>
            <AudioDescription 
                audioBg={goddessData?.second.audioBg}
                audio1={goddessData?.second.audio1}  
                subtitles={goddessData?.second.subtitles}  
                audio2={goddessData?.second.audio2}  
                audio3={goddessData?.second.audio3}  
                onEnd={handleStepEnd} 
            />
        </div>
        }

        <BackButton onClick={handleBackClick} isEnabled={true}/>
        <NextButton onClick={handleNextClick} isEnabled={true}/>
    </div>
  )
}

export default CoinStageInfo