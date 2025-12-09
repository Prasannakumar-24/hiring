
export const INFRA_CONFIGS = {
  'Dockerfile.backend': `
# Backend Dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PORT=8000
EXPOSE 8000

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
`,
  'deployment.yaml': `
# Kubernetes Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: talentbrain-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: talentbrain
  template:
    metadata:
      labels:
        app: talentbrain
    spec:
      containers:
      - name: backend
        image: talentbrain-os:v2.1.0
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        env:
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: host
`,
  'github_actions.yml': `
name: CI/CD Pipeline

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.9'
    - name: Install dependencies
      run: |
        pip install -r backend/requirements.txt
    - name: Run Tests
      run: |
        pytest backend/tests/
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - name: Build and Push Docker
      run: |
        docker build -t talentbrain:latest .
        docker push registry.talentbrain.io/backend:latest
`
};
