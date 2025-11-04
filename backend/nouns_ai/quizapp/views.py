import json
import asyncio
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .elevenlabs_service import ElevenLabsService
import logging

logger = logging.getLogger(__name__)

@csrf_exempt
@require_http_methods(["POST"])
def start_conversation(request):
    """Start a new conversation with ElevenLabs agent"""
    try:
        data = json.loads(request.body)
        user_name = data.get('name', 'Puneeth')
        
        service = ElevenLabsService()
        result = asyncio.run(service.start_conversation(user_name))
        
        return JsonResponse(result)
    except Exception as e:
        logger.error(f"Error in start_conversation: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e),
            "message": "Failed to start conversation"
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def send_message(request):
    """Send a message to the ElevenLabs agent"""
    try:
        data = json.loads(request.body)
        conversation_id = data.get('conversation_id')
        message = data.get('message')
        
        if not conversation_id or not message:
            return JsonResponse({
                "success": False,
                "error": "Missing conversation_id or message"
            }, status=400)
        
        service = ElevenLabsService()
        result = asyncio.run(service.send_message(conversation_id, message))
        
        return JsonResponse(result)
    except Exception as e:
        logger.error(f"Error in send_message: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e),
            "message": "Failed to send message"
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def process_answer(request):
    """Process a quiz answer with ElevenLabs AI"""
    try:
        data = json.loads(request.body)
        question = data.get('question')
        user_answer = data.get('user_answer')
        correct_answer = data.get('correct_answer')
        question_type = data.get('question_type', 'general')
        attempt_number = data.get('attempt_number', 1)
        user_name = data.get('user_name', 'Puneeth')
        
        if not all([question, user_answer, correct_answer]):
            return JsonResponse({
                "success": False,
                "error": "Missing required fields"
            }, status=400)
        
        service = ElevenLabsService()
        result = asyncio.run(service.process_quiz_answer(
            question, user_answer, correct_answer, 
            question_type, attempt_number, user_name
        ))
        
        if result["success"]:
            # Return audio data as response
            response = HttpResponse(result["audio_data"], content_type=result["content_type"])
            response['X-Response-Text'] = result["response_text"]
            response['X-Is-Correct'] = str(result["is_correct"])
            return response
        else:
            return JsonResponse(result, status=500)
            
    except Exception as e:
        logger.error(f"Error in process_answer: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e),
            "message": "Failed to process answer"
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def generate_tts(request):
    """Generate text-to-speech audio"""
    try:
        data = json.loads(request.body)
        text = data.get('text')
        voice_type = data.get('voice_type', 'child_friendly')
        user_name = data.get('user_name', 'Puneeth')
        
        if not text:
            return JsonResponse({
                "success": False,
                "error": "Missing text parameter"
            }, status=400)
        
        # Map voice types to ElevenLabs voice IDs
        voice_mapping = {
            'child_friendly': 'pqHfZKP75CvOlQylNhV4',  # New voice
            'female': 'EXAVITQu4vr4xnSDxMaL',  # Bella
            'male': 'VR6AewLTigWG4xSOukaG',  # Arnold
        }
        
        voice_id = voice_mapping.get(voice_type, 'pqHfZKP75CvOlQylNhV4')
        
        service = ElevenLabsService()
        result = asyncio.run(service.generate_tts(text, voice_id))
        
        if result["success"]:
            response = HttpResponse(result["audio_data"], content_type=result["content_type"])
            return response
        else:
            # If rate limited, return a text response instead of error
            if result.get("rate_limited"):
                return JsonResponse({
                    "success": True,
                    "text_response": text,
                    "rate_limited": True,
                    "message": "Audio generation temporarily unavailable due to high demand. Text response provided."
                })
            return JsonResponse(result, status=500)
            
    except Exception as e:
        logger.error(f"Error in generate_tts: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e),
            "message": "Failed to generate TTS"
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def validate_answer(request):
    """Validate quiz answer and return feedback (legacy endpoint for compatibility)"""
    try:
        data = json.loads(request.body)
        question = data.get('question')
        user_answer = data.get('user_answer')
        correct_answer = data.get('correct_answer')
        attempt_number = data.get('attempt_number', 1)
        user_name = data.get('user_name', 'Puneeth')
        conversation_id = data.get('conversation_id', '')
        
        # Determine question type based on question content
        question_type = "general"
        if "person, place or a thing" in question.lower():
            question_type = "person_place_thing"
        elif "what does" in question.lower():
            question_type = "what_does"
        elif "what is" in question.lower():
            question_type = "what_is"
        elif "favorite sport" in question.lower():
            question_type = "favorite_sport"
        
        service = ElevenLabsService()
        
        # Try to use ElevenLabs Conversational AI Agent first
        if conversation_id and not conversation_id.startswith("fallback_"):
            result = asyncio.run(service.process_quiz_with_agent(
                conversation_id, question, user_answer, correct_answer, question_type, attempt_number, user_name
            ))
        else:
            # Fallback to custom logic
            result = asyncio.run(service.process_quiz_answer(
                question, user_answer, correct_answer, 
                question_type, attempt_number, user_name
            ))
        
        if result["success"]:
            return JsonResponse({
                "is_correct": result["is_correct"],
                "message": result["response_text"],
                "audio_feedback": "elevenlabs_generated",  # Flag for frontend
                "next_action": "PROCEED" if result["is_correct"] else "REPROMPT"
            })
        else:
            # Fallback response
            return JsonResponse({
                "is_correct": False,
                "message": f"Good try, {user_name}! Let's try again.",
                "audio_feedback": None,
                "next_action": "REPROMPT"
            })
            
    except Exception as e:
        logger.error(f"Error in validate_answer: {str(e)}")
        return JsonResponse({
            "is_correct": False,
            "message": f"Sorry {user_name}, there was an error. Please try again.",
            "audio_feedback": None,
            "next_action": "REPROMPT"
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def generate_greeting(request):
    """Generate personalized greeting (legacy endpoint for compatibility)"""
    try:
        data = json.loads(request.body)
        name = data.get('name', 'Puneeth')
        
        greeting_text = f"Hello {name}! Welcome to our fun learning adventure! Are you ready to learn about nouns?"
        
        service = ElevenLabsService()
        result = asyncio.run(service.generate_tts(greeting_text))
        
        if result["success"]:
            response = HttpResponse(result["audio_data"], content_type=result["content_type"])
            return response
        else:
            return JsonResponse({
                "success": False,
                "error": result["error"]
            }, status=500)
            
    except Exception as e:
        logger.error(f"Error in generate_greeting: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=500)
