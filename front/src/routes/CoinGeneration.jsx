import React, { useEffect, useRef, useState } from 'react';
import OpenAI from 'openai';
import AIPromptTextData from '../data/AIPromptText';
import backgroundSymbolImg from '../assets/backgroundSymbol.png';
import { useNavigate } from 'react-router-dom';
import NextButton from '../components/NextButton';
import HomeButton from '../components/HomeButton';
import { useSocket } from '../context/SocketContext';

function CoinGeneration({setGeneratedCoinSrc}) {
    const [isGenerateButtonEnabled, setIsGenerateButtonEnabled] = useState(false);

    const [state, setState] = useState({
        x1: '',
        x2: '',
    });

    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { socket } = useSocket();

    const applyingRemoteUpdate = useRef(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        const newState = {
            ...state,
            [name]: value,
        };

        setState(newState);

        setIsGenerateButtonEnabled(
            newState.x1.trim() !== '' &&
            newState.x2.trim() !== ''
        );

        if (!applyingRemoteUpdate.current) {
            socket?.emit('coin:generation:input', newState);
        }
    };

    useEffect(() => {
        if (!socket) return;

        const handleRemoteInput = (newState) => {
            applyingRemoteUpdate.current = true;

            setState(newState);

            setIsGenerateButtonEnabled(
                newState.x1.trim() !== '' &&
                newState.x2.trim() !== ''
            );

            applyingRemoteUpdate.current = false;
        };

        const handleJourneyNavigate = ({ route, state } = {}) => {
            if (!route) return;

            navigate(route, { state });
        };

        socket.on('coin:generation:input', handleRemoteInput);
        socket.on('journey:navigate', handleJourneyNavigate);

        return () => {
            socket.off('coin:generation:input', handleRemoteInput);
            socket.off('journey:navigate', handleJourneyNavigate);
        };
    }, [socket]);

    useEffect(() => {
        if (!socket) return;

        const handleGenerationStarted = () => {
            setLoading(true);
            setImage(null);
        };

        const handleGenerationCompleted = ({ imageUrl }) => {
            setImage(imageUrl);
            setGeneratedCoinSrc(imageUrl);
            setLoading(false);
        };

        const handleGenerationFailed = () => {
            setLoading(false);
        };

        socket.on('coin:generation:started', handleGenerationStarted);
        socket.on('coin:generation:completed', handleGenerationCompleted);
        socket.on('coin:generation:failed', handleGenerationFailed);

        return () => {
            socket.off('coin:generation:started', handleGenerationStarted);
            socket.off('coin:generation:completed', handleGenerationCompleted);
            socket.off('coin:generation:failed', handleGenerationFailed);
        };
    }, [socket, setGeneratedCoinSrc]);

    const handleGenerate = async (e) => {
        e.preventDefault();

        if (!state.x1.trim() || !state.x2.trim()) {
            return;
        }

        setLoading(true);
        setImage(null);

        socket?.emit('coin:generation:started');

        const prompt = AIPromptTextData
            .replaceAll('X1', state.x1.trim())
            .replaceAll('X2', state.x2.trim());

        try {
            const openai = new OpenAI({
                apiKey: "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",
                dangerouslyAllowBrowser: true,
            });

            const result = await openai.images.generate({
                model: 'gpt-image-1.5',
                prompt,
                size: '1024x1024',
                quality: 'high',
                output_format: 'png',
                background: 'transparent'
            });

            const generatedImage = result.data?.[0];

            if (!generatedImage) {
                throw new Error('No image was returned from OpenAI.');
            }

            let imageSrc;

            if (generatedImage.b64_json) {
                imageSrc = `data:image/png;base64,${generatedImage.b64_json}`;
            } else if (generatedImage.url) {
                imageSrc = generatedImage.url;
            } else {
                throw new Error('Unknown image response format.');
            }

            socket?.emit(
                'coin:generation:completed',
                { imageUrl: imageSrc },
                (response) => {
                    if (!response?.success) {
                        alert(response?.message || 'Failed to save generated coin.');
                        return;
                    }

                    setImage(response.imageUrl);
                    setGeneratedCoinSrc(response.imageUrl);
                }
            );

        } catch (error) {
            console.error('OpenAI image generation error:', error);

            alert(
                error?.message ||
                'Failed to generate coin.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="coinGeneration">

            <img
                className="backgroundSymbol"
                src={backgroundSymbolImg}
                alt=""
            />

            <div className="box">
                <h1>
                    In two words — in the spirit of the coin phrases
                    you saw earlier, what's the insight you're leaving
                    this session with?
                </h1>

                <form onSubmit={handleGenerate}>

                    <div>

                        <div>
                            <label htmlFor="first-word">
                                First Word:
                            </label>

                            <input
                                type="text"
                                id="first-word"
                                name="x1"
                                value={state.x1}
                                onChange={handleChange}
                                autoComplete="off"
                            />
                        </div>

                        <div>
                            <label htmlFor="second-word">
                                Second Word:
                            </label>

                            <input
                                type="text"
                                id="second-word"
                                name="x2"
                                value={state.x2}
                                onChange={handleChange}
                                autoComplete="off"
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !isGenerateButtonEnabled
                        }
                        className={
                            isGenerateButtonEnabled && !loading
                                ? 'enabled'
                                : ''
                        }
                    >
                        {loading
                            ? 'Generating...'
                            : 'Generate Coin'}
                    </button>

                </form>

                {image && (
                    <img
                        className='generatedCoin'
                        src={image}
                        alt="Generated coin"
                    />
                )}
            </div>

            <div className="controlButtons">

                <HomeButton />

                <NextButton
                    onClick={() => {
                        socket?.emit('journey:navigate', {
                            currentStep: 'QA',
                            route: '../qa',
                            state: {},
                        });
                    }}
                    isEnabled={image ? true : false}
                    style={{ position: 'static' }}
                />

            </div>

        </div>
    );
}

export default CoinGeneration;