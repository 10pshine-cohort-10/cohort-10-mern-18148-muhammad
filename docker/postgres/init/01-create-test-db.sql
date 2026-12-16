-- Separate database so automated tests never touch development data.
-- Runs automatically only when the postgres_data volume is first created.
CREATE DATABASE notes_app_test;