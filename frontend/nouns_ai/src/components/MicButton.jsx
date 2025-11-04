import React from 'react';

const MicButton = ({ 
  isListening, 
  onStartListening, 
  onStopListening, 
  disabled = false,
  className = "",
  style = {}
}) => {
  const handleClick = () => {
    if (isListening) {
      onStopListening();
    } else {
      onStartListening();
    }
  };

  return (
    <>
      <style>{`
        .transparent-mic-wrapper { 
          display: flex; 
          justify-content: center; 
          align-items: center; 
        }
        .transparent-mic-btn {
          width: 200px; 
          height: 200px; 
          border-radius: 50%; 
          border: none; 
          background: transparent; 
          color: white;
          cursor: pointer; 
          font-family: 'Comic Sans MS', cursive; 
          display: flex; 
          flex-direction: column; 
          align-items: center;
          justify-content: center; 
          position: relative; 
          box-shadow: none; 
          transition: all 0.3s ease; 
          backdrop-filter: none;
        }
        .mic-icon { 
          font-size: 2.8rem; 
          pointer-events: none; 
          z-index: 2; 
        }
        .mic-label { 
          margin-top: 8px; 
          font-size: 1rem; 
          font-weight: bold; 
          color: white; 
          pointer-events: none; 
          z-index: 2; 
        }
        .idle-glow { 
          animation: idleGlow 2s infinite ease-in-out; 
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.5), 0 0 30px rgba(0, 255, 255, 0.2); 
        }
        @keyframes idleGlow {
          0%, 100% { 
            box-shadow: 0 0 15px rgba(0, 255, 255, 0.5), 0 0 30px rgba(0, 255, 255, 0.2); 
          }
          50% { 
            box-shadow: 0 0 25px rgba(0, 255, 255, 0.8), 0 0 45px rgba(0, 255, 255, 0.3); 
          }
        }
        .recording { 
          animation: redGlow 1.6s infinite ease-in-out; 
          box-shadow: 0 0 20px rgba(255, 0, 0, 0.6), 0 0 40px rgba(255, 0, 0, 0.3); 
        }
        @keyframes redGlow {
          0%, 100% { 
            box-shadow: 0 0 20px rgba(255, 0, 0, 0.6), 0 0 40px rgba(255, 0, 0, 0.3); 
          }
          50% { 
            box-shadow: 0 0 30px rgba(255, 0, 0, 0.8), 0 0 55px rgba(255, 0, 0, 0.4); 
          }
        }
      `}</style>
      
      <div className="transparent-mic-wrapper">
        <button
          onClick={handleClick}
          className={`transparent-mic-btn ${isListening ? 'recording' : 'idle-glow'} ${className}`}
          disabled={disabled}
          style={style}
        >
          <span className="mic-icon">🎤</span>
          <span className="mic-label">
            {isListening ? 'Listening...' : 'Tap to Talk'}
          </span>
        </button>
      </div>
    </>
  );
};

export default MicButton;






