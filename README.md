# DirectLine WebSocket API

A robust NestJS-based WebSocket API that implements the Microsoft Bot Framework DirectLine protocol for real-time chatbot communication. This API provides WebSocket support, Server-Sent Events (SSE), and RESTful endpoints for seamless bot integration.

## Features

- 🔌 **WebSocket Support**: Real-time bidirectional communication
- 📡 **Server-Sent Events (SSE)**: For streaming responses
- 🔐 **JWT Authentication**: Secure token-based authentication
- 🗄️ **MongoDB Integration**: Persistent conversation storage
- ⚡ **Redis Caching**: High-performance message queuing
- 📊 **Connection Management**: Automatic cleanup and timeout handling
- 🛡️ **CORS Support**: Cross-origin resource sharing
- 📚 **Swagger Documentation**: Interactive API documentation
- 🔍 **OpenTelemetry Tracing**: Distributed tracing support
- 📝 **Winston Logging**: Comprehensive logging system

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Database**: MongoDB with Mongoose
- **Cache**: Redis with ioredis
- **Authentication**: JWT
- **WebSocket**: ws library
- **Documentation**: Swagger/OpenAPI
- **Monitoring**: OpenTelemetry, Winston
- **Process Management**: PM2

## Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- MongoDB
- Redis

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd directline-websocket-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```env
# Application Configuration
APP_NAME=directline-websocket-api
PORT=3000
ENV=local

# Database Configuration
MONGODB_CONNECTION_STRING=mongodb://localhost:27017
MONGODB_DATABASE_NAME=directline_db

# Redis Configuration
FAI_REDIS_HOST=localhost
FAI_REDIS_PORT=6379
FAI_REDIS_PASSWORD=
FAI_REDIS_DB=0

# JWT Configuration
JWT_SECRET_KEY=your-secret-key-here
JWT_EXPIRES_IN=3600
JWT_ISSUER=directline-api
JWT_AUDIENCE=web-client
```

## Usage

### Development

```bash
# Start in development mode
npm run start:dev

# Start with debugging
npm run start:debug
```

### Production

```bash
# Build the application
npm run build

# Start in production mode
npm run start:prod

# Or use PM2
pm2 start pm2-config.yml
```

### API Documentation

Once the application is running, visit:
- Swagger UI: `http://localhost:3000/docs`
- Health Check: `http://localhost:3000/health`

## API Endpoints

### Authentication
- `POST /auth/generate-token` - Generate JWT token

### DirectLine
- `POST /directline/generate-token` - Generate DirectLine token
- `GET /directline/conversations/{conversationId}` - Get conversation details

### Conversations
- `POST /conversations` - Create new conversation
- `GET /conversations/{conversationId}` - Get conversation
- `POST /conversations/{conversationId}/activities` - Send activity
- `GET /conversations/{conversationId}/activities` - Get activities

### WebSocket
- `WS /v3/directline/conversations/stream` - WebSocket endpoint for real-time communication

## WebSocket Protocol

The WebSocket endpoint follows the DirectLine protocol:

1. **Connection**: Connect to `/v3/directline/conversations/stream`
2. **Authentication**: Send JWT token in query parameter or header
3. **Message Flow**: Send and receive activities in real-time
4. **Heartbeat**: Maintain connection with periodic ping/pong

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_NAME` | Application name | `directline-websocket-api` |
| `PORT` | Server port | `3000` |
| `MONGODB_CONNECTION_STRING` | MongoDB connection string | `mongodb://localhost:27017` |
| `FAI_REDIS_HOST` | Redis host | `localhost` |
| `JWT_SECRET_KEY` | JWT secret key | `your-secret-key-here` |
| `API_PREFIX` | Global API prefix | (empty) |

### API Prefix Configuration

The application supports setting a global API prefix through the `API_PREFIX` environment variable:

```bash
# With prefix
API_PREFIX=api/v1
# All endpoints will be prefixed with /api/v1

# Without prefix (default)
API_PREFIX=
# Endpoints remain as-is
```

## Development

### Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Run tests with coverage
npm run test:cov
```

### Project Structure

```
src/
├── common/           # Shared utilities and interfaces
├── config/           # Configuration files
├── helper/           # Helper functions
├── infra/            # Infrastructure services
│   ├── auth/         # Authentication
│   ├── connection/   # Connection management
│   ├── redis/        # Redis service
│   ├── sse/          # Server-Sent Events
│   └── websocket/    # WebSocket handling
├── modules/          # Feature modules
│   ├── bot/          # Bot integration
│   ├── conversations/ # Conversation management
│   └── directline/   # DirectLine protocol
├── schema/           # Database schemas
└── utils/            # Utility functions
```

## Monitoring

The application includes comprehensive monitoring:

- **OpenTelemetry**: Distributed tracing
- **Winston**: Structured logging
- **Health Checks**: Application health monitoring
- **PM2**: Process management and monitoring

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the Swagger UI at `/docs`

## Changelog

### v1.0.0
- Initial release
- WebSocket support
- DirectLine protocol implementation
- MongoDB and Redis integration
- JWT authentication
- Swagger documentation