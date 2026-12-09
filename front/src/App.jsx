import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom';
import CoinStages from './routes/CoinStages';
import Login from './routes/Login';
import CoinStageInfo from './routes/CoinStageInfo';
import ActiveGoddess from './components/ActiveGoddess';
import useAppScale from './hooks/useAppScale';
import SoundIcon from './components/SoundIcon';
import CoinGeneration from './routes/CoinGeneration';
import Final from './routes/Final';
import FullScreenButton from './components/FullScreenButton';
import DashboardIcon from './components/DashboardIcon';
import Dashboard from './routes/Dashboard';
import SessionRoute from './hoc/SessionRoute';
import Error from './routes/Error';
import { useAuth } from './context/AuthContext';
import coinStagesData from './data/coinStages';

function App() {

  //preload some imgaes
  useEffect(() => {
    coinStagesData.forEach((stage) => {
      const link = document.createElement('link');

      link.rel = 'preload';
      link.as = 'image';
      link.href = stage.img;

      document.head.appendChild(link);
    });
  }, []);

  useAppScale();
  
  const { user } = useAuth();
  const isAdminOrCoach = user?.role === 'ADMIN' || user?.role === 'COACH';

  const location = useLocation();

  const [activeGoddessIndex, setActiveGoddessIndex] = useState();
  const [completedGoddesses, setCompletedGoddesses] = useState([]);
  const [generatedCoinSrc, setGeneratedCoinSrc] = useState(null);

  const showActiveGoddess = activeGoddessIndex &&
    (location.pathname.includes('coin-stage-info') || location.pathname.includes('coin-stages'));

  const showControlButtons = (!location.pathname.includes('dashboard'));

  return (
    <div className='app'>
      <Routes>
        <Route
          path="/"
          element={<Login />}
        />
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
        <Route
          path="/error"
          element={<Error />}
        />

        <Route 
          path="/session/:sessionToken"
          element={<SessionRoute />}
        >
          <Route
            path="coin-stages"
            element={<CoinStages />}
          />
          <Route
            path="coin-stage-info/:index"
            element={<CoinStageInfo setActiveGoddessIndex={setActiveGoddessIndex} setCompletedGoddesses={setCompletedGoddesses} />}
          />
          <Route
            path="coin-generation"
            element={<CoinGeneration setGeneratedCoinSrc={setGeneratedCoinSrc} />}
          />
          <Route
            path="qa"
            element={<Final completedGoddesses={completedGoddesses} generatedCoinSrc={generatedCoinSrc} />}
          />
        </Route>
      </Routes>

      {showActiveGoddess && <ActiveGoddess activeGoddessIndex={activeGoddessIndex} />}
      {showControlButtons && 
        <>
          <FullScreenButton />
          <SoundIcon />
          {isAdminOrCoach &&  <DashboardIcon /> }
        </>
      }
    </div>
  )
}

export default App
