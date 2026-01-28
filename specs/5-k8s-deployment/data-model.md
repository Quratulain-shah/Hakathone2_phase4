# Data Model: Phase IV Cloud-Native Kubernetes Deployment

## Kubernetes Resource Models

### Deployment Resource
- **Name**: Unique identifier for the deployment
- **Namespace**: Namespace where the deployment is created
- **Replicas**: Number of desired pod replicas
- **Selector**: Label selector to identify pods
- **Template**: Pod template specification
  - **Containers**: List of containers in the pod
    - **Image**: Container image reference
    - **Ports**: List of ports to expose
    - **Env**: Environment variables
    - **Resources**: Resource requests and limits
    - **SecurityContext**: Security context for the container
  - **Volumes**: List of volumes to mount
- **Strategy**: Deployment strategy (RollingUpdate, Recreate)
- **Labels**: Metadata labels
- **Annotations**: Metadata annotations

### Service Resource
- **Name**: Unique identifier for the service
- **Namespace**: Namespace where the service is created
- **Type**: Service type (ClusterIP, LoadBalancer, NodePort)
- **Selector**: Label selector to identify pods
- **Ports**: List of ports to expose
  - **Port**: Port number
  - **TargetPort**: Target port on pods
  - **Protocol**: Protocol (TCP, UDP)

### ConfigMap Resource
- **Name**: Unique identifier for the ConfigMap
- **Namespace**: Namespace where the ConfigMap is created
- **Data**: Key-value pairs of configuration data
- **Labels**: Metadata labels
- **Annotations**: Metadata annotations

### Secret Resource
- **Name**: Unique identifier for the Secret
- **Namespace**: Namespace where the Secret is created
- **Type**: Secret type (Opaque, kubernetes.io/tls, etc.)
- **Data**: Base64 encoded key-value pairs of sensitive data
- **StringData**: Unencoded key-value pairs of sensitive data
- **Labels**: Metadata labels
- **Annotations**: Metadata annotations

## Helm Chart Models

### Chart.yaml Model
- **apiVersion**: Helm API version (v2 for applications)
- **name**: Chart name
- **version**: Chart version (semantic versioning)
- **appVersion**: Application version
- **description**: Chart description
- **type**: Chart type (application/library)
- **keywords**: List of keywords
- **home**: URL to chart home page
- **sources**: List of source URLs
- **maintainers**: List of maintainers
- **dependencies**: List of chart dependencies

### Values.yaml Model
- **global**: Global configuration values
  - **environment**: Environment name (dev, staging, prod)
  - **imageRegistry**: Default image registry
- **frontend**: Frontend-specific configuration
  - **replicaCount**: Number of frontend replicas
  - **image**: Image configuration
    - **repository**: Image repository
    - **tag**: Image tag
    - **pullPolicy**: Image pull policy
  - **service**: Service configuration
    - **type**: Service type
    - **port**: Service port
  - **resources**: Resource configuration
    - **requests**: Resource requests
    - **limits**: Resource limits
- **backend**: Backend-specific configuration
  - **replicaCount**: Number of backend replicas
  - **image**: Image configuration
    - **repository**: Image repository
    - **tag**: Image tag
    - **pullPolicy**: Image pull policy
  - **service**: Service configuration
    - **type**: Service type
    - **port**: Service port
  - **resources**: Resource configuration
    - **requests**: Resource requests
    - **limits**: Resource limits

## Docker Image Models

### Multi-stage Build Configuration
- **Build Stage**: Build environment with dependencies
  - **Base Image**: Build environment base image
  - **Dependencies**: Build-time dependencies
  - **Build Steps**: Commands to build application
- **Runtime Stage**: Runtime environment
  - **Base Image**: Runtime environment base image
  - **Artifacts**: Files copied from build stage
  - **Runtime Dependencies**: Runtime-only dependencies
  - **Security Context**: Non-root user configuration

### Dockerfile Configuration
- **Base Image**: Base image for the container
- **Working Directory**: Working directory in the container
- **Dependencies**: Application dependencies
- **Application Code**: Application source code
- **Ports**: Ports to expose
- **Health Checks**: Health check configuration
- **Security Context**: User and permission settings

## Agent Skill Models

### Kubernetes Manifest Generator Skill
- **Input Parameters**:
  - Application type (frontend, backend, database)
  - Container image and tag
  - Port numbers
  - Environment variables
  - Resource requirements
  - Health check endpoints
- **Output Resources**:
  - Deployment manifest
  - Service manifest
  - ConfigMap manifest
  - Secret template
- **Validation Criteria**:
  - Security contexts present
  - Resource limits defined
  - Labels complete
  - Health probes configured

### Helm Chart Architect Skill
- **Input Parameters**:
  - Existing Kubernetes manifests
  - Environment requirements
  - Resource scaling needs
  - Ingress requirements
- **Output Resources**:
  - Complete Helm chart structure
  - Parameterized templates
  - Default values
  - Environment-specific values
- **Validation Criteria**:
  - Helm lint passes
  - Template renders without errors
  - Chart works with minimal overrides

## Subagent Models

### Deployment Orchestrator Subagent
- **Workflow Steps**:
  - Pre-deployment validation
  - Dependency deployment
  - Application deployment
  - Health validation
  - Rollback on failure
- **Decision Authority**:
  - CAN execute: Validate, deploy, rollback, log
  - MUST escalate: Validation errors, persistent failures
- **Configuration Parameters**:
  - Target environment
  - Rollback settings
  - Health check timeouts

### Resource Optimizer Subagent
- **Analysis Steps**:
  - Metrics collection
  - Waste identification
  - Optimization recommendations
  - Cost calculation
  - Risk assessment
- **Decision Authority**:
  - CAN analyze: Collect metrics, calculate percentiles
  - CAN recommend: Suggest resource changes
  - MUST escalate: Require approval before applying changes
- **Configuration Parameters**:
  - Collection period
  - Waste threshold
  - Safety buffer percentages