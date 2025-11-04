# ElevenLabs Integration Guide

This document explains how to set up and use the ElevenLabs conversational AI integration in your nouns learning game.

## Overview

The integration replaces the previous MP3-based audio feedback system with ElevenLabs' conversational AI agent, providing:
- Natural, AI-generated voice responses
- Contextual feedback based on question types
- Personalized interactions with the child's name
- Real-time conversation flow

## Setup Instructions

### 1. Backend Configuration

1. **Install Dependencies**
   ```bash
   cd backend/nouns_ai
   pip install -r requirements.txt
   ```

2. **Configure ElevenLabs Credentials**
   - Update `config.py` with your actual ElevenLabs API key and Agent ID:
   ```python
   ELEVENLABS_API_KEY = "your_actual_api_key_here"
   ELEVENLABS_AGENT_ID = "your_actual_agent_id_here"
   ```

3. **Run Django Server**
   ```bash
   python manage.py runserver
   ```

### 2. Frontend Configuration

1. **Install Dependencies**
   ```bash
   cd frontend/nouns_ai
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the frontend directory:
   ```env
   VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
   VITE_ELEVENLABS_AGENT_ID=your_agent_id_here
   VITE_BACKEND_URL=https://fldv728k-8000.inc1.devtunnels.ms/quiz/api
   ```

3. **Run Frontend**
   ```bash
   npm run dev
   ```

## API Endpoints

### Backend Endpoints

- `POST /quiz/api/start-conversation/` - Start a new conversation with the AI agent
- `POST /quiz/api/send-message/` - Send a message to the AI agent
- `POST /quiz/api/process-answer/` - Process a quiz answer with AI feedback
- `POST /quiz/api/generate-tts/` - Generate text-to-speech audio
- `POST /quiz/api/validate-answer/` - Validate quiz answer (legacy compatibility)
- `POST /quiz/api/generate-greeting/` - Generate personalized greeting

### Frontend Service

The `ElevenLabsService` class provides methods for:
- Starting conversations
- Sending messages
- Processing quiz answers
- Generating TTS audio
- Playing audio responses

## Key Features

### 1. Conversational AI Agent
- Uses ElevenLabs' conversational AI for natural interactions
- Context-aware responses based on question types
- Personalized with the child's name

### 2. Question Type Detection
The system automatically detects question types:
- `person_place_thing` - "Is X a person, place or thing?"
- `what_does` - "What does X do?"
- `what_is` - "What is X?"
- `favorite_sport` - "What's your favorite sport?"

### 3. Voice Settings
- Child-friendly voice (Adam) by default
- Configurable voice types
- Natural speech patterns

### 4. Error Handling
- Graceful fallbacks if ElevenLabs is unavailable
- Text-based feedback as backup
- Comprehensive error logging

## Testing

Run the test script to verify the integration:

```bash
cd backend/nouns_ai
python test_elevenlabs.py
```

## Troubleshooting

### Common Issues

1. **API Key Not Found**
   - Ensure your ElevenLabs API key is correctly set in `config.py`
   - Check that the key has the necessary permissions

2. **Agent ID Invalid**
   - Verify your ElevenLabs Agent ID is correct
   - Ensure the agent is properly configured in ElevenLabs dashboard

3. **CORS Errors**
   - Check that your frontend URL is in the `CORS_ALLOWED_ORIGINS` list
   - Verify the backend is running on the correct port

4. **Audio Not Playing**
   - Check browser console for errors
   - Ensure audio permissions are granted
   - Verify the audio blob is being generated correctly

### Debug Mode

Enable debug logging by setting:
```python
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
        },
    },
    'loggers': {
        'quizapp': {
            'handlers': ['console'],
            'level': 'DEBUG',
        },
    },
}
```

## Migration from MP3 System

The integration maintains backward compatibility with the existing MP3 system:
- Legacy endpoints still work
- Fallback to text feedback if audio generation fails
- Gradual migration path

## Performance Considerations

- Audio generation adds latency (typically 1-3 seconds)
- Consider preloading common responses
- Implement caching for frequently used phrases
- Monitor API usage and costs

## Security Notes

- API keys are stored server-side only
- No sensitive data is exposed to the frontend
- All API calls are made through the backend proxy
- CORS is properly configured for security

## Support

For issues with:
- ElevenLabs API: Check ElevenLabs documentation
- Django backend: Check Django logs and error messages
- Frontend integration: Check browser console and network tab
- General integration: Review this documentation and test scripts
