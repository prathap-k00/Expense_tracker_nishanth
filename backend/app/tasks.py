from celery import Celery
from .config import Config

celery = Celery(__name__, broker=Config.REDIS_URL, backend=Config.REDIS_URL)


@celery.task
def sync_portfolio_task(user_id: int):
    return {"status": "queued", "user_id": user_id}
