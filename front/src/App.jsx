import { useState } from 'react'
import { Routes, Route } from 'react-router-dom';
import CoinStages from './routes/CoinStages';
import Login from './routes/Login';
import CoinStageInfo from './routes/CoinStageInfo';
import ActiveGoddess from './components/ActiveGoddess';
import useAppScale from './hooks/useAppScale';
import SoundIcon from './components/SoundIcon';
import CoinGeneration from './routes/CoinGeneration';
import Final from './routes/Final';

function App() {

  useAppScale()

  const [activeGoddessIndex, setActiveGoddessIndex] = useState();
  const [clientName, setClientName] = useState();

  return (
    <div className='app'>
      <Routes>
        <Route
          path="/"
          element={<Login setClientName={setClientName} />}
        />
        <Route
          path="/coin-stages"
          element={<CoinStages />}
        />
        <Route
          path="/coin-stage-info/:index"
          element={<CoinStageInfo setActiveGoddessIndex={setActiveGoddessIndex} />}
        />
        <Route
          path="/coin-generation"
          element={<CoinGeneration />}
        />
        <Route
          path="/qa"
          element={<Final clientName={clientName} />}
        />
      </Routes>

      {activeGoddessIndex && <ActiveGoddess activeGoddessIndex={activeGoddessIndex} />}
      <SoundIcon />
    </div>
  )
}

export default App
