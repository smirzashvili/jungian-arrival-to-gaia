import React, { useState } from 'react'
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import { useNavigate } from 'react-router-dom'
import Title from '../components/Title'
import NextButton from '../components/NextButton';

function Login({setClientName}) {
    const [isNextButtonEnabled, setNextButtonEnabled] = useState(false);
    const [state, setState] = useState({});

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, type, value, checked } = e.target;
        
        const newState = {
            ...state,
            [name]: type === 'radio' ? checked : value,
        };

        setState(newState);

        if (newState.firstName && newState.lastName && newState.terms) {
            setNextButtonEnabled(true);
        } else {
            setNextButtonEnabled(false);
        }
    };

    const handleNextClick = () => {
        navigate('/coin-stages')
        setClientName(state.firstName + " " + state.lastName)
    }

  return (
    <div className='login'>
        <div className='box'>
            <img className='backgroundSymbol' src={backgroundSymbolImg}/>
            

            <form>
                <Title />
                <h2>Please enter the credentials below:</h2>
                <div>
                    <label htmlFor="first-name">First Name:</label>
                    <input type="text" name='firstName' id='first-name' value={state.firstName} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="last-name">Last Name:</label>
                    <input type="text" name='lastName' id='last-name' value={state.lastName} onChange={handleChange} />
                </div>
                <div className='privacy'>
                    <input type="radio" name='terms' id='terms' checked={state.terms || false} onChange={handleChange} />
                    <label htmlFor="terms">Everything the client shares during this session is treated as confidential. The client's reflections and dialogue are visible only to their assigned coach and are never shared with other coaches. By continuing, the client confirms that they understand and agree to this data privacy policy.</label>
                </div>
            </form>
        </div>
        <NextButton onClick={()=> handleNextClick()} isEnabled={isNextButtonEnabled}/>
    </div>
  )
}

export default Login