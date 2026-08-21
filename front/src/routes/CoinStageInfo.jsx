import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import AudioDescription from '../components/AudioDescription'
import NextButton from '../components/NextButton';

function CoinStageInfo() {
    const [isNextButtonEnabled, setNextButtonEnabled] = useState(true);

    const { index } = useParams();

    const [step, setStep] = useState(1)

    useEffect(() => {
        // setTimeout(() => {
        //     setStep(step + 1)
        // }, 2000)
    }, [step])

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
           <VideoPlayer src={"https://pub-f340306e87924927975e783469fc85ce.r2.dev/gaya/7.1%20Lakshmi.mp4"} onEnd={handleStepEnd} />
        </div>
        : step === 2 ? <div className='firstGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={"https://pub-f340306e87924927975e783469fc85ce.r2.dev/gaya/7.1%20Lakshmi.mp4"} />
            </div>
            <AudioDescription onEnd={handleStepEnd} />
        </div>
        : step === 3 ? <div className='secondGoddessVideo'>
           <VideoPlayer src={"https://pub-f340306e87924927975e783469fc85ce.r2.dev/gaya/7.1%20Lakshmi.mp4"} onEnd={handleStepEnd} />
        </div>
        : <div className='secondGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={"https://pub-f340306e87924927975e783469fc85ce.r2.dev/gaya/7.1%20Lakshmi.mp4"} />
            </div>
            <AudioDescription onEnd={handleStepEnd} />
        </div>
        }

        <NextButton onClick={handleNextClick} isEnabled={isNextButtonEnabled}/>
    </div>
  )
}

export default CoinStageInfo