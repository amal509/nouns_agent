import { config } from '../config.js';

// ElevenLabs Service for handling AI conversations
class ElevenLabsService {
  constructor() {
    this.baseUrl = config.backendUrl;
    this.conversationId = null;
  }

  // Start a new conversation with the AI agent
  async startConversation(userName = 'Puneeth') {
    try {
      const response = await fetch(`${this.baseUrl}/start-conversation/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: userName }),
      });

      const data = await response.json();
      
      if (data.success) {
        this.conversationId = data.conversation_id;
        return {
          success: true,
          message: data.message,
          conversationId: data.conversation_id
        };
      } else {
        throw new Error(data.error || 'Failed to start conversation');
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      return {
        success: false,
        error: error.message,
        message: 'Sorry, I couldn\'t start our conversation. Please try again.'
      };
    }
  }

  // Send a message to the AI agent
  async sendMessage(message) {
    if (!this.conversationId) {
      throw new Error('No active conversation');
    }

    try {
      const response = await fetch(`${this.baseUrl}/send-message/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation_id: this.conversationId,
          message: message
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      return {
        success: false,
        error: error.message,
        message: 'Sorry, I didn\'t understand that. Can you try again?'
      };
    }
  }

  // Process a quiz answer with AI feedback
  async processQuizAnswer(question, userAnswer, correctAnswer, questionType, attemptNumber, userName = 'Puneeth') {
    try {
      const response = await fetch(`${this.baseUrl}/process-answer/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          user_answer: userAnswer,
          correct_answer: correctAnswer,
          question_type: questionType,
          attempt_number: attemptNumber,
          user_name: userName
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const responseText = response.headers.get('X-Response-Text') || '';
        const isCorrect = response.headers.get('X-Is-Correct') === 'True';
        
        return {
          success: true,
          audioBlob,
          responseText,
          isCorrect,
          audioUrl: URL.createObjectURL(audioBlob)
        };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process answer');
      }
    } catch (error) {
      console.error('Error processing quiz answer:', error);
      return {
        success: false,
        error: error.message,
        isCorrect: false,
        responseText: `Good try, ${userName}! Let's try again.`
      };
    }
  }

  // Generate TTS for any text
  async generateTTS(text, voiceType = 'child_friendly', userName = 'Puneeth') {
    try {
      const response = await fetch(`${this.baseUrl}/generate-tts/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice_type: voiceType,
          user_name: userName
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        return {
          success: true,
          audioBlob,
          audioUrl: URL.createObjectURL(audioBlob)
        };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate TTS');
      }
    } catch (error) {
      console.error('Error generating TTS:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Validate answer (legacy compatibility)
  async validateAnswer(question, userAnswer, correctAnswer, attemptNumber, userName = 'Puneeth') {
    try {
      const response = await fetch(`${this.baseUrl}/validate-answer/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          user_answer: userAnswer,
          correct_answer: correctAnswer,
          attempt_number: attemptNumber,
          user_name: userName
        }),
      });

      const data = await response.json();
      
      // If it's an ElevenLabs generated response, we need to generate TTS
      if (data.audio_feedback === 'elevenlabs_generated') {
        const ttsResult = await this.generateTTS(data.message, 'child_friendly', userName);
        if (ttsResult.success) {
          return {
            ...data,
            audioUrl: ttsResult.audioUrl,
            audioBlob: ttsResult.audioBlob
          };
        }
      }
      
      return data;
    } catch (error) {
      console.error('Error validating answer:', error);
      return {
        is_correct: false,
        message: `Sorry ${userName}, there was an error. Please try again.`,
        audio_feedback: null,
        next_action: 'REPROMPT'
      };
    }
  }

  // Generate greeting (legacy compatibility)
  async generateGreeting(userName = 'Puneeth') {
    try {
      const response = await fetch(`${this.baseUrl}/generate-greeting/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: userName }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        return {
          success: true,
          audioBlob,
          audioUrl: URL.createObjectURL(audioBlob)
        };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate greeting');
      }
    } catch (error) {
      console.error('Error generating greeting:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Play audio from blob or URL
  playAudio(audioBlobOrUrl, onEnded = null, onError = null) {
    const audio = new Audio();
    
    if (audioBlobOrUrl instanceof Blob) {
      audio.src = URL.createObjectURL(audioBlobOrUrl);
    } else {
      audio.src = audioBlobOrUrl;
    }

    if (onEnded) {
      audio.addEventListener('ended', onEnded);
    }

    if (onError) {
      audio.addEventListener('error', onError);
    }

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        if (onEnded) onEnded();
        resolve();
      };
      audio.onerror = (error) => {
        if (onError) onError(error);
        reject(error);
      };
      audio.play().catch(reject);
    });
  }

  // Clean up conversation
  resetConversation() {
    this.conversationId = null;
  }
}

export default ElevenLabsService;
