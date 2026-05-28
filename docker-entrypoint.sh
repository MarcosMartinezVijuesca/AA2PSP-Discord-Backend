#!/bin/sh

echo "Esperando a la base de datos..."
while ! nc -z postgres 5432; do
  sleep 1
done

echo "Base de datos lista, esperando inicialización..."
sleep 2

npx prisma migrate deploy

node dist/main