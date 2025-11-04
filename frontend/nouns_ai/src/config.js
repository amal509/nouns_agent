// Configuration for ElevenLabs integration
export const config = {
  // Backend API URL
  backendUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000/quiz/api',
  
  // ElevenLabs configuration (these should be set in your .env file)
  elevenLabsApiKey: import.meta.env.VITE_ELEVENLABS_API_KEY || 'your_elevenlabs_api_key_here',
  elevenLabsAgentId: import.meta.env.VITE_ELEVENLABS_AGENT_ID || 'your_agent_id_here',
  
  // Voice settings
  voiceSettings: {
    child_friendly: 'pqHfZKP75CvOlQylNhV4', // Adam voice
    female: 'EXAVITQu4vr4xnSDxMaL', // Bella voice
    male: 'pqHfZKP75CvOlQylNhV4', // Arnold voice
  }
};
