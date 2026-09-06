import { useState } from 'react'
import { Routes, Route } from 'react-router-dom';
import CoinStages from './routes/CoinStages';
import Login from './routes/Login';
import CoinStageInfo from './routes/CoinStageInfo';
import ActiveGoddess from './components/ActiveGoddess';
import useAppScale from './hooks/useAppScale';
import SoundIcon from './components/SoundIcon';

function App() {

  useAppScale()

  const [activeGoddessIndex, setActiveGoddessIndex] = useState();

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
          element={<CoinStageInfo setActiveGoddessIndex={setActiveGoddessIndex} />}
        />
      </Routes>

      {activeGoddessIndex && <ActiveGoddess activeGoddessIndex={activeGoddessIndex} />}
      <SoundIcon />
    </div>
  )
}

export default App
