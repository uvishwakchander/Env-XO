import React, { useState, useEffect } from 'react';
import { useMsal } from '@azure/msal-react';
import { LogOut, ArrowLeft, RefreshCw, Info } from 'lucide-react';

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

const PLAYER = 'O'; // Plant
const AI = 'X';     // Plastic

const ENVIRONMENT_TIPS = [
  "💡 Tip: Recycling one aluminum can saves enough energy to run a TV for three hours.",
  "💡 Tip: Turning off the tap while brushing your teeth can save 8 gallons of water a day.",
  "💡 Tip: Replacing standard light bulbs with LEDs can save 75% on energy use.",
  "💡 Tip: Planting a tree can absorb up to 48 pounds of carbon dioxide per year.",
  "💡 Tip: Using reusable bags prevents plastic waste from reaching our oceans."
];

const Game = ({ onExitDemo }) => {
  const { instance, accounts } = useMsal();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(false); // Player (O) starts first
  const [winner, setWinner] = useState(null);
  const [isDraw, setIsDraw] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentTip, setCurrentTip] = useState(ENVIRONMENT_TIPS[0]);

  const isAuthenticated = accounts.length > 0;
  const username = isAuthenticated ? accounts[0].name : 'Guest (Demo)';

  const checkWinner = (squares) => {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
      const [a, b, c] = WINNING_COMBINATIONS[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleSignOut = () => {
    instance.logoutPopup().catch(e => {
      console.error(e);
    });
  };

  const handleClick = (index) => {
    // If game over or cell occupied or it's AI's turn, do nothing
    if (board[index] || winner || isXNext) return;

    const newBoard = [...board];
    newBoard[index] = PLAYER;
    setBoard(newBoard);
    setIsXNext(true);
  };

  // AI Move effect
  useEffect(() => {
    const currentWinner = checkWinner(board);
    if (currentWinner) {
      setWinner(currentWinner);
      return;
    }
    if (!board.includes(null)) {
      setIsDraw(true);
      return;
    }

    if (isXNext) {
      const timer = setTimeout(() => {
        makeAIMove(board);
      }, 600); // Small delay for realism
      return () => clearTimeout(timer);
    }
  }, [board, isXNext]);

  const makeAIMove = (currentBoard) => {
    // Simple AI: 
    // 1. Try to win
    // 2. Try to block
    // 3. Random move

    const emptyIndices = currentBoard.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
    
    let moveIndex = -1;

    // Helper to find a winning/blocking move
    const findBestMove = (playerType) => {
      for (let i = 0; i < emptyIndices.length; i++) {
        const idx = emptyIndices[i];
        const testBoard = [...currentBoard];
        testBoard[idx] = playerType;
        if (checkWinner(testBoard) === playerType) {
          return idx;
        }
      }
      return -1;
    };

    // 1. Try to win
    moveIndex = findBestMove(AI);

    // 2. Try to block
    if (moveIndex === -1) {
      moveIndex = findBestMove(PLAYER);
    }

    // 3. Random move
    if (moveIndex === -1) {
      const randomIndex = Math.floor(Math.random() * emptyIndices.length);
      moveIndex = emptyIndices[randomIndex];
    }

    const newBoard = [...currentBoard];
    newBoard[moveIndex] = AI;
    setBoard(newBoard);
    setIsXNext(false);
  };

  useEffect(() => {
    setCurrentTip(ENVIRONMENT_TIPS[Math.floor(Math.random() * ENVIRONMENT_TIPS.length)]);
  }, []);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(false);
    setWinner(null);
    setIsDraw(false);
    setCurrentTip(ENVIRONMENT_TIPS[Math.floor(Math.random() * ENVIRONMENT_TIPS.length)]);
  };

  const renderCell = (index) => {
    const value = board[index];
    const isOccupied = value !== null;
    let content = '';
    let className = 'cell';
    
    if (value === 'X') {
      content = '🛢️';
      className += ' x occupied';
    } else if (value === 'O') {
      content = '🌿';
      className += ' o occupied';
    }

    return (
      <div 
        key={index} 
        className={className} 
        onClick={() => handleClick(index)}
      >
        {content}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '800px', marginBottom: '1rem' }}>
        <div>
          <span style={{ opacity: 0.8 }}>Playing as:</span> <strong>{username}</strong>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}
            onClick={() => setShowInstructions(!showInstructions)}
          >
            <Info size={16} />
            Rules
          </button>
          
          {isAuthenticated ? (
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}
              onClick={handleSignOut}
            >
              <LogOut size={16} />
              Logout
            </button>
          ) : (
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}
              onClick={onExitDemo}
            >
              <ArrowLeft size={16} />
              Exit Demo
            </button>
          )}
        </div>
      </div>

      {showInstructions && (
        <div className="glass-panel instructions-panel">
          <h3>🌍 Environment Day Challenge</h3>
          <ul className="instructions-list">
            <li><strong>You (🌿):</strong> Plant. Your goal is to grow and protect the environment.</li>
            <li><strong>System (🛢️):</strong> Plastic. It wants to pollute the board.</li>
            <li><strong>Rule:</strong> Get 3 plants in a row (horizontally, vertically, or diagonally) to defeat plastic and win!</li>
          </ul>
        </div>
      )}

      <div className="game-container">
        <div className="glass-panel status-bar">
          {winner ? (
            <span style={{ color: winner === 'O' ? 'var(--color-o)' : 'var(--color-x)' }}>
              {winner === 'O' ? '🌿 You defeated Plastic! Earth is safe.' : '🛢️ Plastic took over. Try again!'}
            </span>
          ) : isDraw ? (
            <span>It's a draw! Nature fights on.</span>
          ) : (
            <span>
              {isXNext ? 'Plastic is thinking...' : 'Your turn! Plant a seed 🌿'}
            </span>
          )}
        </div>

        <div className="glass-panel board">
          {board.map((_, index) => renderCell(index))}
        </div>

        {(winner || isDraw) && (
          <button className="btn" onClick={resetGame} style={{ marginTop: '1rem' }}>
            <RefreshCw size={20} />
            Play Again
          </button>
        )}

        <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1rem', width: '100%', textAlign: 'center', fontSize: '0.95rem' }}>
          {currentTip}
        </div>
      </div>
    </div>
  );
};

export default Game;
