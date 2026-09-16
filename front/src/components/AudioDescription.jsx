import React, { useRef, useState, useEffect } from 'react';
import StageInfoTextSeparator from '../assets/stageInfoTextSeparator.png';
import { useAudio } from '../context/AudioContext';

export default function AudioDescription({audioBg, audio1, subtitles, audio2, audio3, onNextAudioStep, audioStep, onLoadedMetadata}) {
    const [currentTime, setCurrentTime] = useState(0);

    const audioRef = useRef(null);
    const shouldUpdateTimeRef = useRef(true);

    const { isMuted } = useAudio();

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
        }
    }, [isMuted]);

    useEffect(() => {
        onNextAudioStep(audioStep);

        if(audioStep > 1) {
            const audio = audioRef.current;
            if (!audio) return;

            console.log(audio, audio.duration)
            audio.currentTime = audio.duration;
            handleTimeUpdate();

            shouldUpdateTimeRef.current = false;

            if(audioStep === 2) {
                playAudio(audio2);
            } else if(audioStep === 3) {
                playAudio(audio3);
            }
        }
    }, [audioStep])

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
        audio.muted = isMuted;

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

        // setAudioStep(audioStep + 1);
    }; 

    const renderText = (text, bold = []) => {
        if (!bold.length) return text;

        const escaped = bold.map((phrase) =>
            phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        );

        const regex = new RegExp(`(${escaped.join('|')})`, 'g');

        return text.split(regex).map((part, index) => {
            if (bold.includes(part)) {
            return <strong key={index}>{part}</strong>;
            }

            return part;
        });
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
            onLoadedMetadata={onLoadedMetadata}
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
                        {renderText(segment.text, segment.bold)}{' '}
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
                    {renderText(item.text, item.bold)}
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
            className='finalText'
            style={{
                opacity: currentTime >= subtitles.finalText.start ? 1 : 0,
            }}
        >
            {renderText(subtitles.finalText.text, subtitles.finalText.bold)}
        </p>
    </div>
  );
}