import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api/api';

function Dashboard() {
    const [journeys, setJourneys] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        const loadJourneys = async () => {
            try {
                const data = await api.getJourneys();

                setJourneys(data);
            } catch (error) {
                console.error('Failed to load journeys:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadJourneys();
    }, []);

    const handleCopy = async (token) => {

        const textToCopy = `${window.location.origin}/session/${token}/coin-stages`;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                // Fallback for insecure contexts (http over LAN IP, etc.)
                const textarea = document.createElement('textarea');
                textarea.value = textToCopy;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.focus();
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    }

    return (
        <div className="dashboard">
            <header className="header">
                <div>
                    <h1>Journeys</h1>
                    <p>Manage your coaching journeys</p>
                </div>

                <button
                    onClick={() => navigate(-1)}
                >
                    <span>{`<`}</span>
                    Go Back
                </button>
            </header>

            <main className="table">
                <div className='table-header'>
                    <div>Client</div>
                    <div>Status</div>
                    <div>Stage</div>
                    <div>Current Step</div>
                    <div>Created At</div>
                    <div>Completed At</div>
                    <div>Generated Coin</div>
                    <div>Generated PDF</div>
                    <div>Session Link</div>
                </div>
                {journeys.map((journey) => (
                    <div
                        className="table-row"
                        key={journey.id}
                    >
                        <div className="client">
                            {journey.clientName}
                        </div>

                        <div>
                            <span
                                className={`status status--${journey.status.toLowerCase()}`}
                            >
                                {journey.status}
                            </span>
                        </div>

                        <div>
                            {journey.stage
                                ? `Stage ${journey.stage}`
                                : '—'}
                        </div>

                        <div>
                            {journey.currentStep || '—'}
                        </div>

                        <div>
                            {journey.createdAt}
                        </div>

                        <div>
                            {journey.completedAt || '—'}
                        </div>

                        <div className="actions">
                            {journey.generatedCoinSrc ? 
                                <button>
                                    <a href={journey.generatedCoinSrc} target='_blank'>Open</a>
                                </button> 
                            : "—"}
                        </div>

                        <div className="actions">
                            {journey.generatedPDFSrc ? 
                                <button>
                                    <a href={journey.generatedPDFSrc} target='_blank'>Open</a>
                                </button> 
                            : "—"}
                        </div>

                        <div className="actions">
                            <button
                                onClick={() => handleCopy(journey.sessionToken)}
                            >
                                Copy Link
                            </button>
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
}

export default Dashboard;