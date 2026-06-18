dev:
	docker compose --env-file .env.local -f docker-compose.yml -f docker-compose.dev.yml up --build --watch
prod:
	docker compose --env-file .env.local -f docker-compose.yml -f docker-compose.prod.yml up --build
down:
	docker compose  -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.prod.yml down 

.PHONY: dev prod down
