import time
import functools
from typing import Callable, Tuple, Type


def retry_on_exception(
    retries: int = 2,
    delay: float = 0.5,
    exceptions: Tuple[Type[BaseException], ...] = (Exception,),
):
    def decorator(func: Callable):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            last_exc = None
            for attempt in range(retries + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as exc:
                    last_exc = exc
                    if attempt < retries:
                        time.sleep(delay)
            raise last_exc

        return wrapper

    return decorator
