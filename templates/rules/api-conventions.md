# API Conventions

## REST

- Use plural nouns for resource endpoints (`/users`, `/orders`).
- Use HTTP status codes consistently (200, 201, 400, 404, 500).
- Return camelCase JSON properties.

## Naming

- Endpoints: kebab-case (`/api/user-settings`).
- Query params: camelCase (`?pageSize=20`).
- Error codes: UPPER_SNAKE_CASE (`INVALID_INPUT`).

## Versioning

- Prefix with `/api/v1/` for breaking changes.
- Deprecate old versions with `Sunset` header.
- Maintain backward compatibility for at least one release cycle.

## Errors

- Always return structured error responses:
  ```json
  { "error": { "code": "NOT_FOUND", "message": "User not found" } }
  ```
- Never leak stack traces in production responses.
- Log errors server-side with correlation IDs.
