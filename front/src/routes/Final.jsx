import React, { useEffect, useState, useRef } from 'react';
import BackButton from '../components/BackButton';
import NextButton from '../components/NextButton';
import DoneButton from '../components/DoneButton';
import backgroundSymbolImg from '../assets/backgroundSymbol.png'
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import sampleImg from '../assets/coinStages/3.1.png'
import { useSocket } from '../context/SocketContext';
import html2pdf from 'html2pdf.js';

function Final({completedGoddesses, generatedCoinSrc}) {
  const [hasDone, setHasDone] = useState(false);
  const [clientName, setClientName] = useState('');

  const printRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    action: '',
    supportResources: '',
    obstacle: '',
    accountabilityMethod: '',
    successMarker: '',
  });

  const navigate = useNavigate();
  const { socket } = useSocket();

  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedFormData = {
        ...formData,
        [name]: value,
    };

    setFormData(updatedFormData);

    socket?.emit('final:input', {
        formData: updatedFormData,
        clientName,
    });
  };

  useEffect(() => {
    if (!socket) return;

    const handleRemoteInput = ({ formData, clientName } = {}) => {
      if (formData) setFormData(formData);
      if (typeof clientName === 'string') setClientName(clientName);
    };

    const handleRemoteScreen = ({ hasDone } = {}) => {
      if (typeof hasDone === 'boolean') {
        setHasDone(hasDone);
      }
    };

    socket.on('final:input', handleRemoteInput);
    socket.on('final:screen', handleRemoteScreen);

    return () => {
      socket.off('final:input', handleRemoteInput);
      socket.off('final:screen', handleRemoteScreen);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const handleJourneyNavigate = ({ route, state } = {}) => {
        if (!route) return;
        navigate(route, { state });
    };

    socket.on('journey:navigate', handleJourneyNavigate);

    return () => {
        socket.off('journey:navigate', handleJourneyNavigate);
    };
  }, [socket, navigate]);

  const {
    action,
    supportResources,
    obstacle,
    accountabilityMethod,
    successMarker,
  } = formData;

  const handleBackClick = () => {
    if(!hasDone) {
      const route = '../coin-generation';

      socket?.emit('journey:navigate', {
          currentStep: 'COIN_GENERATION',
          route,
          state: {},
      });
    } else {
      setHasDone(false);
      socket?.emit('final:screen', { hasDone: false });
    }
  };

  const handleDoneClick = () => {
    setHasDone(true);
    socket?.emit('final:screen', { hasDone: true });
  }

  const generatePdfBase64 = async () => {
    const blob = await html2pdf()
      .set({
        margin: 0,
        filename: 'commitment-contract.pdf',
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(printRef.current)
      .outputPdf('blob');

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]); // strip "data:application/pdf;base64,"
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleDownloadPDF = async () => {
    if (!socket || isSaving) return;

    try {
      setIsSaving(true);

      // 2. Wait for React to commit and the browser to paint the new styles
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      const pdfBase64 = await generatePdfBase64();

      // .timeout() makes the callback's first arg an error if the server never acks
      socket.timeout(60000).emit('final:pdf:save', { pdfBase64 }, (err, response) => {
        setIsSaving(false);

        if (err || !response?.success) {
          console.error('PDF save failed', err || response?.message);
          return;
        }

        // Optionally open/download it:
        window.open(response.pdfUrl, '_blank');
      });
    } catch (error) {
      console.error('PDF generation failed:', error);
      setIsSaving(false);
    }
  };

  return (
    <div className={`final ${isSaving ? 'pdf-export' : ''}`} ref={printRef}>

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
                  The Commitment Contract
                </h1>

                {action.trim() !== '' && 
                <>
                  <h2>✦ THE PROMISE ✦</h2>

                  <p>
                    I, <strong>{clientName}</strong> make this firm promise -
                  </p>

                  <blockquote>
                    to <strong>{action}</strong>.
                  </blockquote>

                  <p>
                    This is not a hope. This is a decision I have already made.
                  </p>
                </>
                }

                {supportResources.trim() !== '' && 
                  <>
                    <h2>✦ THE HELPERS ✦</h2>

                    <p>
                      No promise is kept alone. These are the people and things I
                      will lean on:
                    </p>

                    <p className="contract-value">
                      {supportResources}
                    </p>
                  </>
                }

                {obstacle.trim() !== '' && 
                  <>
                    <h2>✦ THE BLOCKER ✦</h2>

                    <p>
                      I will be honest about what might stop me, and how I will
                      handle it:
                    </p>

                    <p>
                      When <strong>{obstacle}</strong> gets in my way, I will not
                      give up.
                    </p>

                    <p>
                      Instead, I will <strong>{obstacle}</strong>.
                    </p>
                  </>
                }

                {accountabilityMethod.trim() !== '' && 
                  <>
                    <h2>✦ KEEPING THE FIRE GOING ✦</h2>

                    <p>
                      This is how I will keep myself on track:
                    </p>

                    <p className="contract-value">
                      {accountabilityMethod}
                    </p>
                  </>
                }

                {successMarker.trim() !== '' && 
                  <>
                    <h2>✦ SIGNS OF PROGRESS ✦</h2>

                    <p>
                      Here is a small sign that will tell me I'm already moving
                      forward:
                    </p>

                    <p className="contract-value">
                      {successMarker}
                    </p>
                  </>
                }
                
                <h2>✦ THE SIGNATURE ✦</h2>

                <p>
                  I connect this insight to this intention, and this intention
                  to my life.
                </p>


                <div className="signature">

                  <p>
                    Signed with full awareness:
                  </p>

                  <div className="signature-name">
                    {clientName}
                  </div>

                  <div className="signature-input-container"> 
                    <h3> What's your full name? </h3> 
                    <input 
                      type="text" 
                      value={clientName} 
                      onChange={(e) => {
                        const value = e.target.value;
                        setClientName(value);

                        socket?.emit('final:input', {
                            formData,
                            clientName: value,
                        });
                      }} 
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
            textContent={isSaving ? 'SAVING...' : 'DOWNLOAD PDF'}
            style={{ position: 'static' }}
          />
        )}

      </div>

    </div>
  );
}

export default Final;