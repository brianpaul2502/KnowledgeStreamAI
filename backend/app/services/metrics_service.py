from datetime import datetime
from typing import Optional


questions_asked = 0

question_history = []


def record_question(
    question: str,
    document: Optional[str] = None,
):
    global questions_asked

    questions_asked += 1

    question_history.append(
        {
            "question": question,
            "document": document,
            "timestamp": datetime.utcnow().isoformat(),
        }
    )


def increment_questions():
    global questions_asked
    questions_asked += 1


def get_questions_count():
    return questions_asked


def get_question_history():
    return question_history