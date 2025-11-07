#!/bin/bash

# iConnect Database Setup Script
# This script creates the database and imports the schema

echo "=================================="
echo "iConnect Database Setup"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if MySQL is running
if ! command -v mysql &> /dev/null; then
    echo -e "${RED}ERROR: MySQL command not found${NC}"
    echo "Please install MySQL or make sure it's in your PATH"
    exit 1
fi

# Get database credentials
echo -e "${YELLOW}Enter MySQL root password (press Enter if none):${NC}"
read -s MYSQL_PASSWORD

if [ -z "$MYSQL_PASSWORD" ]; then
    MYSQL_CMD="mysql -u root"
else
    MYSQL_CMD="mysql -u root -p${MYSQL_PASSWORD}"
fi

# Test connection
echo ""
echo "Testing MySQL connection..."
if ! $MYSQL_CMD -e "SELECT 1;" &> /dev/null; then
    echo -e "${RED}ERROR: Cannot connect to MySQL${NC}"
    echo "Please check your MySQL credentials and ensure MySQL is running"
    exit 1
fi
echo -e "${GREEN}✓ MySQL connection successful${NC}"

# Create database
echo ""
echo "Creating database 'iconnect'..."
if $MYSQL_CMD -e "CREATE DATABASE IF NOT EXISTS iconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null; then
    echo -e "${GREEN}✓ Database created${NC}"
else
    echo -e "${RED}ERROR: Failed to create database${NC}"
    exit 1
fi

# Import schema
SCHEMA_FILE="database/schema.sql"
if [ ! -f "$SCHEMA_FILE" ]; then
    echo -e "${RED}ERROR: Schema file not found at $SCHEMA_FILE${NC}"
    exit 1
fi

echo ""
echo "Importing database schema..."
if $MYSQL_CMD iconnect < "$SCHEMA_FILE" 2>/dev/null; then
    echo -e "${GREEN}✓ Schema imported successfully${NC}"
else
    echo -e "${RED}ERROR: Failed to import schema${NC}"
    exit 1
fi

# Verify tables were created
echo ""
echo "Verifying tables..."
TABLE_COUNT=$($MYSQL_CMD iconnect -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'iconnect';" 2>/dev/null)
if [ "$TABLE_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓ Created $TABLE_COUNT tables${NC}"
else
    echo -e "${RED}ERROR: No tables found in database${NC}"
    exit 1
fi

# Show tables
echo ""
echo "Tables created:"
$MYSQL_CMD iconnect -N -e "SHOW TABLES;" 2>/dev/null | sed 's/^/  - /'

echo ""
echo -e "${GREEN}=================================="
echo "Database setup completed successfully!"
echo -e "==================================${NC}"
echo ""
echo "Next steps:"
echo "1. Update config/config.php with your database credentials"
echo "2. Generate JWT secret: openssl rand -base64 32"
echo "3. Test the API: See QUICKSTART.md"
echo ""

