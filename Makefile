dev:
	docker compose --env-file .env.local -f docker-compose.yml -f docker-compose.dev.yml up --build
prod:
	docker compose --env-file .env.local -f docker-compose.yml -f docker-compose.prod.yml up --build
down:
	docker compose down

.PHONY: dev prod down
