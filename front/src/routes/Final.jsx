import React, { useState } from 'react';
import BackButton from '../components/BackButton';
import NextButton from '../components/NextButton';
import DoneButton from '../components/DoneButton';
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import sampleImg from '../assets/coinStages/3.1.png'

function Final({completedGoddesses, generatedCoinSrc}) {
  const [hasDone, setHasDone] = useState(false);
  const [clientName, setClientName] = useState('');

  const [formData, setFormData] = useState({
    action: '',
    supportResources: '',
    obstacle: '',
    accountabilityMethod: '',
    successMarker: '',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const {
    action,
    supportResources,
    obstacle,
    accountabilityMethod,
    successMarker,
  } = formData;

  const handleBackClick = () => {
    if(!hasDone) {
      navigate('../coinGeneration');
    } else {
      setHasDone(false);
    }
  };

  const handleNextClick = () => {
    setHasDone(true);
  };

  const handleDoneClick = () => {
    setHasDone(true);
  }

  const handleDownloadPDF = async () => {
    document.documentElement.style.setProperty('--app-scale', .45);

    window.print();
    window.dispatchEvent(new Event('resize'));
  };

  return (
    <div className="final">

      <img className='backgroundSymbol' src={backgroundSymbolImg} />

      <section className={`box ${hasDone ? 'hasDone' : ''}`} 
        // style={{width: !hasDone ? '50%' : '70%'}}
      >
        {
          !hasDone ?
            <div className='questionsContainer'>
              <div className="action-question">
                <h1>
                  What specifically will you do, and by when?
                </h1>

                <textarea
                  name="action"
                  value={action}
                  onChange={handleChange}
                  placeholder="I will..."
                />
              </div>

              <div className="action-question">
                <h1>
                  What support or resources will you draw on?
                </h1>

                <textarea
                  name="supportResources"
                  value={supportResources}
                  onChange={handleChange}
                  placeholder="People, resources, strengths, practices..."
                />
              </div>

              <div className="action-question">
                <h1>
                  What might get in the way, and how will you respond?
                </h1>

                <textarea
                  name="obstacle"
                  value={obstacle}
                  onChange={handleChange}
                  placeholder="What might get in the way?"
                />
              </div>

              <div className="action-question">
                <h1>
                  How will you hold yourself accountable?
                </h1>

                <textarea
                  name="accountabilityMethod"
                  value={accountabilityMethod}
                  onChange={handleChange}
                  placeholder="I will hold myself accountable by..."
                />
              </div>

              <div className="action-question">
                <h1>
                  What does success look like for you at this stage?
                </h1>

                <textarea
                  name="successMarker"
                  value={successMarker}
                  onChange={handleChange}
                  placeholder="I will know I am moving forward when..."
                />
              </div>
            </div>
          :
            <div className="printContainer">

              <div className='goddessesContainer'>
                {completedGoddesses.map(item => (
                  <div className='item'>
                    <h1>{item.name}</h1>
                    <img src={item.image} alt="" />
                  </div>
                ))}
              </div>

              <div className='generatedCoin'>
                <img src={generatedCoinSrc} alt="" />
              </div>

              <div className="contract">

                <h1>
                  The Sacred Commitment Contract
                </h1>

                {action.trim() !== '' && 
                <>
                  <h2>✦ THE VOW ✦</h2>

                  <p>
                    I, <strong>{clientName}</strong>, standing at the threshold of
                    what I now know to be true, do solemnly commit —
                  </p>

                  <blockquote>
                    to <strong>{action}</strong>.
                  </blockquote>

                  <p>
                    This is not a wish. This is a decision already made.
                  </p>
                </>
                }

                {supportResources.trim() !== '' && 
                  <>
                    <h2>✦ THE ALLIES ✦</h2>

                    <p>
                      No commitment is carried alone. These are the forces I call
                      upon to walk beside me:
                    </p>

                    <p className="contract-value">
                      {supportResources}
                    </p>
                  </>
                }

                {obstacle.trim() !== '' && 
                  <>
                    <h2>✦ THE THRESHOLD GUARDIAN ✦</h2>

                    <p>
                      Every worthy path is tested. I name my guardian honestly,
                      and I name how I will meet it:
                    </p>

                    <p>
                      When <strong>{obstacle}</strong> rises to block my way,
                      I will not retreat.
                    </p>

                    <p>
                      I will respond by{' '}
                      <strong>{obstacle}</strong>.
                    </p>
                  </>
                }

                {accountabilityMethod.trim() !== '' && 
                  <>
                    <h2>✦ THE KEEPER OF THE FLAME ✦</h2>

                    <p>
                      A commitment left unwitnessed can quietly fade.
                      This is how I will keep the fire lit:
                    </p>

                    <p className="contract-value">
                      {accountabilityMethod}
                    </p>
                  </>
                }

                {successMarker.trim() !== '' && 
                  <>
                    <h2>✦ THE SIGN OF ARRIVAL ✦</h2>

                    <p>
                      I will not wait until the end to know I am on the path.
                      This is the sign, however small, that will tell me I am
                      already moving:
                    </p>

                    <p className="contract-value">
                      {successMarker}
                    </p>
                  </>
                }
                
                <h2>✦ THE SEAL ✦</h2>

                <p>
                  By my own hand, I bind this insight to this intention,
                  and this intention to this life.
                </p>


                <div className="signature">

                  <p>
                    Signed in full presence:
                  </p>

                  <div className="signature-name">
                    {clientName}
                  </div>

                  <div className="signature-input-container"> 
                    <h3> What's your full name? </h3> 
                    <input 
                      type="text" 
                      value={clientName} 
                      onChange={(e) => setClientName(e.target.value)} 
                      placeholder="Enter Here..." 
                      autoComplete="off"
                    /> 
                  </div>
                </div>

              </div>
            </div>
        }

      </section>

      <div className="controlButtons">
        <HomeButton />
        <BackButton
          onClick={handleBackClick}
          isEnabled={true}
          style={{ position: 'static' }}
        />

        {!hasDone ? (
          <DoneButton
            onClick={handleDoneClick}
            isEnabled={true}
            style={{ position: 'static' }}
          />
        ) : ( 
          <DoneButton
            onClick={handleDownloadPDF}
            isEnabled={clientName.trim().length > 0}
            textContent={'DOWNLOAD PDF'}
            style={{ position: 'static' }}
          />
        )}

      </div>

    </div>
  );
}

export default Final;