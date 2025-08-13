# 🚀 **API Builder Platform - Complete Documentation**

A comprehensive, enterprise-grade API management platform built with microservices architecture, featuring visual API building, multi-tenancy, advanced security, and real-time monitoring.

## 📋 **Table of Contents**

- [System Architecture](#-system-architecture-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Installation & Setup](#-installation--setup)
- [API Documentation](#-api-documentation)
- [Frontend Features](#-frontend-features)
- [Security Features](#-security-features)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

## 🏗️ **System Architecture Overview**

The platform is built as a **microservices architecture** with three main backend services and a React frontend:

### **Backend Services**
- **API Service** (Port 4002) - Core API management and runtime execution
- **Auth Service** (Port 8080) - User authentication and authorization
- **Analytics Service** (Port 4003) - Request logging and metrics

### **Frontend**
- **React Web Application** - Modern UI with Tailwind CSS and ReactFlow

### **Infrastructure**
- **MongoDB 6** - Primary database with multi-tenant support
- **RabbitMQ 3** - Message queue for async processing
- **Redis** - Caching and rate limiting
- **Docker** - Containerized deployment

## ✨ **Features**

### 🔐 **Authentication & Authorization System**

#### **User Management**
- **User Model**: Email, password hash, name, roles, tenant association
- **Authentication Flow**: JWT-based with bcrypt password hashing
- **Role-Based Access Control**: admin, developer, readonly roles
- **Multi-tenant Support**: Users can belong to multiple tenants with different roles

#### **Security Features**
- JWT tokens with configurable expiration
- Password hashing using bcryptjs
- Role-based middleware protection
- Tenant isolation with context middleware
- API key authentication for external access

#### **Advanced JWT Token Management**
- **Token Structure**: `{ userId, roles, iat, exp }`
- **Automatic Refresh**: Frontend handles token expiration
- **Secure Storage**: Tokens stored in localStorage with automatic cleanup
- **Role Propagation**: User roles automatically included in all requests

### 🏢 **Multi-Tenant Architecture**

#### **Tenant Management**
- **Tenant Model**: Name, slug, creation timestamp
- **Project Isolation**: Projects within tenants for better organization
- **Role Assignment**: Users assigned specific roles per tenant
- **Data Segregation**: All data operations scoped to tenant context

#### **Tenant Context Middleware**
```javascript
// Automatically extracts tenant/project from headers
x-tenant-id: <tenant_id>
x-project-id: <project_id> (optional)
```

#### **Advanced Tenant Isolation Mechanisms**
- **Header-Based Context**: `x-tenant-id` and `x-project-id` headers
- **Database-Level Isolation**: All queries scoped to tenant context
- **Project Sub-Organization**: Projects within tenants for granular control
- **Role-Based Access Control**: Fine-grained permissions per tenant

#### **Role Assignment System**
```javascript
// Role hierarchy: admin > developer > readonly
const roleAssignmentSchema = {
  userId: ObjectId,      // Reference to User
  tenantId: ObjectId,    // Reference to Tenant
  role: ['admin', 'developer', 'readonly'],
  createdAt: Date
};
```

### 🗄️ **Database Connection Management**

#### **Connection Features**
- **Encrypted Storage**: Connection strings encrypted using crypto service
- **Connection Testing**: Real-time validation of MongoDB connections
- **Collection Management**: Browse, create, and manage collections
- **Schema Validation**: JSON Schema support for collections
- **Document Operations**: Insert, update, delete documents
- **Index Management**: Create and manage database indexes

#### **Advanced Database Operations**
```javascript
// Collection creation with schema validation
const options = {};
if (schema && typeof schema === 'object') {
  options.validator = { $jsonSchema: schema };
}
await client.db().createCollection(name, options);

// Index creation with custom options
const nameCreated = await client.db().collection(name).createIndex(keys, options || {});
```

#### **Connection Pooling & Optimization**
- **MongoDB Client Pooling**: Configurable maxPoolSize (default: 10)
- **Connection Reuse**: Efficient connection management
- **Automatic Cleanup**: Proper connection disposal
- **Error Recovery**: Graceful handling of connection failures

#### **Collection Schema Management**
- **JSON Schema Validation**: MongoDB native schema validation
- **Dynamic Schema Updates**: Runtime schema modification
- **Field Type Detection**: Automatic type inference from sample documents
- **Nested Field Support**: Deep object and array field handling

### 🚀 **API Builder & Runtime Engine**

#### **API Definition Types**
1. **CRUD APIs**: Standard Create, Read, Update, Delete operations
2. **Aggregation APIs**: MongoDB aggregation pipeline execution
3. **Lookup APIs**: Join operations across collections
4. **Custom APIs**: User-defined pipeline execution

#### **API Builder Features**
- **Visual Flow Builder**: Drag-and-drop interface using ReactFlow
- **Node Types**: Source, Collection, Filter, Projection, Sort, Lookup, Aggregate, Group, Limit, Output
- **Pipeline Configuration**: Visual aggregation pipeline builder
- **Real-time Preview**: Test APIs before publishing
- **Schema Discovery**: Automatic field detection from collections

#### **Advanced Node Type System**
```javascript
// Comprehensive node type definitions
export const nodeTypes = {
  SOURCE: 'source',        // Starting point
  COLLECTION: 'collection', // Database collection selection
  FILTER: 'filter',        // Document filtering
  PROJECTION: 'projection', // Field selection
  SORT: 'sort',           // Document ordering
  LOOKUP: 'lookup',       // Collection joins
  AGGREGATE: 'aggregate', // Aggregation operations
  GROUP: 'group',         // Document grouping
  LIMIT: 'limit',         // Result limiting
  OUTPUT: 'output'        // Final output formatting
};
```

#### **Runtime Execution Engine**
- **Dynamic Query Execution**: Real-time MongoDB query execution
- **Input Validation**: JSON Schema validation for requests
- **Performance Monitoring**: Request duration tracking
- **Error Handling**: Comprehensive error reporting
- **Connection Pooling**: Optimized database connections

#### **Advanced API Runtime Engine**

##### **Dynamic Query Execution**
- **Real-time Pipeline Building**: MongoDB aggregation pipeline construction
- **Input Validation**: JSON Schema validation with detailed error messages
- **Performance Monitoring**: Request duration tracking and logging
- **Error Handling**: Comprehensive error reporting with context

##### **API Type Support**
1. **CRUD APIs**:
   - **GET**: Filtered queries with configurable limits
   - **POST**: Document insertion with validation
   - **PUT/PATCH**: Bulk update operations
   - **DELETE**: Filtered deletion with safety checks

2. **Aggregation APIs**:
   - **Pipeline Execution**: Full MongoDB aggregation support
   - **Disk Usage**: `allowDiskUse: true` for large datasets
   - **Memory Optimization**: Efficient cursor-based processing

3. **Lookup APIs**:
   - **Join Operations**: Cross-collection data relationships
   - **Nested Queries**: Complex multi-level lookups
   - **Performance Optimization**: Index-aware join strategies

4. **Custom APIs**:
   - **User-Defined Pipelines**: Custom aggregation logic
   - **Dynamic Execution**: Runtime pipeline modification
   - **Error Handling**: Graceful failure with detailed logging

##### **Input Validation System**
```javascript
// AJV-based validation with type coercion
const ajv = new Ajv({ coerceTypes: true, useDefaults: true });
const validate = ajv.compile(api.inputSchema);
const data = { query: req.query, body: req.body, params: req.params };
const valid = validate(data);

if (!valid) {
  const msg = validate.errors?.map(e => `${e.instancePath} ${e.message}`).join(', ');
  throw new Error(`Invalid input: ${msg}`);
}
```

### 🔑 **API Key Management**

#### **Key Features**
- **Scoped Access**: API keys can be limited to specific endpoints
- **Rate Limiting**: Configurable per-minute and per-day limits
- **Usage Tracking**: Monitor API key usage patterns
- **Security**: Hashed storage of API keys

#### **Advanced API Key Security System**
- **Cryptographic Hashing**: SHA-256 hashing of API keys
- **Secure Generation**: 24-byte random base64url keys
- **Rate Limiting**: Redis-based per-minute and per-day quotas
- **Usage Tracking**: Persistent storage in MongoDB for analytics
- **Key Rotation**: Support for multiple active keys per tenant

#### **Advanced Rate Limiting Implementation**
```javascript
// Redis-based rate limiting with fallback persistence
const minuteKey = `rl:${apiKeyId}:m:${Math.floor(now / 60000)}`;
const dayKey = `rl:${apiKeyId}:d:${new Date().toISOString().slice(0,10)}`;

// Fast-path Redis checks
if (m > match.limitPerMin) return res.status(429).json({ error: 'Rate limit exceeded (per minute)' });
if (d > match.limitPerDay) return res.status(429).json({ error: 'Quota exceeded (per day)' });
```

#### **Rate Limiting**
- Default: 120 requests per minute
- Default: 10,000 requests per day
- Configurable per API key

### 📊 **Analytics & Monitoring**

#### **Request Logging**
- **Comprehensive Tracking**: API ID, slug, status, duration, IP, tenant, project
- **Performance Metrics**: P95 latency calculations
- **Status Distribution**: Response code analytics
- **Real-time Monitoring**: Hourly and daily request counts

#### **Advanced Request Logging System**
```javascript
// Comprehensive request tracking
const log = {
  apiId: String(api._id),
  apiSlug,
  status: 200,
  durationMs,
  ip: req.ip,
  tenantId: String(api.tenantId),
  projectId: String(api.projectId),
  apiKeyId: String(req.apiKey?.id),
  at: new Date().toISOString()
};
```

#### **Metrics Dashboard**
- Total request volume
- Last hour activity
- P95 response times
- Status code distribution
- Request trends over time

#### **Advanced Analytics & Monitoring**

##### **Performance Metrics**
- **P95 Latency**: 95th percentile response time calculations
- **Request Volume**: Per-hour and per-day request counts
- **Status Distribution**: HTTP status code analytics
- **Error Tracking**: Comprehensive error rate monitoring

##### **Real-time Analytics**
- **Live Dashboard**: Real-time metrics updates
- **Trend Analysis**: Historical performance tracking
- **Alert System**: Performance threshold monitoring
- **Custom Aggregations**: Flexible metric calculations

### 🔗 **Webhook System**

#### **Webhook Features**
- **Event-Driven**: Triggered on request completion/failure
- **Retry Logic**: Configurable retry attempts (default: 3)
- **Custom Headers**: Support for authentication and custom headers
- **Active/Inactive States**: Enable/disable webhooks
- **URL Validation**: Ensure webhook endpoints are accessible

#### **Advanced Webhook System**

##### **Event-Driven Architecture**
- **Queue-Based Processing**: RabbitMQ for reliable message delivery
- **Retry Logic**: Configurable retry attempts with exponential backoff
- **Dead Letter Queues**: Failed webhook handling
- **Event Filtering**: Selective webhook triggering

##### **Webhook Management**
```javascript
// Webhook configuration and management
const webhookSchema = {
  tenantId: ObjectId,
  projectId: ObjectId,
  name: String,
  url: String,
  headers: Object,
  events: ['request_completed', 'request_failed'],
  active: Boolean,
  retryCount: Number
};
```

## 🎨 **Frontend Features**

### **Dashboard**
- **Multi-tenant Selection**: Tenant and project switcher
- **Real-time Metrics**: Live API performance data
- **Quick Actions**: Create APIs, manage connections
- **Visual Analytics**: Charts and graphs for insights

### **API Builder Interface**
- **Visual Flow Editor**: Drag-and-drop pipeline builder
- **Collection Explorer**: Browse database collections and schemas
- **API Tester**: Test APIs with custom parameters
- **Real-time Validation**: JSON schema validation
- **Version Management**: API versioning and publishing

#### **Advanced Frontend Features**

##### **Visual API Builder Engine**
- **ReactFlow Integration**: Professional-grade flow diagramming
- **Node Type System**: 10 specialized node types with unique colors
- **Drag & Drop Interface**: Intuitive visual API construction
- **Real-time Validation**: Live feedback during API building

##### **Advanced Node Configuration**
- **Dynamic Schema Discovery**: Automatic field type detection
- **JSON Schema Support**: Rich validation and documentation
- **Real-time Updates**: Live node configuration updates
- **Context-Aware UI**: Node-specific configuration panels

##### **Collection Explorer Features**
- **Real-time Browsing**: Live collection and document exploration
- **Schema Visualization**: Field type and example value display
- **Search & Filter**: Collection name search functionality
- **Sample Data**: Automatic document sampling for schema discovery

##### **API Testing & Validation**
- **Real-time Testing**: Test APIs before publishing
- **Parameter Validation**: JSON schema validation for inputs
- **Response Preview**: Live API response visualization
- **Error Simulation**: Comprehensive error handling testing

### **Connection Management**
- **Database Browser**: Explore collections and documents
- **Schema Discovery**: Automatic field type detection
- **Connection Testing**: Validate database connectivity
- **Security**: Encrypted connection storage

### **User Experience**
- **Responsive Design**: Mobile-friendly interface
- **Dark/Light Themes**: Modern UI with Tailwind CSS
- **Real-time Updates**: Live data synchronization
- **Error Handling**: User-friendly error messages

## 🔒 **Security Features**

### **Data Protection**
- **Field-Level Encryption**: Sensitive data encryption at rest
- **Audit Logging**: Complete audit trail for all operations
- **Access Control**: Fine-grained permission management
- **Data Isolation**: Complete tenant data separation

### **API Security**
- **Input Sanitization**: Comprehensive input validation and sanitization
- **SQL Injection Prevention**: Parameterized queries and validation
- **Rate Limiting**: Advanced DDoS protection
- **API Key Rotation**: Secure key management and rotation

### **Advanced Security Features**

#### **Data Encryption & Security**
- **AES-256-GCM**: Military-grade encryption for connection strings
- **Random IV Generation**: Unique initialization vector per encryption
- **Authentication Tags**: Tamper detection and integrity verification
- **Key Management**: Environment-based crypto key configuration

## 🔧 **Technical Implementation Details**

### **Backend Technologies**
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **RabbitMQ** for message queuing
- **Redis** for caching (API service)
- **JWT** for authentication
- **Swagger** for API documentation

### **Frontend Technologies**
- **React 19** with hooks and context
- **ReactFlow** for visual API building
- **Tailwind CSS** for styling
- **Axios** for HTTP requests
- **Recharts** for data visualization
- **Radix UI** components

### **Advanced Technical Implementation**

#### **Message Queue Architecture**
```javascript
// RabbitMQ integration for async processing
await channel.assertQueue('request_logs', { durable: true });
await channel.assertQueue('webhook_events', { durable: true });

// Persistent message delivery
channel.sendToQueue('request_logs', Buffer.from(JSON.stringify(log)), { persistent: true });
```

#### **Redis Integration**
- **Rate Limiting**: Fast-path rate limit checking
- **Caching**: API response caching for performance
- **Session Management**: User session state management
- **Real-time Counters**: Live usage statistics

#### **Error Handling & Resilience**
- **Graceful Degradation**: Service continues operating during partial failures
- **Circuit Breaker Pattern**: Automatic failure detection and recovery
- **Retry Mechanisms**: Intelligent retry with exponential backoff
- **Comprehensive Logging**: Detailed error context and stack traces

#### **Performance Optimization**
- **Connection Pooling**: Efficient database connection management
- **Query Optimization**: MongoDB query performance tuning
- **Memory Management**: Efficient memory usage and garbage collection
- **Async Processing**: Non-blocking operations for better responsiveness

### **Data Flow Architecture**
```
Frontend → API Service → MongoDB
                ↓
         Analytics Service → Request Logs
                ↓
         RabbitMQ → Async Processing
```

## 📋 **API Endpoints Summary**

### **Authentication Service**
- `POST /auth/signup` - User registration
- `POST /auth/login` - User authentication
- `GET /auth/me` - Get current user

### **API Service**
- `GET/POST /apis` - API management
- `GET/POST /connections` - Database connections
- `GET/POST /apikeys` - API key management
- `GET/POST /webhooks` - Webhook management
- `GET /r/:apiSlug` - Runtime API execution

### **Analytics Service**
- `GET /metrics` - Performance metrics
- `GET /metrics/logs` - Request logs

## 🚀 **Deployment & Infrastructure**

### **Docker Support**
- **MongoDB 6**: Primary database
- **RabbitMQ 3**: Message queue with management UI
- **Multi-service**: Each service containerized independently

### **Environment Configuration**
- Environment variable support
- Configurable ports and secrets
- Health check endpoints
- Graceful error handling

### **Advanced Deployment & DevOps Features**

#### **Container Orchestration**
- **Docker Compose**: Multi-service development environment
- **Health Checks**: Service health monitoring endpoints
- **Environment Configuration**: Flexible environment variable management
- **Service Discovery**: Automatic service registration and discovery

#### **Monitoring & Observability**
- **Request Tracing**: End-to-end request flow tracking
- **Performance Metrics**: Detailed performance monitoring
- **Error Tracking**: Comprehensive error logging and alerting
- **Resource Utilization**: CPU, memory, and database usage monitoring

## 🎯 **Super Admin Features**

### **Platform Management**
- **Tenant Overview**: Complete platform tenant management
- **User Analytics**: Platform-wide user statistics
- **API Performance**: Cross-tenant API monitoring
- **System Health**: Platform infrastructure monitoring

### **Advanced Analytics Dashboard**
- **Growth Metrics**: Month-over-month platform growth
- **Tenant Distribution**: Subscription plan analytics
- **Usage Patterns**: Cross-tenant usage analysis
- **Performance Trends**: Platform-wide performance metrics

## 🚀 **Getting Started**

### **Prerequisites**
- Node.js 18+
- MongoDB 6+
- RabbitMQ 3+
- Redis 6+
- Docker & Docker Compose

### **Quick Start**
```bash
# Clone the repository
git clone <repository-url>
cd api-builder-platform

# Start services with Docker Compose
docker-compose up -d

# Install dependencies for each service
cd api/auth-service && npm install
cd ../api-service && npm install
cd ../analytics-service && npm install
cd ../../web && npm install

# Start development servers
# Terminal 1: Auth Service
cd api/auth-service && npm run dev

# Terminal 2: API Service
cd api/api-service && npm run dev

# Terminal 3: Analytics Service
cd api/analytics-service && npm run dev

# Terminal 4: Frontend
cd web && npm start
```

### **Environment Variables**
Create `.env` files in each service directory:

```bash
# Auth Service
JWT_SECRET=your-jwt-secret
MONGODB_URI=mongodb://localhost:27017/api-builder
RABBITMQ_URL=amqp://localhost:5672

# API Service
JWT_SECRET=your-jwt-secret
MONGODB_URI=mongodb://localhost:27017/api-builder
RABBITMQ_URL=amqp://localhost:5672
REDIS_URL=redis://localhost:6379
CRYPTO_KEY=your-32-byte-crypto-key

# Analytics Service
MONGODB_URI=mongodb://localhost:27017/api-builder
RABBITMQ_URL=amqp://localhost:5672
```

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 **Support**

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

## 🎉 **Conclusion**

This platform represents an **enterprise-grade API management solution** with advanced features for multi-tenancy, security, performance, and developer experience. The combination of visual API building, comprehensive monitoring, and robust security makes it suitable for production use in enterprise environments.

**Key Highlights:**
- 🏗️ **Microservices Architecture** with clear separation of concerns
- 🔐 **Enterprise Security** with JWT, encryption, and role-based access
- 🎨 **Visual API Builder** with drag-and-drop interface
- 📊 **Real-time Analytics** and comprehensive monitoring
- 🏢 **Multi-tenant Support** with project-level isolation
- 🚀 **High Performance** with connection pooling and caching
- 🔧 **Developer Experience** with intuitive UI and comprehensive tooling

The platform is designed to scale from small development teams to large enterprise organizations, providing the tools and infrastructure needed to build, manage, and monitor APIs effectively.

