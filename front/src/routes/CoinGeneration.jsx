import React, { useState } from 'react';
import poloAIPromptTextData from '../data/PoloAIPrompt';
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import { useNavigate } from 'react-router-dom';
import NextButton from '../components/NextButton';
import HomeButton from '../components/HomeButton';

function CoinGeneration() {
    const [isGenerateButtonEnabled, setIsGenerateButtonEnabled] = useState(false);
    const [state, setState] = useState({});
    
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

        if (newState.x1 && newState.x2) {
            setIsGenerateButtonEnabled(true);
        } else {
            setIsGenerateButtonEnabled(false);
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();

        if (!state.x1.trim() || !state.x2.trim()) {
            return;
        }

        setLoading(true);
        setImage(null);

        const prompt = poloAIPromptTextData
            .replaceAll('X1', state.x1.trim())
            .replaceAll('X2', state.x2.trim());

            alert(import.meta.env.VITE_POLLO_API_KEY)

        try {
            const response = await fetch(
                'https://pollo.ai/api/platform/v1/generation/openai/gpt-image-2/image',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-key': import.meta.env.VITE_POLLO_API_KEY,
                    },
                    body: JSON.stringify({
                        input: {
                            prompt: prompt,
                            aspectRatio: '1:1',
                            resolution: '1K',
                            quality: "medium"
                        },
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.error?.message ||
                    data?.error ||
                    'Failed to generate coin'
                );
            }

            const generatedImage = data?.data?.[0];

            if (!generatedImage) {
                throw new Error('No image was returned from Polo AI.');
            }

            if (generatedImage.url) {
                setImage(generatedImage.url);
            } else if (generatedImage.b64_json) {
                setImage(
                    `data:image/png;base64,${generatedImage.b64_json}`
                );
            } else {
                throw new Error('Unknown image response format.');
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='coinGeneration'>
            <div className='box'>
                <img className='backgroundSymbol' src={backgroundSymbolImg}/>
                
                <h1>In two words — in the spirit of the coin phrases you saw earlier,  what's the insight you're leaving this session with?</h1>

                <form onSubmit={handleGenerate}>
                    <div>
                        <div>
                            <label htmlFor="first-word">First Word:</label>
                            <input
                                type="text"
                                id='first-word'
                                name='x1'
                                value={state.x1}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label htmlFor="second-word">Second Word:</label>
                            <input
                                type="text"
                                id='second-word'
                                name='x2'
                                value={state.x2}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <button
                        type='submit'
                        disabled={loading}
                        className={`${isGenerateButtonEnabled ? 'enabled' : ''}`}
                    >
                        {loading ? 'Generating...' : 'Generate Coin'}
                    </button>
                </form>

                {image && (
                    <div>
                        <h2>Generated Coin</h2>

                        <img
                            src={image}
                            alt="Generated coin"
                            style={{
                                width: '400px',
                                maxWidth: '100%',
                            }}
                        />
                    </div>
                )}
            </div>

            <div className='controlButtons'>
                <HomeButton />
                <NextButton onClick={()=> navigate('../qa')} isEnabled={true} style={{position: 'static'}}/>
            </div>
        </div>
    );
}

export default CoinGeneration;