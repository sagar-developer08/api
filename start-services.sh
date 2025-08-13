#!/bin/bash

# API Builder Platform - Service Startup Script
# This script allows you to start all services or individual services

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Resolve script root directory (absolute path)
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if a service is already running
check_service_running() {
    local service_name=$1
    local port=$2
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# Function to start a service
start_service() {
    local service_name=$1
    local service_path=$2
    local port=$3
    local original_dir="$PWD"
    
    if check_service_running "$service_name" "$port"; then
        print_warning "$service_name is already running on port $port"
        return 0
    fi
    
    print_status "Starting $service_name..."
    
    # Navigate to service directory and start
    cd "$ROOT_DIR/$service_path" || {
        print_error "Failed to navigate to $service_path"
        return 1
    }
    
    # Check if node_modules exists, if not install dependencies
    if [ ! -d "node_modules" ]; then
        print_status "Installing dependencies for $service_name..."
        npm install
    fi
    
    # Start the service in background
    npm run dev > "$ROOT_DIR/logs/$service_name.log" 2>&1 &
    local pid=$!
    
    # Poll for service to be up (max ~30s)
    attempts=0
    until check_service_running "$service_name" "$port" || [ $attempts -ge 30 ]; do
        sleep 1
        attempts=$((attempts+1))
    done
    if check_service_running "$service_name" "$port"; then
        print_success "$service_name started successfully (PID: $pid)"
        echo $pid > "$ROOT_DIR/logs/$service_name.pid"
    else
        print_error "Failed to start $service_name"
        cd "$original_dir" > /dev/null 2>&1
        return 1
    fi

    cd "$original_dir" > /dev/null 2>&1
}

# Function to start frontend
start_frontend() {
    local original_dir="$PWD"
    if check_service_running "frontend" "5173"; then
        print_warning "Frontend is already running on port 5173"
        return 0
    fi
    
    print_status "Starting Frontend..."
    
    cd "$ROOT_DIR/frontend" || {
        print_error "Failed to navigate to frontend directory"
        return 1
    }
    
    # Check if node_modules exists, if not install dependencies
    if [ ! -d "node_modules" ]; then
        print_status "Installing frontend dependencies..."
        npm install
    fi
    
    # Start the frontend in background
    npm run dev > "$ROOT_DIR/logs/frontend.log" 2>&1 &
    local pid=$!
    
    # Poll for frontend to be up (max ~20s)
    attempts=0
    until check_service_running "frontend" "5173" || [ $attempts -ge 20 ]; do
        sleep 1
        attempts=$((attempts+1))
    done
    if check_service_running "frontend" "5173"; then
        print_success "Frontend started successfully (PID: $pid)"
        echo $pid > "$ROOT_DIR/logs/frontend.pid"
    else
        print_error "Failed to start frontend"
        cd "$original_dir" > /dev/null 2>&1
        return 1
    fi

    cd "$original_dir" > /dev/null 2>&1
}

# Function to stop all services
stop_all_services() {
    print_status "Stopping all services..."
    
    # Stop services by PID files
    for pid_file in "$ROOT_DIR"/logs/*.pid; do
        if [ -f "$pid_file" ]; then
            local pid=$(cat "$pid_file")
            local service_name=$(basename "$pid_file" .pid)
            
            if kill -0 "$pid" 2>/dev/null; then
                print_status "Stopping $service_name (PID: $pid)..."
                kill "$pid"
                rm "$pid_file"
                print_success "$service_name stopped"
            else
                print_warning "$service_name (PID: $pid) is not running"
                rm "$pid_file"
            fi
        fi
    done
    
    print_success "All services stopped"
}

# Function to show status of all services
show_status() {
    print_status "Service Status:"
    echo "=================="
    
    # Check each service
    local services=(
        "auth-service:8080"
        "api-service:4002"
        "analytics-service:4003"
        "frontend:5173"
    )
    
    for service in "${services[@]}"; do
        local service_name=$(echo "$service" | cut -d: -f1)
        local port=$(echo "$service" | cut -d: -f2)
        
        if check_service_running "$service_name" "$port"; then
            print_success "$service_name: Running on port $port"
        else
            print_error "$service_name: Not running"
        fi
    done
}

# Function to show logs
show_logs() {
    local service_name=$1
    
    if [ -z "$service_name" ]; then
        print_error "Please specify a service name"
        echo "Available services: auth-service, api-service, analytics-service, frontend"
        return 1
    fi
    
    local log_file="logs/$service_name.log"
    
    if [ -f "$log_file" ]; then
        print_status "Showing logs for $service_name:"
        echo "=================="
        tail -f "$log_file"
    else
        print_error "Log file not found for $service_name"
        return 1
    fi
}

# Main script logic
main() {
    # Create logs directory if it doesn't exist
    mkdir -p "$ROOT_DIR/logs"
    
    case "${1:-all}" in
        "auth")
            start_service "auth-service" "api/auth-service" "8080"
            ;;
        "api")
            start_service "api-service" "api/api-service" "4002"
            ;;
        "analytics")
            start_service "analytics-service" "api/analytics-service" "4003"
            ;;
        "frontend")
            start_frontend
            ;;
        "all")
            print_status "Starting all services..."
            ok=true
            start_service "auth-service" "api/auth-service" "8080" || ok=false
            start_service "api-service" "api/api-service" "4002" || ok=false
            start_service "analytics-service" "api/analytics-service" "4003" || ok=false
            start_frontend || ok=false
            if [ "$ok" = true ]; then
                print_success "All services started! Check logs/ directory for output."
            else
                print_warning "Some services failed to start. See logs/ for details."
                show_status
            fi
            ;;
        "stop")
            stop_all_services
            ;;
        "status")
            show_status
            ;;
        "logs")
            show_logs "$2"
            ;;
        "help"|"-h"|"--help")
            echo "Usage: $0 [OPTION]"
            echo ""
            echo "Options:"
            echo "  all        Start all services (default)"
            echo "  auth       Start auth-service only"
            echo "  api        Start api-service only"
            echo "  analytics  Start analytics-service only"
            echo "  frontend   Start frontend only"
            echo "  stop       Stop all running services"
            echo "  status     Show status of all services"
            echo "  logs <service> Show logs for specific service"
            echo "  help       Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0              # Start all services"
            echo "  $0 auth         # Start only auth-service"
            echo "  $0 logs api     # Show logs for api-service"
            echo "  $0 status       # Show status of all services"
            ;;
        *)
            print_error "Unknown option: $1"
            echo "Use '$0 help' for usage information"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
