from celery import Celery
import platform

def make_celery(app=None):
    # Determine the operating system and adjust the Redis URL accordingly
    if platform.system() == "Windows":
        redis_url = "redis://localhost:6379/0"  # Windows often requires localhost
    else:
        redis_url = "redis://redis:6379/0"  # Linux can use Docker service name
    

    celery = Celery(
        app.import_name if app else "default",
        broker=app.config["CELERY_BROKER_URL"] if app else redis_url,
        backend=app.config["result_backend"] if app else redis_url,
        #worker_pool="gevent",
        worker_concurrency=10,
        include=["app.main.tasks"]  # Ensure tasks are included
    )

    if app:
        celery.conf.update(app.config)
    
    # ✅ Fix: Ensure proper retry behavior for broker connection in Celery 6+
    celery.conf.broker_connection_retry_on_startup = True  

    return celery

# ✅ Create Celery instance at module level
celery = make_celery()  # Ensures celery exists even if create_app() isn't called yet