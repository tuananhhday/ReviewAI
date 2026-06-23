import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.embedding import embed_texts, _get_model

model = _get_model()
print("Model loaded:", model is not None)
if model:
    print("Model type:", type(model))
    
res = embed_texts(["Test embedding text"])
print("Model name used:", res[0])
print("Embedding dimension:", res[1])
print("Embedding vector length:", len(res[2][0]))
print("First 5 elements:", res[2][0][:5])
