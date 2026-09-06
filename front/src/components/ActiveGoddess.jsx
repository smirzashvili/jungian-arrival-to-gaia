import React from 'react'
import goddessesData from '../data/goddesses'

function ActiveGoddess({ activeGoddessIndex }) {
    const [stageIndex, goddessIndex] = activeGoddessIndex

    const goddess =
        goddessesData[stageIndex - 1]?.[
            goddessIndex === 1 ? 'first' : 'second'
        ]

    if (!goddess) return null

    return (
        <div className='activeGoddess'>
            <img
                src={goddess.image}
                alt='Active Goddess'
            />
            <p>
                {goddess.imageText}
            </p>
        </div>
    )
}

export default ActiveGoddess