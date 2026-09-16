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

function App() {

  useAppScale();
   
  const location = useLocation();

  const [activeGoddessIndex, setActiveGoddessIndex] = useState();
  const [completedGoddesses, setCompletedGoddesses] = useState([]);
  const [generatedCoinSrc, setGeneratedCoinSrc] = useState(null);

  const showActiveGoddess = activeGoddessIndex &&
    (location.pathname.includes('coin-stage-info') || location.pathname.includes('coin-stages'));

  return (
    <div className='app'>
      <Routes>
        <Route
          path="/"
          element={<Login />}
        />
        <Route
          path="/coin-stages"
          element={<CoinStages />}
        />
        <Route
          path="/coin-stage-info/:index"
          element={<CoinStageInfo setActiveGoddessIndex={setActiveGoddessIndex} setCompletedGoddesses={setCompletedGoddesses} />}
        />
        <Route
          path="/coin-generation"
          element={<CoinGeneration setGeneratedCoinSrc={setGeneratedCoinSrc} />}
        />
        <Route
          path="/qa"
          element={<Final completedGoddesses={completedGoddesses} generatedCoinSrc={generatedCoinSrc} />}
        />
      </Routes>

      {showActiveGoddess && <ActiveGoddess activeGoddessIndex={activeGoddessIndex} />}
      <SoundIcon />
      <FullScreenButton />
    </div>
  )
}

export default App
