import os
from typing import List

class Settings:
    def __init__(self):
        self.db_path = os.getenv('DISTROVIZ_DB_PATH', 'distroviz.db')
        if not self.db_path:
            raise RuntimeError('DISTROVIZ_DB_PATH environment variable is required')
        cors_origins = os.getenv('DISTROVIZ_CORS_ORIGINS', '')
        if cors_origins:
            self.cors_origins = [origin.strip() for origin in cors_origins.split(',') if origin.strip()]
        else:
            self.cors_origins = ['http://localhost:3000']
        # Validate CORS origins
        if not isinstance(self.cors_origins, list) or not all(isinstance(o, str) for o in self.cors_origins):
            raise RuntimeError('DISTROVIZ_CORS_ORIGINS must be a comma-separated list of URLs')

settings = Settings()
