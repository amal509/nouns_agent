#!/usr/bin/env python3
"""
Test script for ElevenLabs integration
Run this to test if the ElevenLabs service is working correctly
"""

import os
import sys
import asyncio
import django

# Add the project directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nouns_ai.settings')
django.setup()

from quizapp.elevenlabs_service import ElevenLabsService

async def test_elevenlabs():
    print("Testing ElevenLabs integration...")
    
    # Initialize the service
    service = ElevenLabsService()
    
    print(f"API Key: {service.api_key[:10]}..." if service.api_key else "No API key found")
    print(f"Agent ID: {service.agent_id}")
    
    # Test TTS generation
    print("\n1. Testing TTS generation...")
    try:
        result = await service.generate_tts("Hello! This is a test of ElevenLabs integration.")
        if result["success"]:
            print("✅ TTS generation successful!")
            print(f"   Audio data size: {len(result['audio_data'])} bytes")
        else:
            print(f"❌ TTS generation failed: {result['error']}")
    except Exception as e:
        print(f"❌ TTS generation error: {str(e)}")
    
    # Test quiz answer processing
    print("\n2. Testing quiz answer processing...")
    try:
        result = await service.process_quiz_answer(
            question="Is pilot a person, place or a thing?",
            user_answer="person",
            correct_answer="person",
            question_type="person_place_thing",
            attempt_number=1,
            user_name="TestUser"
        )
        if result["success"]:
            print("✅ Quiz answer processing successful!")
            print(f"   Is correct: {result['is_correct']}")
            print(f"   Response text: {result['response_text'][:100]}...")
        else:
            print(f"❌ Quiz answer processing failed: {result['error']}")
    except Exception as e:
        print(f"❌ Quiz answer processing error: {str(e)}")
    
    print("\nTest completed!")

if __name__ == "__main__":
    asyncio.run(test_elevenlabs())
