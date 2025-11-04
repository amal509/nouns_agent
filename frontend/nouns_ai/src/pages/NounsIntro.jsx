import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';
import MicButton from '../components/MicButton';
import TaskCompletedComponent from './TaskCompletedComponent';
import ElevenLabsService from '../services/elevenlabsService';

// Base API URL for backend endpoints
const baseUrl = 'http://localhost:8000/quiz/api';

// Function to get transcription text for audio files
const getAudioTranscription = (filename, username) => {
  localStorage.setItem('username', 'Puneeth');
  username = localStorage.getItem('username');
  const transcriptions = {
    // Library question audio files
    'library_incorrect_hint.mp3': "Nice try, but not quite. Let's think again. Here's a hint: A library is a special place that is usually very quiet.",
    'library_hint.mp3': "Let me give you a hint, people go there to find and read something.",
    'library_final_answer.mp3.mp3': "That's okay! let me help you, A library is a place where people read and borrow books.",
    'library_correct_strong.mp3': "Exactly!, a library is a place where people read,study and borrow books. Way to go !",
    'library_correct_partial_action.mp3': `Exactly! a library is a place where people read, study and borrow books. Way to go!`,
    'library_partial_quiet.mp3': "Yes! you're right, a library is usually quiet. But what do people do in a library?",
    'library_partial_books.mp3': "Good thinking! a library has lots of books! But what do people do with the books in a library?",
    'library_funny_attempt_1.mp3': "Haha, that's a silly answer! That would be funny to see. But let's think carefully, what is a library really?",
    'library_silly_answer_2.mp3': "You're being very silly today! Let's try one more time and think carefully.",
    'library_hint_after_partial_quiet.mp3': "Here's a clue: people go to a library to learn new things.",
    'library answer reveal.mp3': 'Thats okay learning is all about trying , a library is a place.',
    'library_idk_hint_1.mp3': "No worries! You're doing great. Here is the hint. A library is a special place that is usually very quiet.",
    // Pilot question audio files
    'pilot_hint_1.mp3': `Thats okay! I will give you a hint: A pilot works high up in the sky.`,
    'pilot_hint_2.mp3': "Let's try one more time. A pilot controls a big machine that moves very fast through the air.",
    'pilot_final_answer.mp3': "That's okay — let me help you. A pilot flies an aeroplane. Now you know! Great work trying.",
    'pilot_correct_answer.mp3': `Yes, That's right a pilot flies an aeroplane. Fantastic job!`,
    'pilot_partial_fly.mp3': `Yes, thats correct, a pilot flies. Can you tell me what the pilot flies?`,
    'pilot_partial_aeroplane.mp3': `Good thinking, yes , a pilot works with an aeroplane. What does the pilot do with the aeroplane?`,
    'pilot_silly_answer_1.mp3': `Haha, that's a silly answer! That would be funny to see. But let's think carefully — what does a pilot really do?`,
    'pilot_silly_answer_2.mp3': "You're being very silly today! Let's try one more time and think carefully. Here is a clue a pilot works high up in the sky",
    'pilot pre_hint.mp3': "Let me give you a hint about what a pilot does.",
    'pilot_hint_after_partial_object.mp3': "Here's a clue: the pilot makes the aeroplane move through the sky, just like birds do. What do birds do in the sky?",
    'pilot_hint_after_partial_action.mp3': "Good! You said a pilot flies. Now think about what the pilot flies.",
    'pilot answer reveal.mp3': "That's alright,we all learn new things everyday, a pilot is a person.",
    'pilot_idk_hint_1.mp3': "That's okay not to know here is a clue to help you ,a pilot works high up in the sky",
    // Ball question audio files
    'ball_correct_answer.mp3': " Yes, you're absolutely right. Balls make games exciting. You can throw them, bounce them, or kick them while playing.",
    'ball_final_answer.mp3': "That's okay let me help you. We play with a ball. You can kick it, throw it, or catch it.",
    'ball_hint.mp3': "Here's a hint: What do we do with a ball?",
    'ball_incorrect_reprompt.mp3': "Not quite think again. What do we really do with a ball?",
    'ball_silly_reprompt.mp3': "Haha, that's a silly answer! That would be funny to see. But let's think carefully, what do we really do with a ball?",
    'ball_silly_answer_2.mp3': "You're being very silly today! Let's try one more time and think carefully.",
    'ball answer reveal.mp3': "That's okay! It's fine if you're not sure. A ball is a thing.",
    'ball_idk_hint_1.mp3': "That's okay! Let's think. What games do you play outside? Think about... what can you do with it?",
    // Person/Place/Thing - Library (these match your backend patterns)
    'library - right.mp3': "Awesome! you are right, a library is a place.",
    'library - right2.mp3': "Great job! Library is a place.",
    'library - wrong1.mp3': "Nice try, library is a place,better luck next time.",
    'library - wrong2.mp3': "Good effort! Not the right one, but you’re learning — a library is a place.",

    // Person/Place/Thing - Ball (these match your backend patterns)
    'ball - right.mp3': "You said it, ball is a thing, its a correct answer.",
    'ball - right2.mp3': "Well done, ball is a thing.",
    'ball - wrong.mp3': "Not quite, the correct answer is thing .",
    'ball - wrong2.mp3': "That's not it, but good try, the correct answer is thing",

    // Person/Place/Thing - Pilot (you'll need these for pilot person/place/thing questions)
    'pilot - right.mp3': "That's right! A pilot is a person.",
    'pilot - right2.mp3': "Correct! A pilot is a person.",
    'pilot - wrong1.mp3': "Not quite, A pilot is a person, Better luck next time.",
    'pilot - wrong2.mp3': "Close, but a pilot is a person.",

    // Ball "what do we do" audio files (these match your backend patterns)
    'ball - what - right.mp3': "Fantastic! Yes, you're absolutely right, we play with a ball!",
    'ball - what - right2.mp3': "Excellent! That's exactly what we do with a ball!",
    'ball - what - wrong.mp3': "Not quite, think again. What do we really do with a ball?",
    'ball - what - wrong2.mp3': "Good try, but that's not it. What do we do with a ball?",

    // Library "what is" audio files (these match your backend patterns)  
    'library-what-right.mp3': `Yes! Thats right, a library is a place where people read and borrow books. Fantastic job!`,
    'library-what-right2.mp3': "Excellent! A library is indeed a place where people read and borrow books!",
    'library-what-wrong.mp3': "Nice try, but not quite. Let's think again about what a library is.",
    'library-what-wrong2.mp3': "Good effort, but that's not quite right. What is a library?",

    // General feedback audio files
    'Fantastic.mp3': "Fantastic! you got it absolutly right pilot is a person",
    'Brilliant.mp3': "Brilliant work! that's exactly correct pilot is a person",
    'Perfect.mp3': "Perfect!,You nailed that answer!Pilot is a person",
    'excellent.mp3': "Excellent!",
    'Good effort.mp3': "Good try! That’s not the right answer. A pilot is a person.",
    'great_job.mp3': "Great job!",
    'better_job.mp3': "Better job!",
    'welldone.mp3': "Well done!",
    'next time.mp3': "That's a good try! A pilot is a person.",
    'not this time.mp3': "Not this time!, but you are learning",
    'so close.mp3': "So close!",
    'incorrect_alright.mp3': "It's alright to get it wrong, let's learn from it.!",
    'lets jump into.mp3': "Let's jump into the next one!",
    'only_one_pilot.mp3': "Hmm, that’s a lot of answers! Let’s pick just one that fits best. A pilot is a person!",
    'only_one_library.mp3': "So many guesses! Let’s see if we can find the champion answer. A library is a place",
    'only_one_ball.mp3': "So many guesses! Let’s see if we can find the champion answer. A ball is a thing",

    // Transition audio files
    'here we go.mp3': "On to the next one,Here we go!",
    'transition.mp3': "Let's move on!",

    // Games choice audio files
    'games_choice_correct.mp3': "Nice choice! That's a really fun sport .",
    'games_choice_incorrect.mp3': "That's new to me, maybe I will learn it one day!",
    'games_choice_dont_know.mp3': "That's perfectly okay! Not everyone has a favorite sport.",

    // Legacy mappings (keeping for backward compatibility)
    'pilot_person_correct.mp3': "That's right! A pilot is a person.",
    'pilot_person_incorrect.mp3': "A pilot is not a place or a thing. A pilot is a person.",
    'library_place_correct.mp3': "Awesome! A library is a place.",
    'library_place_incorrect.mp3': "A library is not a person or a thing. A library is a place.",
    'ball_thing_correct.mp3': "You got it! A ball is a thing.",
    'ball_thing_incorrect.mp3': "A ball is not a person or a place. A ball is a thing.",
  };

  return transcriptions[filename];
};


// Utility to play an audio file with transcription
const playFeedbackAudio = (filename, showTranscription = true, userName = "Puneeth") => {
  const audio = new window.Audio(`/voices/${filename}`);

  // Get transcription text
  const transcriptionText = getAudioTranscription(filename, userName);

  audio.addEventListener('loadstart', () => { });
  audio.addEventListener('loadeddata', () => { });
  audio.addEventListener('canplay', () => { });
  audio.addEventListener('playing', () => {
    if (showTranscription) {
      setAudioTranscription(transcriptionText);
      setShowTranscription(true);
    }
  });
  audio.addEventListener('ended', () => {
    if (showTranscription) {
      setShowTranscription(false);
      setAudioTranscription('');
    }
  });
  audio.addEventListener('error', (e) => {
    // Audio error occurred
  });

  audio.play().catch(e => {
    // Failed to play audio
  });
};

// Utility to generate and play TTS audio with user_name using ElevenLabs
const playTTSSpeech = async (text, user_name = "Puneeth", voice_type = "child_friendly", elevenLabsService) => {
  try {
    const result = await elevenLabsService.generateTTS(text, voice_type, user_name);
    
    if (!result.success) {
      throw new Error(result.error || 'TTS generation failed');
    }

    const audio = new window.Audio(result.audioUrl);

    audio.addEventListener('loadstart', () => { });
    audio.addEventListener('loadeddata', () => { });
    audio.addEventListener('canplay', () => { });
    audio.addEventListener('playing', () => { });
    audio.addEventListener('ended', () => { });
    audio.addEventListener('error', (e) => {
      // TTS Audio error occurred
    });

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        URL.revokeObjectURL(result.audioUrl); // Clean up the blob URL
        resolve();
      };
      audio.onerror = (error) => {
        URL.revokeObjectURL(result.audioUrl); // Clean up the blob URL
        reject(error);
      };
      audio.play().catch(reject);
    });
  } catch (error) {
    // Fallback to regular audio if TTS fails
    throw error;
  }
};

// Utility to preload user name audio using ElevenLabs
const preloadUserNameAudio = async (user_name = "Puneeth", voice_type = "child_friendly", elevenLabsService) => {
  try {
    const result = await elevenLabsService.generateTTS(user_name, voice_type, user_name);
    
    if (!result.success) {
      return null;
    }

    const audio = new window.Audio(result.audioUrl);

    // Preload the audio
    audio.preload = 'auto';
    audio.load();

    return { audio, audioUrl: result.audioUrl };
  } catch (error) {
    return null;
  }
};

const NounsIntro = () => {
  const videoRef = useRef(null);
  const greetingAudioUrlRef = useRef(null);
  const preloaderVideoRef = useRef(document.createElement('video')); // hidden preloader
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const isListeningRef = useRef(false); // Track listening state immediately
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const recognitionRef = useRef(null); // Use ref instead of state for immediate access
  const sessionIdRef = useRef(Date.now()); // Persistent session ID for tracking partial answers
  const [greetingAudioUrl, setGreetingAudioUrl] = useState(null);
  const [hasGreetingPlayed, setHasGreetingPlayed] = useState(false);
  
  // ElevenLabs service instance
  const elevenLabsService = useRef(new ElevenLabsService());

  const [showControls, setShowControls] = useState(true);
  const [conversationState, setConversationState] = useState('waiting');
  const [isTransitioning, setIsTransitioning] = useState(false); // Prevent answering during transition
  const [attemptCount, setAttemptCount] = useState(0);
  // New: UI instructional state for library/ball
  const [showInstruction, setShowInstruction] = useState(false);
  const [instructionText, setInstructionText] = useState('');
  // New: Track user's answer for options display
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(null);
  // User name for personalized TTS
  const [userName, setUserName] = useState('Puneeth');
  // Preloaded user name audio to avoid latency
  const [preloadedUserNameAudio, setPreloadedUserNameAudio] = useState(null);
  // Transcription display state
  const [audioTranscription, setAudioTranscription] = useState('');
  const [showTranscription, setShowTranscription] = useState(false);
  // Track previous attempt type for context-aware feedback
  const [previousAttemptType, setPreviousAttemptType] = useState(null);

  const questions = [
    { question: "Is pilot a person, place or a thing?", correctAnswer: "person" },
    { question: "Do you know what a pilot does?", correctAnswer: "a person who flies an aircraft" },
    { question: "Is library a person, place or a thing?", correctAnswer: "place" },
    { question: "What is a library?", correctAnswer: "a place where books are kept" },
    { question: "Is ball a person, place or a thing?", correctAnswer: "thing" },
    { question: "What do we do with a ball?", correctAnswer: "we play games and sports with it" },
    { question: "Do you have a favorite sport? what is it?", correctAnswer: "any sport from the list" }
  ];
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);
  const attemptCountRef = useRef(0);
  const previousAttemptTypeRef = useRef(null);  // Use ref for immediate updates
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  // Preload user name audio on component mount using ElevenLabs
  useEffect(() => {
    const preloadAudio = async () => {
      const preloadedAudio = await preloadUserNameAudio(userName, "child_friendly", elevenLabsService.current);
      if (preloadedAudio) setPreloadedUserNameAudio(preloadedAudio);
    };
    preloadAudio();
  }, [userName]);

  // Reset answer states when question changes
  useEffect(() => {
    setUserAnswer('');
    setIsAnswerCorrect(null);
    setTranscript('');
    setFeedback('');
    setPreviousAttemptType(null);
    previousAttemptTypeRef.current = null;  // Reset ref for new question
  }, [currentQuestionIndex]);

  const [videoUrl, setVideoUrl] = useState("/nouns 1.mp4");

  // ====== TRANSITION STATE (seamless crossfade only) ======
  const [gifSrc, setGifSrc] = useState("/nouns 1.gif");
  const [isGifVisible, setIsGifVisible] = useState(false);
  const [videoOpacity, setVideoOpacity] = useState(1);
  const [gifOpacity, setGifOpacity] = useState(0);

  // Crossfade duration (must match CSS)
  const XFADE_MS = 420;

  // Preload helpers
  const preloadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = reject;
      img.src = src;
    });

  const preloadVideo = (src) =>
    new Promise((resolve) => {
      const v = preloaderVideoRef.current;
      v.preload = "auto";
      v.src = src;
      const onCanPlay = () => { v.removeEventListener('canplaythrough', onCanPlay); resolve(); };
      v.addEventListener('canplaythrough', onCanPlay, { once: true });
      // Fallback resolve if canplaythrough doesn’t fire quickly
      setTimeout(() => resolve(), 1500);
      v.load();
    });

  // Define gifs per question cluster (unchanged externally)
  const getBackgroundGif = () => {
    if (currentQuestionIndex <= 1) return "/nouns 1.gif";
    if (currentQuestionIndex <= 3) return "/nouns 2.gif";
    return "/nouns 3.gif";
  };

  // Keep gifSrc up to date for overlays during quiz segments
  useEffect(() => {
    const src = getBackgroundGif();
    // Preload but don't show yet
    preloadImage(src).finally(() => setGifSrc(src));
  }, [currentQuestionIndex]);

  // --------- Crossfade controller ----------
  const crossfadeToGif = async () => {
    const src = getBackgroundGif();
    try { await preloadImage(src); } catch { }
    setGifSrc(src);
    setIsGifVisible(true);
    // begin crossfade
    requestAnimationFrame(() => {
      setGifOpacity(1);
      setVideoOpacity(0);
    });
    // finalize after fade
    setTimeout(() => {
      setIsVideoEnded(true);
      setIsPlaying(false);
      setShowControls(false);
    }, XFADE_MS);
  };

  const crossfadeToVideo = async (nextVideoSrc) => {
    try { await preloadVideo(nextVideoSrc); } catch { }
    // set the new video without remount flicker
    if (videoRef.current) {
      const wasMuted = videoRef.current.muted;
      videoRef.current.src = nextVideoSrc;
      videoRef.current.load();
      videoRef.current.muted = wasMuted;
    }
    setIsVideoEnded(false);

    // fade gif out / video in
    requestAnimationFrame(() => {
      setGifOpacity(0);
      setVideoOpacity(1);
    });

    setTimeout(() => {
      setIsGifVisible(false);
      setIsPlaying(true);
      // play after fade to avoid audio pop
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => { });
        }
      }, 20);
    }, XFADE_MS);
  };
  // ----------------------------------------

  const [showLibraryQuiz, setShowLibraryQuiz] = useState(false);
  const [showTaskCompleted, setShowTaskCompleted] = useState(false);
  //the hello username greeting using ElevenLabs
  useEffect(() => {
    const preloadGreetingAudio = async () => {
      // Only run if a username exists
      if (userName) {
        try {
          const result = await elevenLabsService.current.generateGreeting(userName);
          
          if (result.success) {
            setGreetingAudioUrl(result.audioUrl);
          }
        } catch (error) {
          console.error('Error generating greeting:', error);
        }
      }
    };

    preloadGreetingAudio();

    // This is a cleanup function to release the object URL from memory when the component is unmounted.
    return () => {
      if (greetingAudioUrl) {
        URL.revokeObjectURL(greetingAudioUrl);
      }
    };
  }, [userName]);

  // Speech Recognition setup + mouse movement detection
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();

      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 3;

      recognitionInstance.onresult = (event) => {
        const result = event.results[event.resultIndex];
        const speechResult = result[0].transcript;
        const confidence = result[0].confidence;

        if (result.isFinal) {
          setTranscript(speechResult);
          handleAdvancedAnswerSubmission(speechResult, confidence, result, currentQuestionIndexRef.current);
        } else {
          setTranscript(`${speechResult}...`);
        }
      };

      recognitionInstance.onstart = () => {
        isListeningRef.current = true;
        setIsListening(true);
        setConversationState('listening');
      };
      recognitionInstance.onend = () => {
        isListeningRef.current = false;
        setIsListening(false);
        setConversationState('questioning');
      };
      recognitionInstance.onerror = (event) => {
        isListeningRef.current = false;
        setIsListening(false);
        handleSpeechError(event.error);
      };

      recognitionRef.current = recognitionInstance;
    } else {
      setFeedback('Speech recognition not supported in this browser.');
    }

    let timeout;
    const handleMouseMove = () => {
      if (!isVideoEnded) {
        setShowControls(true);
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          if (isPlaying && !isVideoEnded) setShowControls(false);
        }, 3000);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timeout);
    };
  }, [isPlaying, isVideoEnded]);

  const handleVideoEnd = () => {
    // Crossfade from current video frame to the GIF
    crossfadeToGif().then(() => {
      // After fade, route to the right flow (unchanged logic below)
      if (videoUrl === '/nouns 1.mp4') {
        setConversationState('questioning');
        setTimeout(() => startListening(), 300);
      } else if (videoUrl === '/nouns 2.mp4') {
        setShowLibraryQuiz(true);
        setConversationState('questioning');
        setCurrentQuestionIndex(2);
        setTranscript('');
        setFeedback('');
        setAttemptCount(0);
        attemptCountRef.current = 0;
        setIsTransitioning(false);
        setTimeout(() => startListening(), 300);
      } else if (videoUrl === '/nouns 3.mp4') {
        setShowLibraryQuiz(false);
        setConversationState('questioning');
        setCurrentQuestionIndex(4);
        setTranscript('');
        setFeedback('');
        setAttemptCount(0);
        setIsTransitioning(false);
        setTimeout(() => startListening(), 300);
      } else {
        setConversationState('done');
        setShowTaskCompleted(true);
      }
    });
  };
  const playPersonalizedLibraryTTS = async (message, userName = "Puneeth") => {

    // Check if this message contains personalized content for library
    const personalizedPatterns = [
      /Great work .+!/,
      /Way to go .+!/,
      /Exactly — people study and read in a library\. A library is a place where people read, study, and borrow books\. Great work .+!/,
      /Yes! People read and borrow books in a library\. A library is a place where people read and borrow books\. Great work .+!/,
      /Exactly — people read, study, and borrow books there\. A library is a place where people read and borrow books\. Way to go .+!/
    ];

    const isPersonalized = personalizedPatterns.some(pattern => pattern.test(message));

    if (!isPersonalized) {
      return false; // Not a personalized message, use regular audio
    }

    try {

      // First play the pre-recorded audio file
      const preRecordedAudio = new window.Audio('/voices/library_correct_partial_action.mp3');
      const transcriptionText = getAudioTranscription('library_correct_partial_action.mp3');

      // Show transcription while playing
      setAudioTranscription(transcriptionText);
      setShowTranscription(true);

      return new Promise((resolve, reject) => {
        preRecordedAudio.onended = () => {

          // COMMENTED OUT: Username audio playback removed
          // After pre-recorded audio ends, play the user name audio
          // if (preloadedUserNameAudio && preloadedUserNameAudio.audio) {
          //   const userNameAudio = preloadedUserNameAudio.audio.cloneNode();
          //   userNameAudio.play().catch((error) => {
          //     setShowTranscription(false);
          //     setAudioTranscription('');
          //     resolve(true); // Still resolve as successful
          //   });

          //   userNameAudio.onended = () => {
          //     setShowTranscription(false);
          //     setAudioTranscription('');
          //     resolve(true);
          //   };
          // } else {
          //   // Fallback if no preloaded user name audio
          //   playTTSSpeech(userName, userName, "child_friendly")
          //     .then(() => {
          //       setShowTranscription(false);
          //       setAudioTranscription('');
          //       resolve(true);
          //     })
          //     .catch(() => {
          //       setShowTranscription(false);
          //       setAudioTranscription('');
          //       resolve(true);
          //     });
          // }

          // Directly resolve without playing username
          setShowTranscription(false);
          setAudioTranscription('');
          resolve(true);
        };

        preRecordedAudio.onerror = (error) => {
          setShowTranscription(false);
          setAudioTranscription('');
          reject(error);
        };

        preRecordedAudio.play().catch(reject);
      });
    } catch (error) {
      return false; // Fallback to regular audio
    }
  };
  //added the greeting audio play logic 
  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);

      // ✅ MODIFIED: Now checks if the greeting has NOT been played yet
      if (greetingAudioUrl && !hasGreetingPlayed) {
        const greetingAudio = new Audio(greetingAudioUrl);
        greetingAudio.play().catch(e => { });

        // ✅ ADDED: Set the flag to true so it doesn't play again
        setHasGreetingPlayed(true);
      }
    }
  };
  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
      setShowControls(true);
    }
  };

  const startListening = (retryCount = 0, maxRetries = 10) => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      // Retry after a short delay if recognition is not available yet
      if (retryCount < maxRetries) {
        setTimeout(() => {
          startListening(retryCount + 1, maxRetries);
        }, 200); // Wait 200ms before retrying
      } else {
        setConversationState('questioning'); // At least set the state so user can try manually
      }
      return;
    }

    // If already listening, stop first to ensure clean state
    if (isListeningRef.current) {
      try {
        recognition.stop();
      } catch (e) {
        // Error stopping recognition
      }
      isListeningRef.current = false;
      setIsListening(false);
      // Wait a bit for the stop to complete, then start again
      setTimeout(() => startListening(0, maxRetries), 300);
      return;
    }

    try {
      setTranscript('');
      setFeedback('');
      setConversationState('listening');
      isListeningRef.current = true;
      setIsListening(true);
      recognition.start();
    } catch (error) {
      isListeningRef.current = false;
      setIsListening(false);
      setConversationState('questioning');

      // If error is "already started", try stopping and restarting
      if (error.message && error.message.includes('already')) {
        try {
          recognition.stop();
        } catch (e) {
          // Error stopping recognition
        }
        setTimeout(() => startListening(0, maxRetries), 300);
      }
    }
  };
  const stopListening = () => {
    const recognition = recognitionRef.current;
    if (recognition && (isListening || isListeningRef.current)) {
      recognition.stop();
      isListeningRef.current = false;
      setIsListening(false);
    }
  };

  const handleSpeechError = (error) => {
    const errorMessages = {
      'no-speech': "I didn't hear anything. Try again!",
      'audio-capture': "Check your mic settings and try again.",
      'not-allowed': "Please allow microphone access and refresh the page.",
      'network': "Network issue. Try again in a moment!",
      'aborted': "Let's try that again!"
    };
    setFeedback(errorMessages[error] || "Something went wrong, try again.");
  };

  const getEngagingResponse = (isCorrect, attempts, userAnswer, correctAnswer, questionIdx) => {

    if (questionIdx === 2) {
      if (isCorrect) {
        return { message: `Awesome! 'Place' is the correct answer! 📚`, emotion: 'celebrating', audio: "Fantastic.mp3", useTTS: false };
      } else {
        return { message: `Not quite. The answer is 'place'. You said "${userAnswer}".`, emotion: 'encouraging', audio: "next time.mp3", useTTS: false };
      }
    }
    const correctAudios = [
      { message: `Fantastic! You got it absolutely right! 🎉`, file: "Fantastic.mp3" },
      { message: `Brilliant work! That's exactly correct!`, file: "Brilliant.mp3" },
      { message: `Perfect! You nailed that answer!`, file: "Perfect.mp3" },
    ];
    const encouragingAudios = [
      { message: `Good effort! The correct answer is ${correctAnswer}. Your answer "${userAnswer}" shows you're thinking!`, file: "Good effort.mp3" },
      { message: `Not quite, but close! The answer is ${correctAnswer}. You said "${userAnswer}".`, file: "next time.mp3" },
    ];
    if (isCorrect) {
      const pick = correctAudios[Math.floor(Math.random() * correctAudios.length)];
      return { message: pick.message, emotion: 'celebrating', audio: pick.file, useTTS: false };
    } else {
      const pick = encouragingAudios[Math.floor(Math.random() * encouragingAudios.length)];
      return { message: pick.message, emotion: 'encouraging', audio: pick.file, useTTS: false };
    }
  };

  const handlePilotQuestionFlow = (idx, isActuallyCorrect, currentAttempt, spokenText, next_action = 'REPROMPT', feedbackAudioFile = null) => {
    // Correct answer: play correct audio, then next video
    if (isActuallyCorrect) {
      setShowInstruction(true);
      setInstructionText('Great job!');
      setTimeout(async () => {
        setShowInstruction(false);
        setConversationState('done');
        // Move to next video
        if (idx === 0 || idx === 1) {
          await crossfadeToVideo('/nouns 2.mp4');
          setVideoUrl('/nouns 2.mp4');
          setCurrentQuestionIndex(2);
        } else if (idx === 2 || idx === 3) {
          await crossfadeToVideo('/nouns 3.mp4');
          setVideoUrl('/nouns 3.mp4');
          setCurrentQuestionIndex(4);
        } else if (idx === 4) {
          await crossfadeToVideo('/nouns 4.mp4');
          setVideoUrl('/nouns 4.mp4');
        } else {
          setConversationState('done');
        }
      }, 900);
      return;
    }

    // Multiple-options handling: backend may return subject-specific only_one_* files
    if (feedbackAudioFile && feedbackAudioFile.startsWith && feedbackAudioFile.startsWith('only_one')) {
      // Follow the server's instruction via next_action. If server says REPROMPT, let the user try again.
      if (next_action === 'REPROMPT' && currentAttempt === 1) {
        setConversationState('questioning');
        setIsTransitioning(false);
        setTimeout(() => startListening(), 300);
        previousAttemptTypeRef.current = 'multiple_choice_error';
        return;
      }

      // If server instructs to PROCEED (or any other action) we treat it like a final explain-and-move-on.
      if (next_action === 'PROCEED' || currentAttempt >= 1) {
        setShowInstruction(true);
        setInstructionText("Let's move to the next one!");
        setTimeout(async () => {
          setShowInstruction(false);
          setConversationState('done');
          if (idx === 0 || idx === 1) {
            await crossfadeToVideo('/nouns 2.mp4');
            setVideoUrl('/nouns 2.mp4');
            setCurrentQuestionIndex(2);
          } else if (idx === 2 || idx === 3) {
            await crossfadeToVideo('/nouns 3.mp4');
            setVideoUrl('/nouns 3.mp4');
            setCurrentQuestionIndex(4);
          } else if (idx === 4) {
            await crossfadeToVideo('/nouns 4.mp4');
            setVideoUrl('/nouns 4.mp4');
          } else {
            setConversationState('done');
          }
        }, 900);
        return;
      }
    }

    // Second attempt: move to next video regardless of multiple options
    if (currentAttempt === 2 && previousAttemptTypeRef.current === 'multiple_choice_error') {
      setShowInstruction(true);
      setInstructionText('Let\'s move to the next one!');
      setTimeout(async () => {
        setShowInstruction(false);
        setConversationState('done');
        if (idx === 0 || idx === 1) {
          await crossfadeToVideo('/nouns 2.mp4');
          setVideoUrl('/nouns 2.mp4');
          setCurrentQuestionIndex(2);
        } else if (idx === 2 || idx === 3) {
          await crossfadeToVideo('/nouns 3.mp4');
          setVideoUrl('/nouns 3.mp4');
          setCurrentQuestionIndex(4);
        } else if (idx === 4) {
          await crossfadeToVideo('/nouns 4.mp4');
          setVideoUrl('/nouns 4.mp4');
        } else {
          setConversationState('done');
        }
      }, 900);
      return;
    }

    // Any incorrect answer (wrong answer or second attempt after only_one.mp3): move to next video
    if (!isActuallyCorrect) {
      setShowInstruction(true);
      setInstructionText('Good try! Let\'s move to the next one.');
      setTimeout(async () => {
        setShowInstruction(false);
        setConversationState('done');
        if (idx === 0 || idx === 1) {
          await crossfadeToVideo('/nouns 2.mp4');
          setVideoUrl('/nouns 2.mp4');
          setCurrentQuestionIndex(2);
        } else if (idx === 2 || idx === 3) {
          await crossfadeToVideo('/nouns 3.mp4');
          setVideoUrl('/nouns 3.mp4');
          setCurrentQuestionIndex(4);
        } else if (idx === 4) {
          await crossfadeToVideo('/nouns 4.mp4');
          setVideoUrl('/nouns 4.mp4');
        } else {
          setConversationState('done');
        }
      }, 900);
      return;
    }
  };

  const handleAdvancedAnswerSubmission = async (spokenText, confidence, result, questionIndexOverride) => {
    // Ensure mic is stopped before processing
    if (isListening || isListeningRef.current) {
      stopListening();
    }

    setConversationState('processing');
    attemptCountRef.current += 1;
    const currentAttempt = attemptCountRef.current;
    setAttemptCount(currentAttempt);
    setFeedback("🤔 Let me think about that...");
    await new Promise(resolve => setTimeout(resolve, 1000));

    const idx = typeof questionIndexOverride === 'number' ? questionIndexOverride : currentQuestionIndexRef.current;
    const currentQ = questions[idx];

    try {
      // Determine question type for better AI context
      let questionType = 'general';
      if (currentQ.question.includes('person, place or a thing')) {
        questionType = 'person_place_thing';
      } else if (currentQ.question.includes('what does')) {
        questionType = 'what_does';
      } else if (currentQ.question.includes('what is')) {
        questionType = 'what_is';
      } else if (currentQ.question.includes('favorite sport')) {
        questionType = 'favorite_sport';
      }

      // Use ElevenLabs to process the answer
      const result_data = await elevenLabsService.current.validateAnswer(
        currentQ.question,
        spokenText,
        currentQ.correctAnswer,
        currentAttempt,
        userName
      );

      const isActuallyCorrect = result_data.is_correct;
      const next_action = result_data.next_action || 'REPROMPT';
      const feedbackMessage = result_data.message;

      setUserAnswer(spokenText);
      setIsAnswerCorrect(isActuallyCorrect);
      setFeedback(feedbackMessage);
      setTranscript('');
      setIsTransitioning(true);

      // Play ElevenLabs generated audio if available
      if (result_data.audioUrl) {
        const feedbackAudio = new window.Audio(result_data.audioUrl);
        feedbackAudio.addEventListener('playing', () => {
          setAudioTranscription(feedbackMessage);
          setShowTranscription(true);
        });
        feedbackAudio.addEventListener('ended', () => {
          setShowTranscription(false);
          setAudioTranscription('');
          handlePilotQuestionFlow(idx, isActuallyCorrect, currentAttempt, spokenText, next_action);
        });
        feedbackAudio.addEventListener('error', () => {
          handlePilotQuestionFlow(idx, isActuallyCorrect, currentAttempt, spokenText, next_action);
        });
        feedbackAudio.play().catch(() => {
          handlePilotQuestionFlow(idx, isActuallyCorrect, currentAttempt, spokenText, next_action);
        });
      } else {
        // Fallback to text feedback only
        handlePilotQuestionFlow(idx, isActuallyCorrect, currentAttempt, spokenText, next_action);
      }
      
      setConversationState(isActuallyCorrect ? 'celebrating' : 'encouraging');
    } catch (error) {
      console.error('Error processing answer:', error);
      setFeedback('Sorry, there was a problem validating your answer. Please try again.');
      setIsTransitioning(false);
    }
  };

  const resetQuiz = () => {
    setIsVideoEnded(false);
    setTranscript('');
    setFeedback('');
    setShowControls(true);
    setConversationState('waiting');
    setAttemptCount(0);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setIsAnswerCorrect(null);
    setIsGifVisible(false);
    setShowTaskCompleted(false);
    setVideoUrl('/nouns 1.mp4');
    setVideoOpacity(1);
    setGifOpacity(0);
    sessionIdRef.current = Date.now(); // Reset session ID for new quiz
    setHasGreetingPlayed(false);
    if (videoRef.current) videoRef.current.currentTime = 0;
  };

  if (showTaskCompleted) {
    return <TaskCompletedComponent onRestart={resetQuiz} />;
  }

  return (
    <>
      {/* Custom CSS for animations and special effects */}

      <style>{`
  /* Ensure full screen coverage with no spacing */
  body, html {
    margin: 0 !important;
    padding: 0 !important;
    overflow-x: hidden !important;
  }
  
  
  @keyframes fadeInUp {
    0% { 
      opacity: 0; 
      transform: translateY(20px); 
    }
    100% { 
      opacity: 1; 
      transform: translateY(0); 
    }
  }

  /* Seamless crossfade-only animations (no staged fadeOut/fadeIn) */
  .crossfade-container {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: #000; /* prevents flash on load */
  }
  .crossfade-layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
    will-change: opacity;
    transition: opacity 420ms ease-in-out;
    backface-visibility: hidden;
    transform: translateZ(0);
  }
`}</style>
      <div className="position-relative vw-100 vh-100 kid-bg overflow-hidden" style={{ margin: 0, padding: 0, left: 0, right: 0, top: 0, bottom: 0 }}>
        {/* Floating decorative elements (unchanged) */}
        <div className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden" style={{ pointerEvents: 'none' }}>
          <div className="position-absolute floating-icon" style={{ top: '10%', left: '10%' }}>⭐</div>
          <div className="position-absolute floating-icon" style={{ top: '20%', right: '20%', animationDelay: '0.5s' }}>🚀</div>
          <div className="position-absolute floating-icon" style={{ bottom: '20%', left: '20%', animationDelay: '1s' }}>🎯</div>
          <div className="position-absolute floating-icon" style={{ bottom: '10%', right: '10%', animationDelay: '1.5s' }}>✨</div>
          <div className="position-absolute floating-icon" style={{ top: '50%', left: '25%', animationDelay: '2s' }}>🌟</div>
          <div className="position-absolute floating-icon" style={{ top: '33%', right: '33%', animationDelay: '2.5s' }}>🎉</div>
        </div>

        {/* Crossfade Container */}
        <div className="crossfade-container">
          {/* Video Layer */}
          <video
            ref={videoRef}
            className="crossfade-layer"
            style={{ zIndex: 0, opacity: videoOpacity, cursor: !isVideoEnded ? 'pointer' : 'default' }}
            onEnded={handleVideoEnd}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onClick={!isVideoEnded ? (isPlaying ? handlePause : handlePlay) : undefined}
            preload="auto"
            playsInline
          >
            <source src={videoUrl} type="video/mp4" />
          </video>

          {/* GIF Layer */}
          {isGifVisible && (
            <img
              src={gifSrc}
              className="crossfade-layer"
              alt="Background animation"
              style={{ zIndex: 1, opacity: gifOpacity, pointerEvents: 'none' }}
            />
          )}
        </div>

        {/* Video Controls (only for nouns 1.mp4) */}
        {videoUrl === '/nouns 1.mp4' && !isVideoEnded && (
          <>
            {!isPlaying && (
              <div className="position-absolute top-50 start-50 translate-middle" style={{ zIndex: 20 }}>
                <button
                  onClick={handlePlay}
                  className="btn btn-success rounded-circle p-5 shadow-lg border-white border-5 hover-grow-lg"
                  style={{ animation: 'pulse 2s infinite' }}
                >
                  <Play size={80} fill="currentColor" />
                </button>
              </div>
            )}
            {isPlaying && showControls && (
              <div className="position-absolute bottom-0 start-0 m-4" style={{ zIndex: 20 }}>
                <button
                  onClick={handlePause}
                  className="btn btn-danger rounded-circle p-4 shadow border-white border-3 hover-grow"
                >
                  <Pause size={32} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Skip Button for Development - Always visible when video is playing */}
        {!isVideoEnded && (
          <div className="position-absolute top-0 end-0 m-3" style={{ zIndex: 30 }}>
            {<button
              onClick={handleVideoEnd}
              className="btn btn-warning rounded-pill px-3 py-2 shadow-lg border-0"
              style={{
                fontFamily: 'Comic Sans MS, cursive',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                background: 'linear-gradient(145deg, #ffc107, #ff8c00)',
                color: 'white',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                boxShadow: '0 4px 15px rgba(255, 193, 7, 0.4)',
                transition: 'all 0.3s ease',
                animation: 'pulse 2s infinite'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px) scale(1.05)';
                e.target.style.boxShadow = '0 6px 20px rgba(255, 193, 7, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = '0 4px 15px rgba(255, 193, 7, 0.4)';
              }}
            >
              ⏭️ Skip Video
            </button>}
          </div>
        )}

        {/* Quiz Interface (for pilot, library, and ball questions) */}
        {isGifVisible && (
          <>
            {/* Background Overlay (transparent) */}
            <div
              className="position-absolute top-0 start-0 w-100 h-100"
              style={{ background: 'transparent', zIndex: 10 }}
            />

            {/* Quiz Content (unchanged design) */}
            <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end align-items-center p-4" style={{ zIndex: 20 }}>
              <div className="w-100" style={{ maxWidth: '64rem' }}>
                {/* Microphone Button */}
                <div className="text-center mb-5">
                  <MicButton
                    isListening={isListening}
                    onStartListening={startListening}
                    onStopListening={stopListening}
                    disabled={isTransitioning || conversationState !== 'questioning' || showInstruction}
                    style={{ opacity: (isTransitioning || conversationState !== 'questioning' || showInstruction) ? 0.5 : 1 }}
                  />
                </div>

                <div style={{ height: '2.5rem' }}></div>

                {/* Audio Transcription Display */}
                {showTranscription && (
                  <div className="text-center mb-4">
                    <div
                      className="d-inline-block p-3 rounded-4"
                      style={{
                        // background: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',

                        maxWidth: '80%',
                        animation: 'fadeInUp 0.5s ease-out'
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-center mb-2">
                        <Volume2 size={20} className="text-white me-2" style={{ opacity: 0.3 }} />
                        <span className="fw-bold" style={{ color: 'rgba(255, 255, 255, 0.9)' }}></span>
                      </div>
                      <p
                        className="mb-0"
                        style={{
                          color: 'rgba(255, 255, 255, 0.95)',
                          fontSize: '1.1rem',
                          lineHeight: '1.4',
                          fontFamily: 'Comic Sans MS, cursive',
                          textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
                        }}
                      >
                        {audioTranscription}
                      </p>
                    </div>
                  </div>
                )}

                {/* Question Card (unchanged visuals) */}
                <div
                  className="text-center mb-2 hover-grow"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0, 123, 255, 0.3), rgba(0, 198, 255, 0.3))',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '36px',
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <div className="shadow-lg position-relative" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                    <div className="card-body p-5">
                      <h2
                        className="display-4 fw-bold mb-4"
                        style={{
                          color: '#ffffff',
                          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 0, 0, 0.5)',
                          fontFamily: 'Comic Sans MS, cursive'
                        }}
                      >
                        {questions[currentQuestionIndex].question}
                      </h2>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default NounsIntro;
//end 