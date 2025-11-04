from django.urls import path
from . import views

urlpatterns = [
    path('start-conversation/', views.start_conversation, name='start_conversation'),
    path('send-message/', views.send_message, name='send_message'),
    path('process-answer/', views.process_answer, name='process_answer'),
    path('generate-tts/', views.generate_tts, name='generate_tts'),
    path('validate-answer/', views.validate_answer, name='validate_answer'),
    path('generate-greeting/', views.generate_greeting, name='generate_greeting'),
]
