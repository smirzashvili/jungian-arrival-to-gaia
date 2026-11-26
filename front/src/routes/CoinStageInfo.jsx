import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import AudioDescription from '../components/AudioDescription'
import NextButton from '../components/NextButton';
import goddessesData from '../data/goddesses.js';
import BackButton from '../components/BackButton.jsx';
import nextButtonContentsData from '../data/nextButtonContents.js';
import HomeButton from '../components/HomeButton.jsx';
import { useSocket } from '../context/SocketContext';

function CoinStageInfo({setActiveGoddessIndex, setCompletedGoddesses}) {
    const [goddessData, setGoddessData] = useState(null);
    const [nextButtonContent, setNextButtonContent] = useState(null);
    const [isNextButtonEnabled, setIsNextButtonEnabled] = useState(false);

    const { index } = useParams();

    const navigate = useNavigate();
    const location = useLocation();
    const { socket } = useSocket();

    const stepIndex = location.state?.stepIndex ?? 1;
    const initialAudioStepIndex = location.state?.audioStep ?? 1;

    const [step, setStep] = useState(stepIndex);
    const [audioStep, setAudioStep] = useState(initialAudioStepIndex);
    const [isInitialStep, setIsInitialStep] = useState(true);

    const hasNotCompensatoryGoddess = location.pathname.includes('/10');

    useEffect(() => {
        setGoddessData(goddessesData[Number(index) - 1]);
        setActiveGoddessIndex([Number(index), step === 1 ? 1 : 2])
        if(step === 1 || step === 3) {
            handleNextAudioStep();
        }
        // setCompletedGoddesses([]);
    }, [])

    useEffect(() => {
        if(step > 2) {
            setActiveGoddessIndex([Number(index), 2])
        } else {
            setActiveGoddessIndex([Number(index), 1])
        }
        if(step === 1 || step === 3) {
            handleNextAudioStep();
        }
    }, [step])

    useEffect(() => {
        if (!socket) return;

        const handleNavigate = ({ route, state }) => {
            navigate(route, { state });
        };

        const handleProgress = ({
            stageNumber,
            stepIndex,
            audioStepIndex,
        }) => {
            // Ignore progress belonging to another goddess stage.
            if (stageNumber !== Number(index) - 1) return;

            if(stepIndex === 1 || stepIndex === 3) {
                setIsInitialStep(true);
            } else {
                setIsInitialStep(false);
            }

            setStep(stepIndex);
            setAudioStep(audioStepIndex);
            setIsNextButtonEnabled(false);
        };

        const handleVideoScreen = ({ stageNumber, stepIndex }) => {
            if (stageNumber !== Number(index) - 1) return;
            if (stepIndex !== step) return;

            setIsInitialStep(false);
        };

        socket.on('journey:navigate', handleNavigate);
        socket.on('journey:progress', handleProgress);
        socket.on('video:screen', handleVideoScreen);

        return () => {
            socket.off('journey:navigate', handleNavigate);
            socket.off('journey:progress', handleProgress);
            socket.off('video:screen', handleVideoScreen);
        };
    }, [socket, navigate]);

    const syncNavigate = (route, state = {}) => {
        if (!socket) return;

        socket.emit('journey:navigate', {
            currentStep: state.stepIndex ?? step,
            route,
            state,
        });
    };

    const syncProgress = (stepIndex, audioStepIndex) => {
        socket?.emit('journey:progress', {
            stageNumber: Number(index) - 1,
            stepIndex,
            audioStepIndex,
        });
    };

    const handleNextClick = () => {
        setIsInitialStep(false);
        setIsNextButtonEnabled(false);

        if ((step === 2 || step === 4) && audioStep === 3) {
            setCompletedGoddesses(prev => [
                ...prev,
                {
                    name: step === 2 ? goddessData.first.name : goddessData.second.name,
                    image: step === 2 ? goddessData.first.image : goddessData.second.image,
                },
            ]);
            setIsInitialStep(true);
        }
        
        if(step === 4 && audioStep === 3) {
            syncProgress(step, audioStep);
            syncNavigate('../coin-generation');
            return;
        }

        const shouldChangeStep = (step === 1 || step === 3) || ((step === 2 || step === 4) && (audioStep !== 1 && audioStep !== 2));
        if(shouldChangeStep) {
            if(hasNotCompensatoryGoddess && step === 2 && audioStep === 3) {
                syncProgress(step, audioStep);
                syncNavigate('../coin-generation');
                return;
            }
            syncProgress(step + 1, 1);

            setStep(step + 1);
            setAudioStep(1);
        } else {
            syncProgress(step, audioStep + 1);

            setAudioStep(audioStep + 1);
        }
    }

    const handleBackClick = () => {
        setIsInitialStep(false);
        if(step === 1) {
            syncProgress(1, 1);
            syncNavigate('../coin-stages');
        } else {
            syncProgress(step - 1, 1);

            setStep(step - 1);
            setAudioStep(1);

            if(step - 1 === 1 || step - 1 === 3) {
                setIsInitialStep(true);
            }
        }
    }

    const handleStepEnd = () => {
        // setNextButtonEnabled(true);
    }

    const handleNextAudioStep = (finishedAudioStep) => {
        setIsNextButtonEnabled(false);
        if(finishedAudioStep) {
            if(hasNotCompensatoryGoddess && finishedAudioStep === 3) {
                setNextButtonContent('');
                return;
            }
            setNextButtonContent(nextButtonContentsData[step][finishedAudioStep - 1]);
        } else {
            setNextButtonContent(nextButtonContentsData[step]);
        }
    }

    const handleInitialStepClick = () => {
        socket?.emit('video:screen', {
            stageNumber: Number(index) - 1,
            stepIndex: step,
        });

        setIsInitialStep(false);
    };

  return (
    <div className='coinStageInfo'>
        {
        step === 1 ? isInitialStep ? 
        <>
            <h1 className='initialStepTitle'>{goddessData?.first.name}</h1>
            <video className='initialStepVideo' src={goddessData?.first.video2} alt="" onLoadedMetadata={(e) => {e.currentTarget.currentTime = 2;}} />
        </> :
        <div className='firstGoddessVideo'>
           <VideoPlayer src={goddessData?.first.video1} onEnd={handleStepEnd} onLoadedMetadata={() => setIsNextButtonEnabled(true)} syncId={`stage-${index}-first-main`} />
        </div>
        : step === 2 ? <div className='firstGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={goddessData?.first.video2} isAlwaysMuted={true} showPause={false} showReplay={false} onLoadedMetadata={() => {}} syncId={`stage-${index}-first-background`} />
            </div>
            <AudioDescription 
                audioBg={goddessData?.first.audioBg}
                audio1={goddessData?.first.audio1}  
                subtitles={goddessData?.first.subtitles}  
                audio2={goddessData?.first.audio2}  
                audio3={goddessData?.first.audio3}  
                onEnd={handleStepEnd} 
                onNextAudioStep={handleNextAudioStep}
                audioStep={audioStep}
                setAudioStep={setAudioStep}
                onLoadedMetadata={() => setIsNextButtonEnabled(true)}
            />
        </div>
        : step === 3 ? isInitialStep ? 
        <>
            <h1 className='initialStepTitle'>{goddessData?.second.name}</h1>
            <video className='initialStepVideo' src={goddessData?.second.video2} alt="" onLoadedMetadata={(e) => {e.currentTarget.currentTime = 2;}} />
        </> :
        <div className='secondGoddessVideo'>
           <VideoPlayer src={goddessData?.second.video1} onEnd={handleStepEnd} onLoadedMetadata={() => setIsNextButtonEnabled(true)} syncId={`stage-${index}-second-main`} />
        </div>
        : <div className='secondGoddessInfo'>
            <div className='redLine'></div>
            <div className='videoContainer'>
                <VideoPlayer src={goddessData?.second.video2} isAlwaysMuted={true} showPause={false} showReplay={false} onLoadedMetadata={() => {}} syncId={`stage-${index}-second-background`} />
            </div>
            <AudioDescription 
                audioBg={goddessData?.second.audioBg}
                audio1={goddessData?.second.audio1}  
                subtitles={goddessData?.second.subtitles}  
                audio2={goddessData?.second.audio2}  
                audio3={goddessData?.second.audio3}  
                onEnd={handleStepEnd} 
                onNextAudioStep={handleNextAudioStep}
                audioStep={audioStep}
                setAudioStep={setAudioStep}
                onLoadedMetadata={() => setIsNextButtonEnabled(true)}
            />
        </div>
        }

        <div className='controlButtons'>
            <HomeButton />
            <BackButton onClick={handleBackClick} isEnabled={true} style={{position: 'static'}}/>
            {isInitialStep && <NextButton onClick={handleInitialStepClick} isEnabled={true} textContent={"Play Video"} style={{position: 'static'}} additionalClassName={'initialStep'} /> }
            <NextButton onClick={handleNextClick} isEnabled={isInitialStep ? true : isNextButtonEnabled} textContent={nextButtonContent} style={{position: 'static'}} />
        </div>
    </div>
  )
}

export default CoinStageInfo