# Todo Intelligence Platform

A comprehensive AI-powered task management system that combines natural language processing with intelligent task automation. The platform enables users to manage their tasks through conversational interfaces with an AI assistant.

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Kubernetes Setup](#kubernetes-setup)
- [Docker Compose](#docker-compose)
- [Frontend Documentation](#frontend-documentation)
- [Backend Documentation](#backend-documentation)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Overview

The Todo Intelligence Platform is a modern, AI-driven task management application that allows users to interact with their to-do lists through natural language commands. The system leverages advanced AI models to understand user intentions and automatically manage tasks, projects, and analytics.

## Features

### AI-Powered Task Management
- Natural language processing for task commands
- Conversational interface for task management
- Intelligent task categorization and prioritization
- Automated task suggestions and recommendations

### Core Functionality
- User authentication and authorization
- Task creation, editing, deletion, and completion
- Project organization and management
- Analytics and insights dashboard
- Real-time chat interface with AI assistant

### Technical Features
- Microservices architecture
- Containerized deployment with Docker
- Kubernetes orchestration
- RESTful API design
- Type-safe development with TypeScript and Pydantic
- Database migrations and management

## Architecture

The application follows a microservices architecture with a clear separation of concerns:

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │────│   Backend API    │────│   PostgreSQL    │
│   (Next.js)     │    │   (FastAPI)      │    │   Database      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │
         │                        │
         └────────────────────────┘
                 Docker/K8s
```

### Components

#### Frontend (Next.js)
- Built with React and Next.js framework
- Uses TypeScript for type safety
- Integrates with AI SDK for chat functionality
- Responsive design with Tailwind CSS
- Real-time chat interface with Chatscope UI Kit

#### Backend (FastAPI)
- Built with Python and FastAPI framework
- Async/await support for high performance
- SQLAlchemy ORM for database operations
- Pydantic for data validation
- JWT-based authentication
- Groq integration for AI processing

#### Database Layer
- PostgreSQL database for persistent storage
- Alembic for database migrations
- SQLModel for type-safe database interactions
- Connection pooling and optimization

#### Infrastructure
- Docker containerization
- Docker Compose for local development
- Kubernetes manifests for production deployment
- ConfigMaps and Deployments for environment management

## Technology Stack

### Backend Technologies
- **Python 3.11+**: Primary programming language
- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: SQL toolkit and Object Relational Mapping
- **SQLModel**: Combines Pydantic and SQLAlchemy
- **PostgreSQL**: Relational database management system
- **Alembic**: Database migration tool
- **AsyncPG**: Async PostgreSQL driver
- **Pydantic**: Data validation and parsing
- **Groq**: AI model integration
- **JWT**: Token-based authentication
- **BCrypt**: Password hashing
- **HTTPX**: HTTP client for async requests
- **Uvicorn**: ASGI server for running FastAPI

### Frontend Technologies
- **Next.js 14**: React-based framework
- **React 18**: JavaScript library for UI
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Chatscope UI Kit**: Chat interface components
- **GSAP**: Animation library
- **Splitting.js**: Text animation library
- **AI SDK**: Integration with AI models
- **ESLint**: Code linting
- **PostCSS**: CSS processing tool

### DevOps & Infrastructure
- **Docker**: Containerization platform
- **Docker Compose**: Multi-container orchestration
- **Kubernetes**: Container orchestration
- **Helm**: Kubernetes package manager
- **YAML**: Configuration management

## Project Structure

```
docker-deploy/
├── .env                    # Environment variables (local)
├── .env.example           # Example environment variables
├── .claude               # Claude-specific configurations
├── agents/               # AI agent configurations
├── backend/              # Backend application
│   ├── .dockerignore     # Docker ignore rules
│   ├── .env             # Backend environment variables
│   ├── .env.example     # Backend environment example
│   ├── alembic.ini      # Database migration configuration
│   ├── create_test_user.py # Test user creation script
│   ├── Dockerfile       # Backend Docker configuration
│   ├── requirements.txt # Python dependencies
│   └── src/             # Backend source code
│       ├── __init__.py
│       ├── agents/      # AI agent implementations
│       ├── api/         # API route definitions
│       ├── auth/        # Authentication logic
│       ├── config.py    # Configuration settings
│       ├── db/          # Database connection and models
│       ├── main.py      # Main application entry point
│       ├── models/      # Data models
│       ├── services/    # Business logic
│       └── skills/      # Custom skills implementation
├── frontend/             # Frontend application
│   ├── .dockerignore    # Docker ignore rules
│   ├── .env.example     # Environment example
│   ├── .env.local       # Local environment variables
│   ├── .next/           # Next.js build directory
│   ├── Dockerfile       # Frontend Docker configuration
│   ├── FRONTEND_SETUP.md # Frontend setup guide
│   ├── next.config.js   # Next.js configuration
│   ├── next-env.d.ts    # Next.js type definitions
│   ├── package.json     # Node.js dependencies
│   ├── package-lock.json # Lock file for dependencies
│   ├── postcss.config.js # PostCSS configuration
│   ├── public/          # Public assets
│   ├── README.md        # Frontend documentation
│   ├── splitting.d.ts   # Splitting.js type definitions
│   ├── src/             # Frontend source code
│   │   ├── components/  # React components
│   │   ├── contexts/    # React context providers
│   │   ├── hooks/       # Custom React hooks
│   │   ├── services/    # Service layer
│   │   └── utils/       # Utility functions
│   ├── styles/          # CSS styles
│   ├── tailwind.config.js # Tailwind CSS configuration
│   └── tsconfig.json    # TypeScript configuration
├── charts/              # Helm charts
├── docker-compose.yml   # Docker Compose configuration
├── backend.yaml         # Kubernetes backend deployment
├── backend-deployment.yaml # Alternative K8s deployment
├── k8s/                 # Kubernetes manifests
├── mcp-server/          # MCP server configurations
├── skills/              # Custom skills directory
├── specs/               # Specification files
├── tests/               # Test files
├── get_helm.sh          # Helm installation script
├── helm.zip             # Helm binary archive
├── helm-extracted/      # Extracted Helm binaries
├── minikube-linux-amd64 # Minikube binary
└── README.md            # This file
```

## Installation

### Prerequisites

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Node.js** (version 18 or higher)
- **Python** (version 3.11 or higher)
- **Git**

### Quick Start with Docker Compose

1. Clone the repository:
```bash
git clone <repository-url>
cd docker-deploy
```

2. Copy the example environment file:
```bash
cp .env.example .env
```

3. Update the `.env` file with your specific configuration:
```bash
# Edit the .env file to include your API keys and database credentials
nano .env
```

4. Build and start the services:
```bash
docker-compose up --build
```

5. Access the applications:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:8000](http://localhost:8000)
   - Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Manual Installation

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend/
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Run the application:
```bash
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend/
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. Run the development server:
```bash
npm run dev
```

## Configuration

### Environment Variables

#### Backend (.env)
```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost/dbname
TEST_DATABASE_URL=postgresql://username:password@localhost/test_db

# Authentication
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI Integration
GROQ_API_KEY=your-groq-api-key-here

# Application Settings
DEBUG=true
LOG_LEVEL=INFO
```

#### Frontend (.env.local)
```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# AI Integration (if needed)
# NEXT_PUBLIC_GROQ_API_KEY=your-groq-api-key
```

### Database Setup

The application uses PostgreSQL with SQLAlchemy ORM. The initial database schema is created automatically when the application starts. For manual database setup:

1. Create the database:
```bash
createdb todo_intelligence_platform
```

2. Run migrations:
```bash
cd backend/
alembic upgrade head
```

## Deployment

### Docker Compose Deployment

The `docker-compose.yml` file defines the complete application stack:

```yaml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    volumes:
      - ./.env:/app/.env:ro

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        NEXT_PUBLIC_API_URL: http://localhost:8000
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

To deploy with Docker Compose:
```bash
docker-compose up -d  # Run in detached mode
```

### Kubernetes Deployment

The application can be deployed to Kubernetes using the provided YAML manifests:

#### Backend Deployment
```bash
kubectl apply -f backend.yaml
```

#### Kubernetes Setup
```bash
# Create namespace
kubectl create namespace todo

# Apply all manifests
kubectl apply -f k8s/

# Or apply individual components
kubectl apply -f backend.yaml
kubectl apply -f frontend/
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info (requires auth)

### Chat
- `POST /api/{user_id}/chat` - Send message to AI assistant
- `GET /api/{user_id}/chat/history` - Get chat history

### Tasks
- `GET /api/{user_id}/tasks` - Get all user tasks
- `POST /api/{user_id}/tasks` - Create a new task
- `GET /api/{user_id}/tasks/{task_id}` - Get specific task
- `PUT /api/{user_id}/tasks/{task_id}` - Update task
- `DELETE /api/{user_id}/tasks/{task_id}` - Delete task

### Projects
- `GET /api/{user_id}/projects` - Get all user projects
- `POST /api/{user_id}/projects` - Create a new project
- `GET /api/{user_id}/projects/{project_id}` - Get specific project
- `PUT /api/{user_id}/projects/{project_id}` - Update project
- `DELETE /api/{user_id}/projects/{project_id}` - Delete project

### Analytics
- `GET /api/{user_id}/analytics` - Get user analytics
- `GET /api/{user_id}/analytics/completion` - Get task completion stats

### Health Check
- `GET /health` - Health check endpoint
- `GET /` - Root endpoint with API information

### Swagger Documentation
- `GET /docs` - Interactive API documentation
- `GET /redoc` - Alternative API documentation

## Development

### Backend Development

1. Activate virtual environment:
```bash
cd backend/
source venv/bin/activate
```

2. Install development dependencies:
```bash
pip install -r requirements.txt
```

3. Run tests:
```bash
pytest
```

4. Format code:
```bash
black src/
```

5. Run linter:
```bash
pylint src/
```

### Frontend Development

1. Install dependencies:
```bash
cd frontend/
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Run linter:
```bash
npm run lint
```

### Running Tests

#### Backend Tests
```bash
cd backend/
pytest tests/ -v
```

#### Frontend Tests
```bash
cd frontend/
npm test
```

## Frontend Documentation

The frontend is built with Next.js and provides a modern, responsive interface for interacting with the Todo Intelligence Platform. Key features include:

- **Conversational Interface**: Natural language interaction with AI assistant
- **Real-time Updates**: Live updates as tasks are created or modified
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean, intuitive user interface with smooth animations
- **Accessibility**: WCAG compliant design

### Key Components
- **Chat Interface**: Interactive chat with AI assistant
- **Task List**: Visual representation of user tasks
- **Project Management**: Organize tasks into projects
- **Analytics Dashboard**: Insights into task completion and productivity

## Backend Documentation

The backend is built with FastAPI and provides a robust API for the Todo Intelligence Platform. Key features include:

- **Async Processing**: High-performance async/await operations
- **Type Safety**: Pydantic models for data validation
- **Database Integration**: SQLAlchemy ORM with PostgreSQL
- **Authentication**: JWT-based secure access
- **AI Integration**: Groq API for intelligent processing

### API Security
- JWT token-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting protection
- Secure password hashing

## Troubleshooting

### Common Issues

#### Docker Issues
- **Port conflicts**: Check if ports 8000 and 3000 are already in use
- **Permission errors**: Ensure Docker daemon is running with appropriate permissions
- **Build failures**: Verify Dockerfile syntax and dependencies

#### Database Issues
- **Connection refused**: Check if PostgreSQL is running and accessible
- **Migration errors**: Run `alembic upgrade head` to ensure schema is up-to-date
- **Credentials**: Verify database credentials in environment variables

#### Frontend Issues
- **API connection**: Ensure NEXT_PUBLIC_API_URL points to correct backend address
- **Build errors**: Clear node_modules and reinstall dependencies
- **Hot reload**: Restart development server if changes aren't reflected

#### Backend Issues
- **Startup errors**: Check logs for dependency or configuration issues
- **Authentication**: Verify SECRET_KEY and JWT settings
- **AI API**: Ensure GROQ_API_KEY is correctly configured

### Debugging Tips

1. Check container logs:
```bash
docker-compose logs backend
docker-compose logs frontend
```

2. Verify environment variables:
```bash
docker-compose exec backend env
```

3. Test API endpoints directly:
```bash
curl http://localhost:8000/health
```

## Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests if applicable
5. Run tests to ensure everything passes
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

### Code Standards

#### Backend (Python)
- Follow PEP 8 style guide
- Use type hints for all functions
- Write docstrings for all public functions
- Use meaningful variable and function names
- Keep functions small and focused

#### Frontend (JavaScript/TypeScript)
- Use functional components with hooks
- Follow React best practices
- Maintain consistent naming conventions
- Write type-safe TypeScript code
- Use Tailwind CSS utility classes

### Testing Guidelines

- Write unit tests for all business logic
- Include integration tests for API endpoints
- Ensure test coverage remains high
- Test edge cases and error conditions
- Keep tests fast and isolated

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.

---

   @echo off
echo ============================================
echo Todo Application Startup Script
echo ============================================

echo Step 1: Starting Minikube cluster...
minikube start

echo.
echo Step 2: Checking existing pods...
kubectl get pods -n todo

echo.
echo Step 3: If pods are missing, recreating...
kubectl run todo-backend --image=todo-app-backend:latest --port=8000 -n todo --restart=Always --image-pull-policy=IfNotPresent --env="DATABASE_URL=postgresql+asyncpg://neondb_owner:npg_tAOXlLJk7e8u@ep-round-boat-a4jnbzxy-pooler.us-east-1.aws.neon.tech/neondb?ssl=require" --env="JWT_SECRET_KEY=test-secret-123" 2>nul

kubectl run todo-frontend --image=todo-app-frontend:latest --port=3000 -n todo --restart=Always --image-pull-policy=IfNotPresent 2>nul

echo.
echo Step 4: Waiting 15 seconds for pods to start...
timeout /t 15 /nobreak

echo.
echo Step 5: Recreating services if needed...
kubectl delete service todo-backend-service -n todo 2>nul
kubectl delete service todo-frontend-service -n todo 2>nul

kubectl expose pod todo-backend --port=8000 --name=todo-backend-service -n todo 2>nul
kubectl expose pod todo-frontend --port=3000 --name=todo-frontend-service --type=NodePort -n todo 2>nul

echo.
echo Step 6: Getting application URL...
echo Frontend URL:
minikube service todo-frontend-service -n todo --url

echo.
echo Step 7: Final status check...
kubectl get all -n todo

echo.
echo ============================================
echo Instructions:
echo 1. Copy the Frontend URL and open in browser
echo 2. For backend API: Open new terminal and run:
echo    kubectl port-forward pod/todo-backend 8000:8000 -n todo
echo 3. Then visit: http://localhost:8000/docs
echo ============================================

pause