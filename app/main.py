"""Local development: python -m uvicorn app.main:app --reload"""
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from .storage import init_db, list_topics
from .story_engine import StoryRequest, generate_story, get_provider
from .tts import SpeechRequest, synthesize_audio, azure_tts_available

STATIC = Path(__file__).resolve().parent / 'static'

@asynccontextmanager
async def lifespan(app):
    init_db()
    yield

app = FastAPI(title='Qadamkids – КТ3', lifespan=lifespan)
app.mount('/static', StaticFiles(directory=str(STATIC)),name='static')

@app.get('/')
async def index():
    return FileResponse(STATIC / 'index.html')

@app.get('/api/status')
async def status():
    provider = get_provider()
    return {'ok': True, 'provider': provider, 'ai_enabled': provider!='demo', 'database':'SQLite', 'tts_provider': 'azure' if azure_tts_available() else 'browser'}

@app.get('/api/topics')
async def topics():
    return list_topics()

@app.post('/api/generate')
async def generate(body:StoryRequest):
    return await generate_story(body)

@app.post("/api/tts")
async def text_to_speech(body: SpeechRequest):
    return await synthesize_audio(body)
