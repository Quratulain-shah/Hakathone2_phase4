# Quickstart Guide: Phase IV Cloud-Native Kubernetes Deployment

## Prerequisites

- Docker Desktop or Docker Engine with BuildKit support
- Kubernetes CLI (kubectl)
- Helm 3.x
- Minikube (for local deployment)
- Cloud CLI tools (doctl for DigitalOcean, gcloud for Google Cloud)

## Setup Environment

### 1. Clone and Navigate to Repository
```bash
git clone <repository-url>
cd docker-deploy
```

### 2. Verify Prerequisites
```bash
docker --version
kubectl version --client
helm version
minikube version
```

## Building Docker Images

### 1. Build Backend Image
```bash
cd backend/
export DOCKER_BUILDKIT=1
docker build -t ghcr.io/your-username/todo-backend:1.0.0 .
```

### 2. Build Frontend Image
```bash
cd frontend/
export DOCKER_BUILDKIT=1
docker build -t ghcr.io/your-username/todo-frontend:1.0.0 .
```

### 3. Push Images to Registry
```bash
docker push ghcr.io/your-username/todo-backend:1.0.0
docker push ghcr.io/your-username/todo-frontend:1.0.0
```

## Local Deployment with Minikube

### 1. Start Minikube
```bash
minikube start
```

### 2. Create Kubernetes Secrets (for development)
```bash
kubectl create secret generic todo-app-secrets \
  --from-literal=database-url="postgresql://localhost:5432/todo_dev" \
  --from-literal=api-key="dev-api-key" \
  --from-literal=jwt-secret="dev-jwt-secret"
```

### 3. Deploy Using Helm
```bash
cd charts/todo-app
helm install todo-app . -f values-dev.yaml
```

### 4. Verify Deployment
```bash
kubectl get pods
kubectl get services
minikube service todo-app-frontend-service --url
```

## Cloud Deployment (DOKS/GKE)

### 1. Configure Cloud Access
```bash
# For DigitalOcean
doctl kubernetes cluster kubeconfig save <cluster-name>

# For Google Cloud
gcloud container clusters get-credentials <cluster-name> --zone <zone>
```

### 2. Create Production Namespace
```bash
kubectl create namespace production
```

### 3. Create Production Secrets
```bash
kubectl create secret generic todo-app-secrets \
  --from-literal=database-url="your-production-db-url" \
  --from-literal=api-key="your-production-api-key" \
  --from-literal=jwt-secret="your-production-jwt-secret" \
  -n production
```

### 4. Deploy to Production
```bash
helm install todo-app charts/todo-app -f values-prod.yaml -n production
```

## Using Agent Skills

### 1. Docker Image Optimization Skill
```bash
# The skill is defined in .claude/skills/docker-optimization.skill.md
# Use it to optimize Docker images with multi-stage builds
```

### 2. Kubernetes Manifest Generator Skill
```bash
# The skill is defined in .claude/skills/k8s-manifest-generator.skill.md
# Use it to generate production-ready Kubernetes manifests
```

### 3. Helm Chart Architect Skill
```bash
# The skill is defined in .claude/skills/helm-chart-architect.skill.md
# Use it to create parameterized Helm charts
```

### 4. Infrastructure Validation Skill
```bash
# The skill is defined in .claude/skills/infrastructure-validation.skill.md
# Use it to validate manifests before deployment
```

## Using Autonomous Subagents

### 1. Deployment Orchestrator
```bash
# The subagent is defined in .claude/agents/deployment-orchestrator.agent.md
# It automates deployment workflows with rollback capabilities
```

### 2. Resource Optimizer
```bash
# The subagent is defined in .claude/agents/resource-optimizer.agent.md
# It analyzes resource usage and recommends optimizations
```

## Validation Commands

### 1. Validate Helm Chart
```bash
helm lint charts/todo-app
helm template test-release charts/todo-app -f values-dev.yaml
```

### 2. Validate Kubernetes Manifests
```bash
kubectl apply --dry-run=client -f k8s/manifests/
kubectl apply --dry-run=server -f k8s/manifests/
```

### 3. Check Health Endpoints
```bash
kubectl port-forward svc/todo-app-backend-service 8000:80
curl http://localhost:8000/health
```

## Troubleshooting

### 1. Check Pod Status
```bash
kubectl get pods -o wide
kubectl describe pod <pod-name>
```

### 2. Check Logs
```bash
kubectl logs -l app.kubernetes.io/name=todo-app
kubectl logs -f <pod-name>
```

### 3. Rollback Deployment
```bash
helm rollback todo-app -n production
```

## Next Steps

1. Customize values-dev.yaml and values-prod.yaml for your specific requirements
2. Set up monitoring with Prometheus and Grafana for resource optimization
3. Implement CI/CD pipeline with GitHub Actions
4. Configure domain and SSL certificates for production ingress
5. Set up backup and disaster recovery procedures