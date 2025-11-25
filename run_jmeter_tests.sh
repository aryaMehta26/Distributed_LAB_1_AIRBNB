#!/bin/bash

# JMeter Performance Test Runner
# Tests the Airbnb API with 100, 200, 300, 400, and 500 concurrent users

set -e

echo "========================================="
echo "Lab 2 JMeter Performance Test Suite"
echo "========================================="
echo ""

# Check if JMeter is installed
if ! command -v jmeter &> /dev/null; then
    echo "❌ JMeter is not installed or not in PATH"
    echo "Please install JMeter: brew install jmeter"
    exit 1
fi

# Check if services are running
echo "Checking if services are running..."
if ! curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "⚠️  Warning: Gateway service not responding at http://localhost:8000"
    echo "Please start services with: docker-compose up -d"
    exit 1
fi
echo "✅ Services are running"
echo ""

# Create results directory
RESULTS_DIR="tests/jmeter/results"
REPORTS_DIR="tests/jmeter/reports"
mkdir -p "$RESULTS_DIR"
mkdir -p "$REPORTS_DIR"

# Test plan file
TEST_PLAN="tests/lab2_test_plan.jmx"

# User counts to test
USER_COUNTS=(100 200 300 400 500)

echo "Starting performance tests..."
echo ""

for USERS in "${USER_COUNTS[@]}"; do
    echo "========================================="
    echo "Testing with $USERS concurrent users"
    echo "========================================="
    
    # Create a temporary test plan with the specified user count
    TEMP_PLAN="tests/jmeter/temp_plan_${USERS}.jmx"
    sed "s/<stringProp name=\"ThreadGroup.num_threads\">100<\/stringProp>/<stringProp name=\"ThreadGroup.num_threads\">$USERS<\/stringProp>/" "$TEST_PLAN" > "$TEMP_PLAN"
    
    # Output files
    RESULT_FILE="$RESULTS_DIR/airbnb_${USERS}.jtl"
    REPORT_DIR="$REPORTS_DIR/${USERS}_users"
    
    # Remove old results
    rm -f "$RESULT_FILE"
    rm -rf "$REPORT_DIR"
    
    # Run JMeter test
    echo "Running test..."
    jmeter -n -t "$TEMP_PLAN" -l "$RESULT_FILE" -e -o "$REPORT_DIR" 2>&1 | grep -E "summary|Creating|Tidying"
    
    # Clean up temp file
    rm -f "$TEMP_PLAN"
    
    # Check if test was successful
    if [ -f "$RESULT_FILE" ]; then
        # Count successful and failed requests
        TOTAL=$(tail -n +2 "$RESULT_FILE" | wc -l | tr -d ' ')
        SUCCESS=$(tail -n +2 "$RESULT_FILE" | grep -c ",true," || true)
        FAILED=$((TOTAL - SUCCESS))
        
        echo "✅ Test completed: $SUCCESS successful, $FAILED failed out of $TOTAL total requests"
        echo "   Results: $RESULT_FILE"
        echo "   Report: $REPORT_DIR/index.html"
    else
        echo "❌ Test failed - no results file generated"
    fi
    
    echo ""
done

echo "========================================="
echo "All tests completed!"
echo "========================================="
echo ""
echo "Results location: $RESULTS_DIR"
echo "Reports location: $REPORTS_DIR"
echo ""
echo "To view reports, open in browser:"
for USERS in "${USER_COUNTS[@]}"; do
    echo "  - $REPORTS_DIR/${USERS}_users/index.html"
done
echo ""
