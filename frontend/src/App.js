import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import ValidationGate from "./components/ValidationGate";
import HeroLanding from "./components/HeroLanding";
import StatsPage from "./pages/StatsPage";

const Landing = () => {
  const [isVerified, setIsVerified] = useState(false);
  return (
    <>
      {!isVerified ? (
        <ValidationGate onSuccess={() => setIsVerified(true)} />
      ) : (
        <HeroLanding />
      )}
    </>
  );
};

function App() {
  return (
    <div className="app-root" data-testid="app-root">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/stats" element={<StatsPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
