"""
agent_chains.py — Calls Qwen via HuggingFace InferenceClient with retry and fallback.
"""
from huggingface_hub import InferenceClient
from app.config import settings
import time


# Primary model and a smaller/faster fallback
PRIMARY_MODEL = settings.QWEN_MODEL_ID  # Qwen2.5-72B-Instruct
FALLBACK_MODEL = "Qwen/Qwen2.5-7B-Instruct"


def call_qwen(system_prompt: str, user_message: str) -> str:
    """
    Call Qwen LLM with retry logic.
    Attempt 1: Primary model (72B) with full context
    Attempt 2: Primary model retry
    Attempt 3: Fallback model (7B) — faster, less likely to timeout
    """
    client = InferenceClient(token=settings.HUGGINGFACE_API_TOKEN)

    attempts = [
        (PRIMARY_MODEL, 2500, 0),
        (PRIMARY_MODEL, 2000, 3),
        (FALLBACK_MODEL, 2500, 2),
    ]

    last_error = None
    for model_id, max_tokens, wait in attempts:
        if wait > 0:
            print(f"[Qwen] Retrying with {model_id} in {wait}s...")
            time.sleep(wait)
        try:
            print(f"[Qwen] Calling {model_id} (max_tokens={max_tokens})...")
            response = client.chat_completion(
                model=model_id,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message},
                ],
                max_tokens=max_tokens,
                temperature=0.05,
                top_p=0.85,
            )
            result = response.choices[0].message.content or ""
            print(f"[Qwen] Success — {len(result)} chars")
            return result
        except Exception as e:
            last_error = e
            print(f"[Qwen] {model_id} failed: {e}")

    raise last_error  # type: ignore
