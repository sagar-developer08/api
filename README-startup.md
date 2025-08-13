# API Builder Platform - Service Startup Guide

This guide explains how to use the `start-services.sh` script to manage all your microservices and frontend.

## Quick Start

### Start All Services
```bash
./start-services.sh
```
This will start all services in the background:
- **Auth Service** on port 3001
- **API Service** on port 3002  
- **Analytics Service** on port 3003
- **Frontend** on port 5173

### Start Individual Services
```bash
./start-services.sh auth        # Start only auth-service
./start-services.sh api         # Start only api-service
./start-services.sh analytics   # Start only analytics-service
./start-services.sh frontend    # Start only frontend
```

## Management Commands

### Check Service Status
```bash
./start-services.sh status
```
Shows which services are running and on which ports.

### Stop All Services
```bash
./start-services.sh stop
```
Stops all running services and cleans up PID files.

### View Service Logs
```bash
./start-services.sh logs auth        # View auth-service logs
./start-services.sh logs api         # View api-service logs
./start-services.sh logs analytics   # View analytics-service logs
./start-services.sh logs frontend    # View frontend logs
```

### Get Help
```bash
./start-services.sh help
```
Shows all available commands and usage examples.

## Features

- **Automatic Dependency Installation**: If `node_modules` doesn't exist, dependencies are automatically installed
- **Port Conflict Detection**: Prevents starting services that are already running
- **Background Execution**: All services run in the background, freeing up your terminal
- **Log Management**: All service output is captured in the `logs/` directory
- **Process Management**: PID files are created for easy service management
- **Colored Output**: Easy-to-read colored status messages

## Service Ports

| Service | Port | Description |
|---------|------|-------------|
| Auth Service | 3001 | User authentication and authorization |
| API Service | 3002 | Core API management and runtime |
| Analytics Service | 3003 | Metrics and analytics collection |
| Frontend | 5173 | React application (Vite dev server) |

## Log Files

All service logs are stored in the `logs/` directory:
- `auth-service.log` - Auth service output
- `api-service.log` - API service output  
- `analytics-service.log` - Analytics service output
- `frontend.log` - Frontend build output

## Troubleshooting

### Service Won't Start
1. Check if the port is already in use: `./start-services.sh status`
2. View service logs: `./start-services.sh logs <service-name>`
3. Ensure all dependencies are installed: `npm install` in the service directory

### Permission Denied
Make the script executable:
```bash
chmod +x start-services.sh
```

### Port Already in Use
If a port is already in use, either:
1. Stop the conflicting service
2. Change the port in the service's configuration
3. Use `./start-services.sh stop` to stop all services first

## Development Workflow

1. **Start Development**: `./start-services.sh` (starts everything)
2. **Check Status**: `./start-services.sh status` (verify all services are running)
3. **View Logs**: `./start-services.sh logs <service>` (monitor specific service)
4. **Stop Everything**: `./start-services.sh stop` (when done developing)

## Notes

- The script automatically creates a `logs/` directory if it doesn't exist
- Each service runs with `npm run dev` (nodemon for backend, vite for frontend)
- Services are started in the background, so you can continue using your terminal
- PID files are created for each service to enable proper cleanup when stopping
