import { useState } from "react";
import "./App.css";
import ValidationGate from "./components/ValidationGate";
import HeroLanding from "./components/HeroLanding";

function App() {
  const [isVerified, setIsVerified] = useState(false);

  return (
    <div className="app-root" data-testid="app-root">
      {!isVerified ? (
        <ValidationGate onSuccess={() => setIsVerified(true)} />
      ) : (
        <HeroLanding />
      )}
    </div>
  );
}

export default App;
