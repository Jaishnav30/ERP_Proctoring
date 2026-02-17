#!/bin/bash

# Script to create dummy student records for testing
BASE_URL="http://localhost:8080/api"

echo "======================================"
echo "Creating Dummy Student Records"
echo "======================================"

# Step 1: Login as admin to get token
echo -e "\n1. Logging in as admin..."
ADMIN_TOKEN=$(curl -s -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }' | grep -o '"token":"[^"]*' | sed 's/"token":"//')

if [ -z "$ADMIN_TOKEN" ]; then
  echo "Failed to get admin token. Please ensure admin account exists."
  exit 1
fi

echo "Admin token obtained successfully"

# Step 2: Create departments if they don't exist
echo -e "\n2. Checking/Creating departments..."

# Try to get departments
DEPT_RESPONSE=$(curl -s -X GET "${BASE_URL}/departments" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

DEPT_ID=$(echo $DEPT_RESPONSE | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ -z "$DEPT_ID" ]; then
  echo "   No departments found. Creating Computer Science department..."
  
  # Create Computer Science department
  DEPT_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/departments" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Computer Science",
      "code": "CS",
      "description": "Department of Computer Science and Engineering",
      "hodName": "Dr. System Admin",
      "email": "cs.dept@example.com",
      "phone": "9999999998",
      "establishedYear": 2020,
      "status": "ACTIVE"
    }')
  
  DEPT_ID=$(echo $DEPT_CREATE_RESPONSE | grep -o '"id":[0-9]*' | sed 's/"id"://')
  
  if [ -z "$DEPT_ID" ]; then
    echo "Failed to create department. Response: $DEPT_CREATE_RESPONSE"
    exit 1
  fi
  
  echo "   ✓ Department created with ID: $DEPT_ID"
else
  echo "   ✓ Using existing Department ID: $DEPT_ID"
fi

# Step 3: Create student users and profiles
echo -e "\n3. Creating student users and profiles..."

# Student 1: John Doe
echo -e "\n   Creating Student 1: John Doe..."
curl -s -X POST "${BASE_URL}/students" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"john.doe\",
    \"email\": \"john.doe@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"phone\": \"9876543210\",
    \"rollNumber\": \"CS2024001\",
    \"admissionNumber\": \"ADM2024001\",
    \"departmentId\": ${DEPT_ID},
    \"admissionDate\": \"2024-07-01\",
    \"dateOfBirth\": \"2005-05-15\",
    \"gender\": \"MALE\",
    \"bloodGroup\": \"O+\",
    \"address\": \"123 Main Street\",
    \"city\": \"Mumbai\",
    \"state\": \"Maharashtra\",
    \"pincode\": \"400001\",
    \"country\": \"India\",
    \"guardianName\": \"Robert Doe\",
    \"guardianPhone\": \"9876543211\",
    \"guardianEmail\": \"robert.doe@example.com\",
    \"currentSemester\": 1,
    \"status\": \"ACTIVE\"
  }" > /dev/null

echo "   ✓ John Doe created"

# Student 2: Jane Smith
echo -e "\n   Creating Student 2: Jane Smith..."
curl -s -X POST "${BASE_URL}/students" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"jane.smith\",
    \"email\": \"jane.smith@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"Jane\",
    \"lastName\": \"Smith\",
    \"phone\": \"9876543220\",
    \"rollNumber\": \"CS2024002\",
    \"admissionNumber\": \"ADM2024002\",
    \"departmentId\": ${DEPT_ID},
    \"admissionDate\": \"2024-07-01\",
    \"dateOfBirth\": \"2005-08-22\",
    \"gender\": \"FEMALE\",
    \"bloodGroup\": \"A+\",
    \"address\": \"456 Oak Avenue\",
    \"city\": \"Delhi\",
    \"state\": \"Delhi\",
    \"pincode\": \"110001\",
    \"country\": \"India\",
    \"guardianName\": \"James Smith\",
    \"guardianPhone\": \"9876543221\",
    \"guardianEmail\": \"james.smith@example.com\",
    \"currentSemester\": 1,
    \"status\": \"ACTIVE\"
  }" > /dev/null

echo "   ✓ Jane Smith created"

# Student 3: Raj Kumar
echo -e "\n   Creating Student 3: Raj Kumar..."
curl -s -X POST "${BASE_URL}/students" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"raj.kumar\",
    \"email\": \"raj.kumar@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"Raj\",
    \"lastName\": \"Kumar\",
    \"phone\": \"9876543230\",
    \"rollNumber\": \"CS2024003\",
    \"admissionNumber\": \"ADM2024003\",
    \"departmentId\": ${DEPT_ID},
    \"admissionDate\": \"2024-07-01\",
    \"dateOfBirth\": \"2005-03-10\",
    \"gender\": \"MALE\",
    \"bloodGroup\": \"B+\",
    \"address\": \"789 Park Road\",
    \"city\": \"Bangalore\",
    \"state\": \"Karnataka\",
    \"pincode\": \"560001\",
    \"country\": \"India\",
    \"guardianName\": \"Suresh Kumar\",
    \"guardianPhone\": \"9876543231\",
    \"guardianEmail\": \"suresh.kumar@example.com\",
    \"currentSemester\": 1,
    \"status\": \"ACTIVE\"
  }" > /dev/null

echo "   ✓ Raj Kumar created"

# Student 4: Priya Patel
echo -e "\n   Creating Student 4: Priya Patel..."
curl -s -X POST "${BASE_URL}/students" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"priya.patel\",
    \"email\": \"priya.patel@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"Priya\",
    \"lastName\": \"Patel\",
    \"phone\": \"9876543240\",
    \"rollNumber\": \"CS2024004\",
    \"admissionNumber\": \"ADM2024004\",
    \"departmentId\": ${DEPT_ID},
    \"admissionDate\": \"2024-07-01\",
    \"dateOfBirth\": \"2005-11-28\",
    \"gender\": \"FEMALE\",
    \"bloodGroup\": \"AB+\",
    \"address\": \"321 River Street\",
    \"city\": \"Pune\",
    \"state\": \"Maharashtra\",
    \"pincode\": \"411001\",
    \"country\": \"India\",
    \"guardianName\": \"Ramesh Patel\",
    \"guardianPhone\": \"9876543241\",
    \"guardianEmail\": \"ramesh.patel@example.com\",
    \"currentSemester\": 1,
    \"status\": \"ACTIVE\"
  }" > /dev/null

echo "   ✓ Priya Patel created"

# Student 5: Mohammed Ali
echo -e "\n   Creating Student 5: Mohammed Ali..."
curl -s -X POST "${BASE_URL}/students" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"mohammed.ali\",
    \"email\": \"mohammed.ali@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"Mohammed\",
    \"lastName\": \"Ali\",
    \"phone\": \"9876543250\",
    \"rollNumber\": \"CS2024005\",
    \"admissionNumber\": \"ADM2024005\",
    \"departmentId\": ${DEPT_ID},
    \"admissionDate\": \"2024-07-01\",
    \"dateOfBirth\": \"2005-07-04\",
    \"gender\": \"MALE\",
    \"bloodGroup\": \"O-\",
    \"address\": \"654 Temple Road\",
    \"city\": \"Hyderabad\",
    \"state\": \"Telangana\",
    \"pincode\": \"500001\",
    \"country\": \"India\",
    \"guardianName\": \"Abdul Ali\",
    \"guardianPhone\": \"9876543251\",
    \"guardianEmail\": \"abdul.ali@example.com\",
    \"currentSemester\": 1,
    \"status\": \"ACTIVE\"
  }" > /dev/null

echo "   ✓ Mohammed Ali created"

echo -e "\n======================================"
echo "Summary: 5 dummy student records created successfully!"
echo "======================================"
echo -e "\nStudent Credentials (all have password: password123):"
echo "1. Username: john.doe       | Roll: CS2024001 | Name: John Doe"
echo "2. Username: jane.smith     | Roll: CS2024002 | Name: Jane Smith"
echo "3. Username: raj.kumar      | Roll: CS2024003 | Name: Raj Kumar"
echo "4. Username: priya.patel    | Roll: CS2024004 | Name: Priya Patel"
echo "5. Username: mohammed.ali   | Roll: CS2024005 | Name: Mohammed Ali"
echo -e "\nYou can now login with any of these credentials to test the student portal."
echo "======================================"
