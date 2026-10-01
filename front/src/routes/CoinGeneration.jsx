import React, { useState } from 'react';
import OpenAI from 'openai';
import AIPromptTextData from '../data/AIPromptText';
import backgroundSymbolImg from '../assets/backgroundSymbol.png';
import { useNavigate } from 'react-router-dom';
import NextButton from '../components/NextButton';
import HomeButton from '../components/HomeButton';

function CoinGeneration({setGeneratedCoinSrc}) {
    const [isGenerateButtonEnabled, setIsGenerateButtonEnabled] = useState(false);

    const [state, setState] = useState({
        x1: '',
        x2: '',
    });

    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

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
    };

    const handleGenerate = async (e) => {
        e.preventDefault();

        if (!state.x1.trim() || !state.x2.trim()) {
            return;
        }

        setLoading(true);
        setImage(null);

        const prompt = AIPromptTextData
            .replaceAll('X1', state.x1.trim())
            .replaceAll('X2', state.x2.trim());

        try {
            const openai = new OpenAI({
                apiKey: import.meta.env.VITE_OPENAI_API_KEY,
                dangerouslyAllowBrowser: true,
            });

            const result = await openai.images.generate({
                model: 'gpt-image-1.5',
                prompt,
                size: '1024x1024',
                quality: 'medium',
                output_format: 'png',
                background: 'transparent'
            });

            const generatedImage = result.data?.[0];

            if (!generatedImage) {
                throw new Error('No image was returned from OpenAI.');
            }

            if (generatedImage.b64_json) {
                console.log(`data:image/png;base64,${generatedImage.b64_json}`)
                setImage(
                    `data:image/png;base64,${generatedImage.b64_json}`
                );
                setGeneratedCoinSrc(`data:image/png;base64,${generatedImage.b64_json}`);
            } else if (generatedImage.url) {
                setImage(generatedImage.url);
                setGeneratedCoinSrc(generatedImage.url);
            } else {
                throw new Error('Unknown image response format.');
            }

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
                    onClick={() => navigate('../qa')}
                    isEnabled={image ? true : false}
                    style={{ position: 'static' }}
                />

            </div>

        </div>
    );
}

export default CoinGeneration;