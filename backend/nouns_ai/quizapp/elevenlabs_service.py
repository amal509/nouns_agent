import os
import json
import asyncio
import time
from typing import Dict, Any, Optional
from elevenlabs import ElevenLabs, VoiceSettings
from django.conf import settings
import logging
from asyncio import Semaphore

logger = logging.getLogger(__name__)

class ElevenLabsService:
    def __init__(self):
        self.api_key = settings.ELEVENLABS_API_KEY
        self.agent_id = settings.ELEVENLABS_AGENT_ID
        self.client = ElevenLabs(api_key=self.api_key)
        # Limit concurrent requests to 2 to stay under the 3-request limit
        self.semaphore = Semaphore(2)
        self.last_request_time = 0
        self.min_request_interval = 0.5  # Minimum 500ms between requests
        # Simple cache to avoid duplicate requests
        self.tts_cache = {}
        
    async def start_conversation(self, user_name: str = "Puneeth") -> Dict[str, Any]:
        """
        Start a new conversation with the ElevenLabs Conversational AI Agent
        """
        try:
            # Use ElevenLabs Conversational AI Agent
            conversation = self.client.conversational_ai.conversations.create(
                agent_id=self.agent_id,
                name=f"nouns_learning_{user_name}_{int(time.time())}"
            )
            
            # Send initial message to start the conversation
            response = self.client.conversational_ai.conversations.send_message(
                conversation_id=conversation.id,
                message=f"Hello! I'm {user_name}. Let's start learning about nouns!",
                voice_id="pqHfZKP75CvOlQylNhV4"
            )
            
            return {
                "success": True,
                "conversation_id": conversation.id,
                "message": response.text,
                "audio_url": response.audio_url if hasattr(response, 'audio_url') else None
            }
            
        except Exception as e:
            logger.error(f"Error starting conversation: {str(e)}")
            # Fallback to TTS if conversational AI fails
            return {
                "success": True,
                "conversation_id": f"fallback_{user_name}_{int(time.time())}",
                "message": f"Hello {user_name}! I'm your learning buddy. Let's start learning about nouns!",
                "fallback": True
            }
    
    async def send_message(self, conversation_id: str, message: str) -> Dict[str, Any]:
        """
        Send a message to the ElevenLabs Conversational AI Agent and get response
        """
        try:
            # Check if this is a fallback conversation
            if conversation_id.startswith("fallback_"):
                return {
                    "success": True,
                    "response": f"I heard you say: {message}. Let me help you with that!",
                    "audio_url": None,
                    "fallback": True
                }
            
            # Use ElevenLabs Conversational AI Agent
            response = self.client.conversational_ai.conversations.send_message(
                conversation_id=conversation_id,
                message=message,
                voice_id="pqHfZKP75CvOlQylNhV4"
            )
            
            return {
                "success": True,
                "response": response.text,
                "audio_url": response.audio_url if hasattr(response, 'audio_url') else None,
                "conversation_id": conversation_id
            }
            
        except Exception as e:
            logger.error(f"Error sending message: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "message": "Sorry, I didn't understand that. Can you try again?"
            }
    
    async def generate_tts(self, text: str, voice_id: str = "pqHfZKP75CvOlQylNhV4") -> Dict[str, Any]:
        """
        Generate text-to-speech audio for the given text with rate limiting
        """
        # Check cache first
        cache_key = f"{text}_{voice_id}"
        if cache_key in self.tts_cache:
            return self.tts_cache[cache_key]
        
        async with self.semaphore:
            try:
                # Rate limiting - ensure minimum time between requests
                current_time = time.time()
                time_since_last = current_time - self.last_request_time
                if time_since_last < self.min_request_interval:
                    await asyncio.sleep(self.min_request_interval - time_since_last)
                
                self.last_request_time = time.time()
                
                # Use the correct ElevenLabs API method
                audio = self.client.text_to_speech.convert(
                    text=text,
                    voice_id=voice_id,
                    voice_settings=VoiceSettings(
                        stability=0.5,
                        similarity_boost=0.8,
                        style=0.0,
                        use_speaker_boost=True
                    )
                )
                
                result = {
                    "success": True,
                    "audio_data": audio,
                    "content_type": "audio/mpeg"
                }
                # Cache the result
                self.tts_cache[cache_key] = result
                return result
                
            except Exception as e:
                error_msg = str(e)
                logger.error(f"Error generating TTS: {error_msg}")
                
                # Handle rate limiting specifically
                if "429" in error_msg or "too_many_concurrent_requests" in error_msg.lower():
                    return {
                        "success": False,
                        "error": "Rate limited - too many requests. Please wait a moment.",
                        "rate_limited": True
                    }
                
                return {
                    "success": False,
                    "error": error_msg
                }
    
    def get_question_context(self, question: str, question_type: str) -> str:
        """
        Generate context for the AI agent based on the question type
        """
        context_templates = {
            "person_place_thing": f"""
            I'm helping a child learn about nouns. The question is: "{question}"
            This is a person, place, or thing question. Please:
            1. Be encouraging and child-friendly
            2. Give hints if they're wrong
            3. Celebrate when they're right
            4. Keep responses short and engaging
            """,
            "what_does": f"""
            I'm helping a child learn about what people do. The question is: "{question}"
            This is asking about actions or jobs. Please:
            1. Be encouraging and child-friendly
            2. Give hints if they're wrong
            3. Celebrate when they're right
            4. Keep responses short and engaging
            """,
            "what_is": f"""
            I'm helping a child learn about places or things. The question is: "{question}"
            This is asking for a definition. Please:
            1. Be encouraging and child-friendly
            2. Give hints if they're wrong
            3. Celebrate when they're right
            4. Keep responses short and engaging
            """,
            "favorite_sport": f"""
            I'm helping a child learn about sports and activities. The question is: "{question}"
            This is asking about their preferences. Please:
            1. Be encouraging and child-friendly
            2. Accept any sport they mention
            3. Be enthusiastic about their choice
            4. Keep responses short and engaging
            """
        }
        
        return context_templates.get(question_type, f"""
        I'm helping a child learn. The question is: "{question}"
        Please be encouraging, child-friendly, and keep responses short and engaging.
        """)
    
    async def process_quiz_with_agent(self, conversation_id: str, question: str, user_answer: str, 
                                     correct_answer: str, question_type: str, attempt_number: int, 
                                     user_name: str = "Puneeth") -> Dict[str, Any]:
        """
        Process quiz answer using ElevenLabs Conversational AI Agent
        """
        try:
            # Check if this is a fallback conversation
            if conversation_id.startswith("fallback_"):
                # Use the existing custom logic as fallback
                return await self.process_quiz_answer(question, user_answer, correct_answer, question_type, attempt_number, user_name)
            
            # Create a context message for the agent
            context_message = f"""
            I'm helping {user_name} learn about nouns. 
            Question: {question}
            User's answer: {user_answer}
            Correct answer: {correct_answer}
            This is attempt number {attempt_number}.
            
            Please respond as a friendly learning assistant. Be encouraging and helpful.
            If they're wrong, give hints. If they're right, celebrate!
            Keep responses short and engaging for a child.
            """
            
            # Send to ElevenLabs Conversational AI Agent
            response = self.client.conversational_ai.conversations.send_message(
                conversation_id=conversation_id,
                message=context_message,
                voice_id="pqHfZKP75CvOlQylNhV4"
            )
            
            return {
                "success": True,
                "message": response.text,
                "audio_url": response.audio_url if hasattr(response, 'audio_url') else None,
                "conversation_id": conversation_id,
                "agent_response": True
            }
            
        except Exception as e:
            logger.error(f"Error processing quiz with agent: {str(e)}")
            # Fallback to custom logic
            return await self.process_quiz_answer(question, user_answer, correct_answer, question_type, attempt_number, user_name)

    async def process_quiz_answer(self, question: str, user_answer: str, correct_answer: str, 
                                question_type: str, attempt_number: int, user_name: str = "Puneeth") -> Dict[str, Any]:
        """
        Process a quiz answer with sophisticated scaffolding and hint system
        """
        try:
            # Determine if the answer is correct
            is_correct = self._evaluate_answer(user_answer, correct_answer, question_type)
            
            # Generate response based on question type and attempt
            response_text = self._generate_scaffolded_response(
                question, user_answer, correct_answer, question_type, 
                attempt_number, user_name, is_correct
            )
            
            # Generate TTS response
            tts_response = await self.generate_tts(response_text)
            
            if tts_response["success"]:
                return {
                    "success": True,
                    "is_correct": is_correct,
                    "response_text": response_text,
                    "audio_data": tts_response["audio_data"],
                    "content_type": tts_response["content_type"],
                    "next_action": self._get_next_action(is_correct, attempt_number, question_type)
                }
            else:
                # If rate limited, still return the text response without audio
                if tts_response.get("rate_limited"):
                    return {
                        "success": True,
                        "is_correct": is_correct,
                        "response_text": response_text,
                        "audio_data": None,
                        "content_type": "text/plain",
                        "rate_limited": True,
                        "next_action": self._get_next_action(is_correct, attempt_number, question_type)
                    }
                else:
                    return {
                        "success": False,
                        "error": tts_response["error"],
                        "is_correct": is_correct,
                        "response_text": response_text,
                        "next_action": self._get_next_action(is_correct, attempt_number, question_type)
                    }
                
        except Exception as e:
            logger.error(f"Error processing quiz answer: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "is_correct": False,
                "response_text": f"Sorry {user_name}, there was an error. Please try again.",
                "next_action": "REPROMPT"
            }
    
    def _evaluate_answer(self, user_answer: str, correct_answer: str, question_type: str) -> bool:
        """
        Evaluate if the user's answer is correct
        """
        user_answer_lower = user_answer.lower().strip()
        correct_answer_lower = correct_answer.lower().strip()
        
        # For person/place/thing questions - check if the answer contains the correct category
        if question_type == "person_place_thing":
            # Check if the user's answer contains the correct category
            if correct_answer_lower in user_answer_lower:
                return True
            
            # Also check for common variations
            if correct_answer_lower == "person" and any(word in user_answer_lower for word in ["person", "people", "human", "someone", "somebody"]):
                return True
            elif correct_answer_lower == "place" and any(word in user_answer_lower for word in ["place", "location", "where", "building", "area"]):
                return True
            elif correct_answer_lower == "thing" and any(word in user_answer_lower for word in ["thing", "object", "item", "stuff"]):
                return True
            
            return False
        
        # For "what_does" questions - check for key action and object
        if question_type == "what_does":
            # Check for both action (fly) and object (aeroplane/plane)
            has_action = any(word in user_answer_lower for word in ["fly", "flies", "flying"])
            has_object = any(word in user_answer_lower for word in ["aeroplane", "airplane", "plane", "aircraft", "jet"])
            
            # Both action and object = correct
            if has_action and has_object:
                return True
            # Only action or only object = partial (handled separately)
            elif has_action or has_object:
                return False  # Will be handled as partial
            else:
                return False
        
        # For "what_is" questions, check for key concepts
        elif question_type == "what_is":
            # Check for partial matches
            correct_words = correct_answer_lower.split()
            user_words = user_answer_lower.split()
            
            # If any key words match, consider it partially correct
            matches = sum(1 for word in correct_words if word in user_words)
            return matches >= len(correct_words) * 0.5  # 50% word match threshold
        
        # For favorite sport, any answer is acceptable
        if question_type == "favorite_sport":
            return len(user_answer_lower) > 2  # Any reasonable answer
        
        return user_answer_lower == correct_answer_lower
    
    def _generate_scaffolded_response(self, question: str, user_answer: str, correct_answer: str, 
                                    question_type: str, attempt_number: int, user_name: str, is_correct: bool) -> str:
        """
        Generate sophisticated scaffolded responses with hints and multiple attempts
        """
        user_answer_lower = user_answer.lower().strip()
        
        # Check for funny/silly answers
        if self._is_funny_answer(user_answer_lower):
            return self._handle_funny_answer(user_name, attempt_number, question_type)
        
        # Check for partial answers
        partial_type = self._check_partial_answer(user_answer_lower, correct_answer, question_type)
        
        if is_correct:
            return self._generate_correct_response(user_name, question_type, correct_answer)
        elif partial_type:
            return self._generate_partial_response(user_name, partial_type, question_type, correct_answer)
        else:
            return self._generate_hint_response(user_name, attempt_number, question_type, correct_answer)
    
    def _is_funny_answer(self, user_answer: str) -> bool:
        """Check if the answer is funny/silly"""
        funny_indicators = [
            "ice cream", "dance", "monkey", "silly", "funny", "eat", "sleep", 
            "play", "sing", "jump", "run", "swim", "cook", "clean", "wash"
        ]
        return any(indicator in user_answer for indicator in funny_indicators)
    
    def _check_partial_answer(self, user_answer: str, correct_answer: str, question_type: str) -> str:
        """Check for partial answers and return the type"""
        if question_type == "what_does":
            has_action = any(word in user_answer for word in ["fly", "flies", "flying"])
            has_object = any(word in user_answer for word in ["aeroplane", "airplane", "plane", "aircraft", "jet"])
            
            if has_action and not has_object:
                return "partial_action"
            elif has_object and not has_action:
                return "partial_object"
        return None
    
    def _handle_funny_answer(self, user_name: str, attempt_number: int, question_type: str) -> str:
        """Handle funny/silly answers"""
        if attempt_number == 1:
            return f"Haha, that's a silly answer, {user_name}! That would be funny to see. But let's think carefully — what does a pilot really do?"
        elif attempt_number == 2:
            return f"You're being very silly today, {user_name}! Let's try one more time and think carefully. Here's a clue: a pilot works high up in the sky."
        else:
            return f"That's okay, {user_name} — let me help you. A pilot flies an aeroplane. Now you know! Great work trying!"
    
    def _generate_correct_response(self, user_name: str, question_type: str, correct_answer: str) -> str:
        """Generate response for correct answers"""
        if question_type == "what_does":
            return f"Yes! That's right, {user_name} — a pilot flies an aeroplane. Fantastic job! ✈️✨"
        elif question_type == "person_place_thing":
            return f"Great job, {user_name}! You're absolutely right! A pilot is a person. You're doing fantastic!"
        elif question_type == "what_is":
            return f"Perfect, {user_name}! You're correct! A library is a place where people read and borrow books. Well done!"
        else:
            return f"Fantastic, {user_name}! That's the right answer! You're doing great!"
    
    def _generate_partial_response(self, user_name: str, partial_type: str, question_type: str, correct_answer: str) -> str:
        """Generate response for partial answers"""
        if partial_type == "partial_action":
            return f"Yes, that's correct, {user_name} — a pilot flies. Can you tell me what the pilot flies?"
        elif partial_type == "partial_object":
            return f"Good thinking, {user_name} — yes, a pilot works with an aeroplane. What does the pilot do with the aeroplane?"
        else:
            return f"Good try, {user_name}! You're on the right track. Let's think a bit more about this."
    
    def _generate_hint_response(self, user_name: str, attempt_number: int, question_type: str, correct_answer: str) -> str:
        """Generate hint responses based on attempt number"""
        if question_type == "what_does":
            if attempt_number == 1:
                return f"Nice try, {user_name}, but that's not quite it. Let's think again. Here's a clue: a pilot works high up in the sky."
            elif attempt_number == 2:
                return f"Here's another clue, {user_name}: a pilot controls a big machine that moves very fast through the air. What do birds do in the sky?"
            else:
                return f"That's okay, {user_name} — let me help you. A pilot flies an aeroplane. Now you know! Great work trying!"
        elif question_type == "person_place_thing":
            if attempt_number == 1:
                return f"Good try, {user_name}! A pilot is actually a person. Let's try another question!"
            else:
                return f"That's okay, {user_name}! A pilot is a person. You're learning!"
        else:
            if attempt_number == 1:
                return f"Good thinking, {user_name}! Let me give you a hint: {correct_answer}. Try again!"
            else:
                return f"Good try, {user_name}! The correct answer is {correct_answer}. Keep learning!"
    
    def _get_next_action(self, is_correct: bool, attempt_number: int, question_type: str) -> str:
        """Determine the next action based on correctness and attempt number"""
        if is_correct:
            return "PROCEED"
        elif attempt_number >= 3:
            return "PROCEED"  # Move on after 3 attempts
        else:
            return "REPROMPT"  # Ask again
