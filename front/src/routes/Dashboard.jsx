
import React, { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import * as api from '../api/api';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
    const [journeys, setJourneys] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const navigate = useNavigate();
    const { user, loading } = useAuth();

    const isAdmin = user?.role === 'ADMIN';

    useEffect(() => {
        if (loading || !user?.token) return;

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
    }, [loading, user?.token]);

    const formatDate = (date) => {
        if (!date) return '—';

        return new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(date));
    };

    const getUrlFromStep = (step) => {
        const routeStepMap = [
            {
                path: '/coin-stages',
                step: 'COIN_SELECTION',
            },
            {
                path: '/coin-stage-info/1',
                step: 'INTRODUCING_GODDESES',
            },
            {
                path: '/coin-generation',
                step: 'COIN_GENERATION',
            },
            {
                path: '/qa',
                step: 'FINAL_FORM',
            },
        ];

        const matchedRoute = routeStepMap.find(
            (item) => item.step === step
        );

        return matchedRoute?.path || '/';
    }

    const handleCopy = async (token, step) => {

        const stepUrl = getUrlFromStep(step);

        const textToCopy =
            `${window.location.origin}/session/${token}${stepUrl}`;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = textToCopy;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';

                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    };

    if(user?.role === 'CLIENT') {
        return <Navigate to="/error" replace />;
    }

    const handleDelete = async (journey) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete the journey for ${journey.clientName || 'this client'}?`
        );

        if (!confirmed) return;

        try {
            await api.deleteJourney(journey.id, user.token);

            setJourneys(prev =>
                prev.filter(item => item.id !== journey.id)
            );
        } catch (error) {
            console.error('Failed to delete journey:', error);
            alert(error.message);
        }
    };

    return (
        <div className="dashboard">
            <header className="header">
                <div>
                    <h1>Journeys</h1>
                    <p>
                        {user?.name ? `${user.name} (${isAdmin ? 'Admin' : 'Coach'}) · ` : ''}
                        Manage your coaching journeys
                    </p>
                </div>

                <button onClick={() => navigate(-1)}>
                    <span>{`<`}</span>
                    Go Back
                </button>
            </header>

            <main className="table">
                <div className={`table-header ${isAdmin ? 'admin' : ''}`}>
                    {isAdmin && <div>Coach</div>}
                    <div>Client</div>
                    <div>Status</div>
                    <div>Stage</div>
                    <div>Current Step</div>
                    <div>Created At</div>
                    <div>Completed At</div>
                    <div>Generated Coin</div>
                    <div>Generated PDF</div>
                    <div>Session Link</div>
                    <div>Actions</div>
                </div>

                {isLoading ? (
                    <div className="empty-state">
                        Loading journeys...
                    </div>
                ) : journeys.length === 0 ? (
                    <div className="empty-state">
                        No journeys found.
                    </div>
                ) : (
                    journeys.map((journey) => (
                        <div
                            className={`table-row ${isAdmin ? 'admin' : ''}`}
                            key={journey.id}
                        >
                            {isAdmin && (
                                <div className="coach">
                                    {journey.coachName || journey.coachId || 'Unassigned'}
                                </div>
                            )}
                            <div className="client">
                                {journey.clientName || '—'}
                            </div>

                            <div>
                                <span
                                    className={`status status--${(
                                        journey.status || 'unknown'
                                    ).toLowerCase()}`}
                                >
                                    {journey.status || 'Unknown'}
                                </span>
                            </div>

                            <div>
                                {journey.stage !== null &&
                                journey.stage !== undefined
                                    ? `Stage ${Number(journey.stage) + 1}`
                                    : '—'}
                            </div>

                            <div>
                                {journey.currentStep || '—'}
                            </div>

                            <div>
                                {formatDate(journey.createdAt)}
                            </div>

                            <div>
                                {formatDate(journey.completedAt)}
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
                                    onClick={() =>
                                        handleCopy(journey.sessionToken, journey.currentStep)
                                    }
                                    // disabled={!journey.sessionToken}
                                >
                                    Copy Link
                                </button>
                            </div>
                            <div className="actions">
                                <button
                                    className='deleteButton'
                                    onClick={() =>
                                        handleDelete(journey)
                                    }
                                    // disabled={!journey.sessionToken}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </main>
        </div>
    );
}

export default Dashboard;