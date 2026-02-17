# ERP Backend Application

Spring Boot backend for ERP system managing students, staff, examinations, and marks.

## Technology Stack

- Java 17
- Spring Boot 3.2.1
- Spring Security with JWT
- Spring Data JPA
- PostgreSQL
- Flyway for database migrations
- MapStruct for DTO mapping
- Lombok
- SpringDoc OpenAPI (Swagger)

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- PostgreSQL 14+

## Database Setup

1. Install PostgreSQL
2. Create database:
```sql
CREATE DATABASE erpdb;
```

## Running the Application

1. Update database credentials in `src/main/resources/application.properties`
2. Run the application:
```bash
mvn spring-boot:run
```

The application will be available at `http://localhost:8080`

## API Documentation

Swagger UI: `http://localhost:8080/swagger-ui.html`
API Docs: `http://localhost:8080/api-docs`

## Project Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/erp/
│   │   │   ├── config/         # Configuration classes
│   │   │   ├── controller/     # REST controllers
│   │   │   ├── dto/            # Data Transfer Objects
│   │   │   ├── exception/      # Custom exceptions
│   │   │   ├── model/          # JPA entities
│   │   │   ├── repository/     # JPA repositories
│   │   │   ├── security/       # Security configuration
│   │   │   ├── service/        # Business logic
│   │   │   └── util/           # Utility classes
│   │   └── resources/
│   │       ├── db/migration/   # Flyway migration scripts
│   │       └── application.properties
│   └── test/                   # Test files
└── pom.xml
```
