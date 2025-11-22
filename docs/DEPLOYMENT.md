# Deployment Guide

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      USER                                    │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼───┐          ┌──────▼──────┐       ┌─────▼──────┐
    │ Web   │          │  Mobile     │       │   Admin    │
    │ (CDN) │          │  (App Store)│       │  Dashboard │
    └───┬───┘          └──────┬──────┘       └─────┬──────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   Nginx / Reverse  │
                    │      Proxy         │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼──────┐        ┌─────▼────┐        ┌──────▼──────┐
    │  FastAPI │        │ FastAPI  │        │   FastAPI   │
    │ Instance │        │ Instance │        │  Instance   │
    │    #1    │        │    #2    │        │     #3      │
    └───┬──────┘        └─────┬────┘        └──────┬──────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼──────────┐    ┌─────▼────┐        ┌──────▼──────┐
    │ PostgreSQL   │    │  Redis   │        │ S3 Storage  │
    │ (Primary)    │    │  Cache   │        │  (Audio)    │
    └──────────────┘    └──────────┘        └─────────────┘
        │
    ┌───▼──────────┐
    │ PostgreSQL   │
    │ (Replica)    │
    └──────────────┘
```

---

## Prerequisites

- AWS Account (or GCP/Azure)
- Docker & Docker Compose
- PostgreSQL 14+
- Redis 6+
- Domain name (optional for custom domain)
- SSL Certificate (Let's Encrypt)

---

## Option 1: Docker Compose (Local/Single Server)

### 1. Create docker-compose.yml

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: checklist_user
      POSTGRES_PASSWORD: secure_password_here
      POSTGRES_DB: locked_checklist
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U checklist_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://checklist_user:secure_password_here@postgres:5432/locked_checklist
      REDIS_URL: redis://redis:6379/0
      SECRET_KEY: ${SECRET_KEY}
      ENVIRONMENT: production
    ports:
      - "8000:8000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4

  notification-service:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://checklist_user:secure_password_here@postgres:5432/locked_checklist
    depends_on:
      postgres:
        condition: service_healthy
    command: python -m microservices.notification_service.main

  web:
    build:
      context: ./web
      dockerfile: Dockerfile
    environment:
      REACT_APP_API_URL: http://localhost:8000/api/v1
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 2. Create Backend Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

# Run migrations
RUN alembic upgrade head || true

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 3. Create Web Dockerfile

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 4. Run Docker Compose

```bash
docker-compose up -d
```

---

## Option 2: AWS ECS Deployment

### 1. Push Docker Images to ECR

```bash
# Create ECR repositories
aws ecr create-repository --repository-name locked-checklist-backend
aws ecr create-repository --repository-name locked-checklist-web

# Build and push backend
docker build -t locked-checklist-backend:latest backend/
aws ecr get-login-password | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com
docker tag locked-checklist-backend:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/locked-checklist-backend:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/locked-checklist-backend:latest

# Build and push web
docker build -t locked-checklist-web:latest web/
docker tag locked-checklist-web:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/locked-checklist-web:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/locked-checklist-web:latest
```

### 2. Create RDS Database

```bash
aws rds create-db-instance \
  --db-instance-identifier locked-checklist-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username checklist_user \
  --master-user-password 'SecurePassword123!' \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-xxxxx
```

### 3. Create ElastiCache Redis

```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id locked-checklist-redis \
  --engine redis \
  --cache-node-type cache.t3.micro \
  --num-cache-nodes 1
```

### 4. Create ECS Cluster

```bash
aws ecs create-cluster --cluster-name locked-checklist

# Register task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster locked-checklist \
  --service-name backend-service \
  --task-definition locked-checklist-backend \
  --desired-count 2 \
  --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=backend,containerPort=8000
```

---

## Option 3: Heroku Deployment

### 1. Create Heroku Apps

```bash
heroku create locked-checklist-backend
heroku create locked-checklist-web

# Add PostgreSQL add-on
heroku addons:create heroku-postgresql:hobby-dev --app locked-checklist-backend

# Add Redis add-on
heroku addons:create heroku-redis:premium-0 --app locked-checklist-backend
```

### 2. Deploy Backend

```bash
git subtree push --prefix backend heroku main
```

### 3. Deploy Web App

```bash
git subtree push --prefix web heroku main
```

### 4. Set Environment Variables

```bash
heroku config:set SECRET_KEY=your_secret_key --app locked-checklist-backend
heroku config:set ENVIRONMENT=production --app locked-checklist-backend
```

---

## Production Checklist

### Security

- [ ] Change SECRET_KEY to strong random value
- [ ] Enable HTTPS/SSL (Let's Encrypt)
- [ ] Configure CORS for specific origins
- [ ] Enable CSRF protection
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Regular security audits

### Database

- [ ] Enable automated backups
- [ ] Set up read replicas for scaling
- [ ] Configure connection pooling
- [ ] Monitor query performance
- [ ] Set up slow query logs
- [ ] Regular VACUUM/ANALYZE

### Monitoring

- [ ] Set up application monitoring (DataDog, New Relic)
- [ ] Configure log aggregation (CloudWatch, ELK)
- [ ] Set up alerting for errors
- [ ] Monitor resource usage (CPU, Memory)
- [ ] Track API response times
- [ ] Monitor database connections

### Performance

- [ ] Enable caching (Redis)
- [ ] Use CDN for static assets
- [ ] Compress responses (gzip)
- [ ] Database indexing optimization
- [ ] Query optimization
- [ ] Connection pooling

### Scaling

- [ ] Load balancer setup
- [ ] Auto-scaling policies
- [ ] Database read replicas
- [ ] Redis clustering
- [ ] Microservices independent scaling

---

## Backup Strategy

### Database Backups

```bash
# Daily automated backup (AWS RDS)
aws rds create-db-snapshot \
  --db-instance-identifier locked-checklist-db \
  --db-snapshot-identifier daily-backup-$(date +%Y-%m-%d)

# Restore from backup
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier restored-db \
  --db-snapshot-identifier daily-backup-2024-01-15
```

### S3 Audio Backups

```bash
# Enable versioning
aws s3api put-bucket-versioning \
  --bucket locked-checklist-audio \
  --versioning-configuration Status=Enabled

# Set up lifecycle policy
aws s3api put-bucket-lifecycle-configuration \
  --bucket locked-checklist-audio \
  --lifecycle-configuration file://lifecycle-policy.json
```

---

## Monitoring & Logging

### Application Logs

```bash
# CloudWatch (AWS)
docker run \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -e AWS_REGION=us-east-1 \
  -e LOG_GROUP_NAME=/ecs/locked-checklist \
  amazon/cloudwatch-agent-config
```

### Health Checks

```bash
# Health endpoint
curl http://localhost:8000/health

# Database connection
curl http://localhost:8000/health/db

# Cache connection
curl http://localhost:8000/health/redis
```

---

## Rollback Procedure

```bash
# Docker Compose
docker-compose down
git checkout previous-commit
docker-compose up -d

# ECS
aws ecs update-service \
  --cluster locked-checklist \
  --service backend-service \
  --force-new-deployment

# Heroku
heroku releases
heroku rollback v42  # Rollback to specific version
```
