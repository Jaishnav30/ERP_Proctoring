#!/bin/bash

# Script to load test data into ERP database
# This script should be run manually when test data is needed

set -e

echo "========================================="
echo "ERP Application - Test Data Loader"
echo "========================================="
echo ""

# Database configuration
DB_HOST=${DB_HOST:-localhost}
DB_USER=${DB_USER:-postgres}
DB_NAME=${DB_NAME:-erp_db}
DB_PASSWORD=${DB_PASSWORD:-root123}

# Check if PostgreSQL client is installed
if ! command -v psql &> /dev/null; then
    echo "Error: PostgreSQL client (psql) is not installed."
    echo "Please install it first: sudo apt-get install postgresql-client"
    exit 1
fi

# Confirm before proceeding
echo "This will load test data into database: $DB_NAME@$DB_HOST"
read -p "Are you sure you want to continue? (yes/no): " -r
echo

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Operation cancelled."
    exit 0
fi

echo "Loading test data..."
echo ""

# Execute the SQL scripts
echo "Loading basic test data..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f test-data-corrected.sql

echo ""
echo "Loading comprehensive test data for all tables..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f complete-test-data-corrected.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================="
    echo "Test data loaded successfully!"
    echo "========================================="
    echo ""
    echo "You can now:"
    echo "1. Login at: http://localhost:3000/login"
    echo "2. View examinations at: http://localhost:3000/examinations"
    echo ""
else
    echo ""
    echo "Error loading test data. Please check the error messages above."
    exit 1
fi
