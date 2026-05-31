import React, { useState } from 'react';
import { AuthenticatedTemplate, UnauthenticatedTemplate } from '@azure/msal-react';
import Login from './components/Login';
import Game from './components/Game';

function App() {
  const [demoMode, setDemoMode] = useState(false);

  return (
    <>
      <header className="app-header">
        <div className="logo">
          🌿 Env XO
        </div>
      </header>

      <main className="container">
        {demoMode ? (
          <Game onExitDemo={() => setDemoMode(false)} />
        ) : (
          <>
            <AuthenticatedTemplate>
              <Game />
            </AuthenticatedTemplate>
            <UnauthenticatedTemplate>
              <Login onDemoClick={() => setDemoMode(true)} />
            </UnauthenticatedTemplate>
          </>
        )}
      </main>
    </>
  );
}

export default App;
