from google import genai
from dotenv import load_dotenv
import os
import time

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def generate_answer(question: str, context: str):

    prompt = f"""
You are a helpful AI assistant.

Answer the user's question using ONLY the provided context.

If the answer can be reasonably inferred from the context,
answer it.

If the information truly does not exist,
reply:

"I couldn't find that information in the uploaded documents."

Context:
{context}

Question:
{question}
"""

    for attempt in range(3):

        try:
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=prompt,
            )

            return response.text

        except Exception as error:

            print(
                f"Gemini attempt {attempt + 1} failed: {error}"
            )

            if attempt < 2:
                time.sleep(2)

    return (
        "Gemini is temporarily unavailable. "
        "Please try again in a moment."
    )