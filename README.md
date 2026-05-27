# Practica Docker Compose — API + PostgreSQL

## Levantar el stack

```bash
docker compose up --build
```

## Verificar contenedores

```bash
docker compose ps
```

## Ver logs

```bash
docker compose logs
```

## Endpoints disponibles

| Método | URL                          | Descripción              |
|--------|------------------------------|--------------------------|
| GET    | http://localhost:3000/       | Info de la API           |
| GET    | http://localhost:3000/health | Estado y conexión con BD |
| GET    | http://localhost:3000/productos     | Listar productos  |
| GET    | http://localhost:3000/productos/:id | Obtener producto  |
| POST   | http://localhost:3000/productos     | Crear producto    |
| PUT    | http://localhost:3000/productos/:id | Actualizar        |
| DELETE | http://localhost:3000/productos/:id | Eliminar          |

## Detener el stack

```bash
docker compose down
```

## Detener y borrar volúmenes

```bash
docker compose down -v
```
