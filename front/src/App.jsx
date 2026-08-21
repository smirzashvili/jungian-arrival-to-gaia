import { useState } from 'react'
import { Routes, Route } from 'react-router-dom';
import CoinStages from './routes/CoinStages';
import Login from './routes/Login';
import CoinStageInfo from './routes/CoinStageInfo';

function App() {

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
          element={<CoinStageInfo />}
        />
      </Routes>
    </div>
  )
}

export default App
