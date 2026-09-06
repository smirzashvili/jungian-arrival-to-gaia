import React, { useRef, useState, useEffect } from 'react';
import StageInfoTextSeparator from '../assets/stageInfoTextSeparator.png';
import { useLocation } from 'react-router-dom';

export default function AudioDescription({audioBg, audio1, subtitles, audio2, audio3, onEnd}) {
    const [currentTime, setCurrentTime] = useState(0);

    const audioRef = useRef(null);
    const audioStepRef = useRef(0);
    const shouldUpdateTimeRef = useRef(true);

    const handleTimeUpdate = () => {
        if (audioRef.current && shouldUpdateTimeRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const playAudio = async (src) => {
        const audio = audioRef.current;

        if (!audio) return;

        audio.src = src;
        audio.currentTime = 0;

        try {
            await audio.play();
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Audio playback failed:', error);
            }
        }
    };

    const handleEnded = () => {
        const audio = audioRef.current;

        if (!audio) return;

        shouldUpdateTimeRef.current = false;

        // audio1 finished for the first time
        if (audioStepRef.current === 0) {
            audioStepRef.current = 1;

            setTimeout(() => {
                playAudio(audio2);
            }, 2000);

            return;
        }

        // audio2 finished for the second time
        if (audioStepRef.current === 1) {
            audioStepRef.current = 2;

            setTimeout(() => {
                playAudio(audio3);
            }, 1000);

            return;
        }

        // audio2 finished
        if (audioStepRef.current === 2) {
            onEnd?.();
        }
    }; 

  return (
    <div className='audioDescription' style={{ backgroundImage: `url("${audioBg}")` }}>
        <audio
            ref={audioRef}
            src={audio1}
            controls
            preload="auto"
            volume={1}
            autoPlay
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onLoadedData={() => console.log('Audio loaded')}
            onCanPlay={() => console.log('Audio can play')}
            onError={(e) => console.error('Audio error:', e)}
        />
        {/* Starting Paragraph */}
        <p className='startingText'>
            {subtitles.startingText.map((segment) => {
            const isActive = currentTime >= segment.start

            return (
                <span
                    key={segment.id}
                    style={{
                        opacity: isActive ? 1 : 0,
                    }}
                    >
                    {segment.text}{' '}
                </span>
            );
            })}
        </p>

        <img
            src={StageInfoTextSeparator}
            className='separator'
            alt="separator"
            style={{
                opacity: currentTime >= subtitles.firstSeparator.start ? 1 : 0,
            }}
        />

        <h1
            style={{
                opacity: currentTime >= subtitles.middleTexts.title.start ? 1 : 0,
            }}
        >
            {subtitles.middleTexts.title.text}
        </h1>

        {/* Bulleted List */}
        <ul>
            {subtitles.middleTexts.listItems.map((item) => {
            const isActive = currentTime >= item.start;

            return (
                <li
                    key={item.id}
                    style={{
                        opacity: isActive ? 1 : 0,
                    }}
                >
                {item.text}
                </li>
            );
            })}
        </ul>

        <img
            src={StageInfoTextSeparator}
            className='separator'
            alt="separator"
            style={{
                opacity: currentTime >= subtitles.secondSeparator.start ? 1 : 0,
            }}
        />

        {/* Final Text */}
        <p
            style={{
                opacity: currentTime >= subtitles.finalText.start ? 1 : 0,
            }}
        >
            {subtitles.finalText.text}
        </p>
    </div>
  );
}