#!/bin/bash

echo "Остановка серверов..."

pkill -f uvicorn

echo "Все серверы остановлены."