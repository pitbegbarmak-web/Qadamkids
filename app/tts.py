"""Optional Microsoft Azure Speech TTS, with browser speech as frontend fallback."""
import os
from xml.sax.saxutils import escape

import httpx
from fastapi import HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field
from typing import Literal

class SpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5900)
    language: Literal["kk", "ru"]


def azure_tts_available() -> bool:
    return bool(os.getenv("AZURE_SPEECH_KEY", "").strip() and os.getenv("AZURE_SPEECH_REGION", "").strip())


async def synthesize_audio(body: SpeechRequest) -> Response:
    if not azure_tts_available():
        raise HTTPException(status_code=503, detail="Azure TTS not configured; use browser speech")
    voice, lang = ("kk-KZ-AigulNeural", "kk-KZ") if body.language == "kk" else ("ru-RU-SvetlanaNeural", "ru-RU")
    region = os.environ["AZURE_SPEECH_REGION"].strip().lower()
    if not region.replace('-', '').isalnum():
        raise HTTPException(status_code=500, detail="Invalid Azure region")
    ssml = f"""<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{lang}"><voice name="{voice}">{escape(body.text)}</voice></speak>"""
    headers = {
        "Ocp-Apim-Subscription-Key": os.environ["AZURE_SPEECH_KEY"],
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-16khz-64kbitrate-mono-mp3",
        "User-Agent": "Qadamkids-KT3",
    }
    try:
        async with httpx.AsyncClient(timeout=35) as client:
            result = await client.post(
                f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
                headers=headers, content=ssml.encode("utf-8"),
            )
            result.raise_for_status()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail=f"Speech API error: {exc.response.status_code}") from None
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Speech API unavailable") from None
    return Response(result.content, media_type="audio/mpeg", headers={"Cache-Control":"no-store"})
