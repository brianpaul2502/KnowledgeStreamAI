from collections import Counter

from fastapi import APIRouter

from app.services.metrics_service import (
    get_questions_count,
    get_question_history,
)

router = APIRouter()


@router.get("/metrics")
def get_metrics():

    history = get_question_history()

    document_counts = Counter()
    daily_counts = Counter()

    for item in history:

        document = item.get("document")

        if document:
            document_counts[document] += 1

        timestamp = item.get("timestamp")

        if timestamp:
            day = timestamp[:10]
            daily_counts[day] += 1

    questions_over_time = [
        {
            "date": date,
            "count": count,
        }
        for date, count in sorted(
            daily_counts.items()
        )
    ]

    return {
        "questionsAsked": get_questions_count(),
        "recentQuestions": history[-10:],
        "questionsByDocument": dict(
            document_counts
        ),
        "questionsOverTime": questions_over_time,
    }