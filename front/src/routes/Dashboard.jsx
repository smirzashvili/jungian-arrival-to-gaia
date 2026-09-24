import { useNavigate } from 'react-router-dom';

const journeys = [
    {
        id: 1,
        clientName: 'Sarah Johnson',
        status: 'ACTIVE',
        stage: 4,
        currentStep: 'Unique Coin',
        sessionLink: 'dasdas',
        generatedCoinSrc: '',
        generatedPDFSrc: '',
        createdAt: 'Today, 14:30',
    },
    {
        id: 2,
        clientName: 'Emily Smith',
        status: 'ACTIVE',
        stage: 4,
        currentStep: 'Action Plan',
        sessionLink: 'dasdas',
        generatedCoinSrc: '',
        generatedPDFSrc: '',
        createdAt: 'Yesterday, 18:20',
    },
    {
        id: 3,
        clientName: 'Anna Brown',
        status: 'COMPLETED',
        stage: 4,
        createdAt: 'Sep 10, 2026',
        sessionLink: 'dasdas',
        generatedCoinSrc: 'sdasdasdasdasdsad',
        generatedPDFSrc: 'dasdasdasd',
        completedAt: 'Sep 20, 2026',
    }
];

function Dashboard() {
    const navigate = useNavigate();

    const handleCopy = async (textToCopy) => {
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
                    <div>Created</div>
                    <div>Completed</div>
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
                                    <a href={journey.generatedCoinSrc}>Open</a>
                                </button> 
                            : "—"}
                        </div>

                        <div className="actions">
                            {journey.generatedPDFSrc ? 
                                <button>
                                    <a href={journey.generatedPDFSrc}>Open</a>
                                </button> 
                            : "—"}
                        </div>

                        <div className="actions">
                            <button
                                onClick={() => handleCopy(journey.sessionLink)}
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