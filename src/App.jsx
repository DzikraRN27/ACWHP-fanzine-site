import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Zine from "./pages/Zine";
import Merch from "./pages/Merch";
import BackgroundMusic from './components/BackgroundMusic';

function AnimatedRoutes() {
  const location = useLocation();

  const [displayLocation, setDisplayLocation] = useState(location);
  const [stage, setStage] = useState('entering');
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    if (stage !== 'exiting') {
      setStage('exiting');
    }
  }

  function handleAnimationEnd(e) {
    if (e.target !== e.currentTarget) return;

    if (stage === 'exiting') {
      setDisplayLocation(location);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      setStage('entering');
    } else if (stage === 'entering') {
      setStage('idle');
    }
  }

  return (
    <div
      className={`page-transition stage-${stage}`}
      onAnimationEnd={handleAnimationEnd}
    >
      <Routes location={displayLocation}>
        <Route path="/" element={<Home />} />
        <Route path="/zine" element={<Zine />} />
        <Route path="/merch" element={<Merch />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
      <BackgroundMusic />
    </BrowserRouter>
  );
}

export default App;