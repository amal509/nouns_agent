import React from 'react';

const TaskCompletedComponent = ({ onRestart }) => {
  return (
    <div className="position-relative vw-100 vh-100 kid-bg overflow-hidden d-flex align-items-center justify-content-center">
      {/* Background Animation */}
      <div className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden" style={{ pointerEvents: 'none' }}>
        <div className="position-absolute floating-icon" style={{ top: '10%', left: '10%' }}>🎉</div>
        <div className="position-absolute floating-icon" style={{ top: '20%', right: '20%', animationDelay: '0.5s' }}>🌟</div>
        <div className="position-absolute floating-icon" style={{ bottom: '20%', left: '20%', animationDelay: '1s' }}>✨</div>
        <div className="position-absolute floating-icon" style={{ bottom: '10%', right: '10%', animationDelay: '1.5s' }}>🎊</div>
        <div className="position-absolute floating-icon" style={{ top: '50%', left: '25%', animationDelay: '2s' }}>🏆</div>
        <div className="position-absolute floating-icon" style={{ top: '33%', right: '33%', animationDelay: '2.5s' }}>🎈</div>
        <div className="position-absolute floating-icon" style={{ top: '15%', left: '50%', animationDelay: '3s' }}>🎁</div>
        <div className="position-absolute floating-icon" style={{ bottom: '30%', right: '15%', animationDelay: '3.5s' }}>🎯</div>
      </div>

      {/* Main Content */}
      <div className="text-center position-relative" style={{ zIndex: 10 }}>
        {/* Task Completed Heading */}
        <div className="mb-5">
          <h1 className="display-1 fw-bold mb-3" style={{
            fontFamily: 'Comic Sans MS, cursive',
            background: 'linear-gradient(135deg, #FFD700, #FFA500, #FF1493)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
            animation: 'bounceIn 1s ease-out'
          }}>
            🎉 Task Completed! 🎉
          </h1>

          <div className="mb-4">
            <h2 className="display-4 fw-bold mb-3" style={{
              fontFamily: 'Comic Sans MS, cursive',
              background: 'linear-gradient(135deg, #667eea, #764ba2, #f093fb)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
              animation: 'fadeInUp 1s ease-out 0.3s both'
            }}>
              Congratulations! 🏆
            </h2>

            <p className="lead mb-4" style={{
              fontFamily: 'Comic Sans MS, cursive',
              fontSize: '1.5rem',
              color: 'black',
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(255,255,255,0.5)',
              animation: 'fadeInUp 1s ease-out 0.6s both'
            }}>
              You've successfully learned about nouns!
              <br />
              You know about people, places, and things! 📚✨
            </p>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="mb-5" style={{ animation: 'fadeInUp 1s ease-out 0.9s both' }}>
          <div className="d-flex justify-content-center gap-4 flex-wrap">
            <div className="achievement-badge">
              <div className="badge-icon">👤</div>
              <div className="badge-text">People</div>
            </div>
            <div className="achievement-badge">
              <div className="badge-icon">🏛️</div>
              <div className="badge-text">Places</div>
            </div>
            <div className="achievement-badge">
              <div className="badge-icon">⚽</div>
              <div className="badge-text">Things</div>
            </div>
          </div>
        </div>

        {/* Restart Button */}
        <div style={{ animation: 'fadeInUp 1s ease-out 1.2s both' }}>
          <button
            onClick={onRestart}
            className="btn btn-success btn-lg px-5 py-3 rounded-pill shadow-lg border-0"
            style={{
              fontFamily: 'Comic Sans MS, cursive',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              background: 'linear-gradient(145deg, #28a745, #20c997)',
              boxShadow: '0 8px 25px rgba(40, 167, 69, 0.4)',
              transition: 'all 0.3s ease',
              animation: 'pulse 2s infinite'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-3px) scale(1.05)';
              e.target.style.boxShadow = '0 12px 35px rgba(40, 167, 69, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.boxShadow = '0 8px 25px rgba(40, 167, 69, 0.4)';
            }}
          >
            🎮 Play Again! 🎮
          </button>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .floating-icon {
          font-size: 3rem;
          animation: float 3s ease-in-out infinite;
          filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));
        }

        .achievement-badge {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 20px;
          padding: 1.5rem 2rem;
          text-align: center;
          transition: all 0.3s ease;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .achievement-badge:hover {
          transform: translateY(-5px) scale(1.05);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
          border-color: rgba(255, 255, 255, 0.5);
        }

        .badge-icon {
          font-size: 3rem;
          margin-bottom: 0.5rem;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
        }

        .badge-text {
          color: black;
          font-family: 'Comic Sans MS', cursive;
          font-size: 1.2rem;
          font-weight: bold;
          text-shadow: 0 1px 3px rgba(255,255,255,0.5);
        }

        @keyframes float {
          0%, 100% { 
            transform: translateY(0px) rotate(0deg); 
          }
          50% { 
            transform: translateY(-20px) rotate(5deg); 
          }
        }

        @keyframes bounceIn {
          0% { 
            transform: scale(0.3) rotate(-10deg);
            opacity: 0;
          }
          50% { 
            transform: scale(1.05) rotate(5deg);
            opacity: 1;
          }
          70% { 
            transform: scale(0.95) rotate(-2deg);
          }
          100% { 
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes fadeInUp {
          0% { 
            transform: translateY(30px);
            opacity: 0;
          }
          100% { 
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes pulse {
          0%, 100% { 
            transform: scale(1);
          }
          50% { 
            transform: scale(1.05);
          }
        }

        /* Responsive design */
        @media (max-width: 768px) {
          .display-1 {
            font-size: 3rem !important;
          }
          
          .display-4 {
            font-size: 2rem !important;
          }
          
          .lead {
            font-size: 1.2rem !important;
          }
          
          .achievement-badge {
            padding: 1rem 1.5rem;
          }
          
          .badge-icon {
            font-size: 2.5rem;
          }
          
          .badge-text {
            font-size: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TaskCompletedComponent;
