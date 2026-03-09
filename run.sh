#!/bin/bash

echo "Запуск сервера Notes..."
cd notes
uvicorn main:app --reload --port 8000 &

echo "Запуск сервера Jira..."
cd ../jira
uvicorn main:app --reload --port 8001