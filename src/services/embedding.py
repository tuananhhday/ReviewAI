"""Embedding service for the AI chat semantic search.

Produces fixed-size 384-dim vectors using the multilingual MiniLM model
(`paraphrase-multilingual-MiniLM-L12-v2`). When the model cannot be loaded
(offline / missing weights), a deterministic hashing fallback is used so the
output dimension always matches the pgvector `vector(384)` column.
"""

from __future__ import annotations

import hashlib
import math
import re

EMBEDDING_MODEL_NAME = "paraphrase-multilingual-MiniLM-L12-v2"
EMBEDDING_DIM = 384

_model = None
_model_loaded = False


import sys

def _get_model():
    """Load the SentenceTransformer model once (singleton)."""
    global _model, _model_loaded
    print(f"[Debug _get_model] _model_loaded: {_model_loaded}, _model is None: {_model is None}, module name: {__name__}")
    if _model_loaded:
        return _model

    _model_loaded = True
    try:
        from sentence_transformers import SentenceTransformer

        _model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    except Exception as ex:  # offline or missing weights
        print(f"[Warning] Embedding model unavailable: {ex}. Using deterministic fallback.")
        _model = None
    return _model


def _fallback_embedding(text: str) -> list[float]:
    """Deterministic 384-dim hashing embedding (L2-normalized)."""
    vec = [0.0] * EMBEDDING_DIM
    tokens = re.findall(r"\w+", text.lower())
    if not tokens:
        return vec

    for token in tokens:
        digest = hashlib.blake2b(token.encode("utf-8"), digest_size=8).digest()
        bucket = int.from_bytes(digest[:4], "little") % EMBEDDING_DIM
        sign = 1.0 if digest[4] % 2 == 0 else -1.0
        vec[bucket] += sign

    norm = math.sqrt(sum(value * value for value in vec))
    if norm > 0:
        vec = [value / norm for value in vec]
    return vec


def embed_texts(texts: list[str]) -> tuple[str, int, list[list[float]]]:
    """Embed a list of texts.

    Returns (model_name, dimension, embeddings).
    """
    cleaned = [text if isinstance(text, str) else str(text) for text in texts]
    model = _get_model()

    if model is not None:
        try:
            vectors = model.encode(cleaned, normalize_embeddings=True).tolist()
            return EMBEDDING_MODEL_NAME, EMBEDDING_DIM, vectors
        except Exception as ex:
            print(f"[Warning] Embedding inference failed: {ex}. Using deterministic fallback.")

    vectors = [_fallback_embedding(text) for text in cleaned]
    return f"{EMBEDDING_MODEL_NAME}-fallback", EMBEDDING_DIM, vectors
