import React, { useRef, useState, useEffect } from 'react';
import StageInfoTextSeparator from '../assets/stageInfoTextSeparator.png';
import artemisAudio from '../assets/audios/Artemis.mp3';
import { useLocation } from 'react-router-dom';

export default function AudioDescription({onEnd}) {
    const [currentTime, setCurrentTime] = useState(0);

    const audioRef = useRef(null);
    const location = useLocation();

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            console.log(audioRef.current.currentTime)
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const audioSegments = {
        startingText: [
            { id: 1, start: 0.1, text: "I am self-reliant." },
            { id: 2, start: 2.0, text: "I count on no one but myself." },
            { id: 3, start: 5.0, text: "I am independent." },
            { id: 4, start: 7.0, text: "I keep my distance to stay safe." },
            { id: 5, start: 11.6, text: "I protect myself from being let down." }
        ],

        firstSeparator: {
            start: 16.0,
        },

        middleTexts: {
            title: {
                id: 1,
                start: 16.0,
                text: "WHAT I CARRY FOR YOU"
            },
            listItems: [
                {
                    id: 1,
                    start: 18.0,
                    text: "The need to feel safe by needing no one - even when you’re worn out inside."
                },
                {
                    id: 2,
                    start: 24.6,
                    text: "Distance that keeps disappointment away, but keeps closeness away too."
                },
                {
                    id: 3,
                    start: 30.3,
                    text: "A quiet belief that letting someone care for you is weak or risky."
                }
            ]
        },

        secondSeparator: {
            start: 36.0,
        },

        finalText: {
            start: 37.0,
            text: "Will you talk with me, and look at what your independence has protected you from - and what it has cost you?"
        }
    };

    const handleStart = () => {
        audioRef.current?.play();
    };

  return (
    <div className='audioDescription'>
        <audio
            ref={audioRef}
            src={artemisAudio}
            controls
            preload="auto"
            volume={1}
            autoPlay
            onTimeUpdate={handleTimeUpdate}
            onEnded={onEnd}
            onLoadedData={() => console.log('Audio loaded')}
            onCanPlay={() => console.log('Audio can play')}
            onError={(e) => console.error('Audio error:', e)}
        />
        {/* Starting Paragraph */}
        <p className='startingText'>
            {audioSegments.startingText.map((segment) => {
            const isActive = currentTime >= segment.start

            return (
                <span
                    key={segment.id}
                    style={{
                        opacity: isActive ? 1 : 0,
                        transition: 'opacity 0.3s, background-color 0.3s'
                    }}
                    >
                    {segment.text}{' '}
                </span>
            );
            })}
        </p>

        <img
            src={StageInfoTextSeparator}
            alt="separator"
            style={{
                opacity: currentTime >= audioSegments.firstSeparator.start ? 1 : 0,
                transition: 'opacity 0.3s'
            }}
        />

        <h1
            style={{
                opacity: currentTime >= audioSegments.middleTexts.title.start ? 1 : 0,
                transition: 'opacity 0.3s, background-color 0.3s'
            }}
        >
            {audioSegments.middleTexts.title.text}
        </h1>

        {/* Bulleted List */}
        <ul>
            {audioSegments.middleTexts.listItems.map((item) => {
            const isActive = currentTime >= item.start;

            return (
                <li
                    key={item.id}
                    style={{
                        opacity: isActive ? 1 : 0,
                        transition: 'opacity 0.3s'
                    }}
                >
                {item.text}
                </li>
            );
            })}
        </ul>

        <img
            src={StageInfoTextSeparator}
            alt="separator"
            style={{
                opacity: currentTime >= audioSegments.secondSeparator.start ? 1 : 0,
                transition: 'opacity 0.3s'
            }}
        />

        {/* Final Text */}
        <p
            style={{
                opacity: currentTime >= audioSegments.finalText.start ? 1 : 0,
                transition: 'opacity 0.3s'
            }}
        >
            {audioSegments.finalText.text}
        </p>
    </div>
  );
}