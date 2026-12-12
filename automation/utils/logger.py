import logging
import os
from datetime import datetime
from automation.config.settings import Settings


def get_logger(name: str = "pathoai_e2e") -> logging.Logger:
    os.makedirs(Settings.LOGS_DIR, exist_ok=True)
    os.makedirs(os.path.join(Settings.AUTOMATION_DIR, "logs"), exist_ok=True)

    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(logging.INFO)
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    log_filename = f"e2e_{datetime.utcnow().strftime('%Y%m%d')}.log"
    for log_dir in (Settings.LOGS_DIR, os.path.join(Settings.AUTOMATION_DIR, "logs")):
        fh = logging.FileHandler(os.path.join(log_dir, log_filename), encoding="utf-8")
        fh.setFormatter(formatter)
        logger.addHandler(fh)

    sh = logging.StreamHandler()
    sh.setFormatter(formatter)
    logger.addHandler(sh)
    return logger
