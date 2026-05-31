import React from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../authConfig';
import { LogIn, Play } from 'lucide-react';

const Login = ({ onDemoClick }) => {
  const { instance } = useMsal();

  const handleLogin = () => {
    instance.loginPopup(loginRequest).catch(e => {
      console.error(e);
    });
  };

  return (
    <div className="center-content">
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '600px' }}>
        <h1>Save the Earth</h1>
        <p style={{ marginBottom: '2rem' }}>
          Celebrate Environment Day! Play as the Plant (🌿) and defeat Plastic (🛢️) in this reimagined classic.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button className="btn" onClick={handleLogin}>
            <LogIn size={20} />
            Login with Microsoft
          </button>
          
          <button className="btn btn-secondary" onClick={onDemoClick}>
            <Play size={20} />
            Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
