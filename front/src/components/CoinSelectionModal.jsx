import React, { useState } from 'react'
import DoneButton  from './DoneButton';

function CoinSelectionModal({keywordsData, onHide, onNextStage, onCoinSelect}) {
    const [selectedCoin, setSelectedCoin] = useState(null)
    const [isNextButtonEnabled, setNextButtonEnabled] = useState(false);

    const handleSelect = (id) => {
        setSelectedCoin(id)
        setNextButtonEnabled(true)
        onCoinSelect(id);
    }

    const handleUnselect = (id) => {
        setSelectedCoin(null)
        setNextButtonEnabled(false)
        onCoinSelect();
    }

    return (
        <div className='coinSelectionModal'>
            <div className='container'>

                <div className='closeButton' onClick={onHide}>✕</div>

                <h1>{keywordsData?.title}</h1>

                {!selectedCoin && (
                    <h2>Choose a keyword to reveal its meaning</h2>
                )}

                <div className={`coinsContainer ${selectedCoin ? 'hasSelection' : ''}`}>

                    {keywordsData?.coins.map((coin) => (
                        <div
                            key={coin.id}
                            className={`coinItem ${selectedCoin === coin.id ? 'selected' : ''} ${selectedCoin && selectedCoin !== coin.id ? 'hidden' : ''}`}
                            onClick={() => !selectedCoin ? handleSelect(coin.id) : handleUnselect()}
                        >
                            <div className='imageBox'>
                                <img src={coin.coinFront} alt='coinFront' className='coinFront' />
                                <img src={coin.coinBack} alt='coinBack' className='coinBack' />
                            </div>

                            <h3>{coin.keyword}</h3>

                            {/* {selectedCoin === coin.id && (
                                <div className='nextText' onClick={onNextStage}>
                                    <p>Go To The Next Stage</p>
                                </div>
                            )} */}
                        </div>
                    ))}

                </div>

                <DoneButton isEnabled={isNextButtonEnabled} onClick={onHide}>✓</DoneButton>
            </div>
        </div>
    )
}

export default CoinSelectionModal