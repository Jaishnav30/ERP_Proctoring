# ERP Application - Local Setup Guide

This guide details how to run the ERP application locally with a PostgreSQL database.

## Prerequisites

- Java 21+ (Java 17 minimum)
- Maven 3.6+
- Node.js 18+ & npm
- PostgreSQL 14+

## Database Setup

1.  **Install PostgreSQL** if not already installed.
2.  **Create a Database** named `erp_db`.
    - You can use pgAdmin or command line:
      ```bash
      psql -U postgres -c "CREATE DATABASE erp_db;"
      ```
3.  **Verify Credentials**:
    - The application is configured for:
        - Host: `localhost`
        - Port: `5432`
        - Database: `erp_db`
        - Username: `postgres`
        - Password: `root123`
    - If your credentials differ, update `backend/src/main/resources/application.properties`.

## Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Build the application:
    ```bash
    mvn clean install
    ```
3.  Run the application:
    ```bash
    mvn spring-boot:run
    ```
    - The backend will start on **http://localhost:8080**.
    - Swagger UI: **http://localhost:8080/swagger-ui.html**

## Frontend Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    - The frontend will start on **http://localhost:3000** (or similar).
    - It proxies API requests to `http://localhost:8080`.

## Loading Test Data

To populate the database with dummy students and staff:

1.  Ensure the backend is running.
2.  Run the test data loader script (Git Bash or WSL recommended on Windows):
    ```bash
    ./load-test-data.sh
    ```
    - Or run the SQL scripts manually using `psql`.

## Credentials

- **Admin**: `admin` / `admin123`
- **Students**: 
    - `john.doe` / `password123`
    - `jane.smith` / `password123`
    - (See `DUMMY_STUDENTS_README.md` for more)
