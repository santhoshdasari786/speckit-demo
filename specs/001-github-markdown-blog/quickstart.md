# Quickstart Guide

## Prerequisites

- **Node.js**: 18+ (for local development)
- **Docker & Docker Compose**: Latest versions (for containerized deployment)
- **GitHub Account**: With repository access and PAT creation capability
- **Git**: For cloning the repository

## GitHub Personal Access Token (PAT) Setup

### Creating a New PAT

1. Navigate to **GitHub Settings** → **Developer Settings** → **Personal Access Tokens** → **Tokens (classic)**
2. Click **"Generate new token (classic)"**
3. Configure the token:
   - **Name**: `blog-app-pat` (descriptive name)
   - **Expiration**: Choose appropriate duration (90 days recommended for security, or "No expiration" for development)
   - **Scopes**: Select `repo` (full control of private repositories)
     - This grants read/write access to repositories
     - Only grant the minimum required scopes
4. Click **"Generate token"**
5. **Copy the token immediately** - it won't be visible again

### Token Permissions

The PAT requires `repo` scope for:
- ✅ Reading repository contents (blog markdown files)
- ✅ Accessing private repositories
- ✅ Creating/updating publication status (if implementing bidirectional sync)

### Security Best Practices

- **Never commit the PAT** to version control or documentation
- **Rotate regularly**: Set 90-day expiration and create new tokens
- **Use environment files**: Store PAT in `.env.local` or similar (gitignored)
- **Limit scope**: Only grant `repo` scope, not personal data scopes
- **Monitor usage**: Check GitHub's token activity regularly
- **Revoke immediately**: If token is exposed, revoke at GitHub Settings

## Local Development Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd <project-root>

# Install dependencies for both workspaces
npm install --legacy-peer-deps

# This installs dependencies for both backend and frontend
```

### 2. Environment Configuration

Create `.env.local` in the project root (gitignored):

```bash
# Backend - GitHub Configuration
GITHUB_OWNER=<your-github-username>
GITHUB_REPO=<your-blog-repository>
GITHUB_PAT=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Backend - Authentication
MANAGER_TOKEN=your-secure-manager-token-here

# Frontend - API Configuration
REACT_APP_API_URL=http://localhost:8000/api
```

### 3. Start Development Servers

**Terminal 1 - Backend API:**
```bash
cd backend
npm run dev
# Runs on http://localhost:8000
```

**Terminal 2 - Frontend Application:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000 (development server)
```

### 4. Verify Local Installation

Open browser and visit:
- **Frontend**: http://localhost:3000 → Displays blog posts
- **Health endpoint**: http://localhost:8000/api/health → Returns service status

## Docker Deployment

### Building Images Locally

```bash
# Build all images (frontend, backend, nginx)
docker-compose -f infra/compose/docker-compose.yml build

# Or rebuild a specific service
docker-compose -f infra/compose/docker-compose.yml build frontend
```

### Running with Docker Compose

```bash
# Set up environment
export GITHUB_OWNER=your-username
export GITHUB_REPO=your-blog-repo
export GITHUB_PAT=ghp_your_token_here

# Start services with inline environment variables
docker-compose -f infra/compose/docker-compose.yml \
  -e GITHUB_OWNER=${GITHUB_OWNER} \
  -e GITHUB_REPO=${GITHUB_REPO} \
  -e GITHUB_PAT=${GITHUB_PAT} \
  up -d

# Or use .env file (create this in project root)
docker-compose -f infra/compose/docker-compose.yml --env-file .env up -d
```

### Accessing the Application

- **Web UI**: http://localhost:3000
- **API**: http://localhost:8000/api
- **Health**: http://localhost:8000/api/health

### Viewing Logs

```bash
# All services
docker-compose -f infra/compose/docker-compose.yml logs -f

# Specific service
docker-compose -f infra/compose/docker-compose.yml logs -f backend

# Recent logs
docker-compose -f infra/compose/docker-compose.yml logs --tail=100 backend
```

### Stopping Services

```bash
docker-compose -f infra/compose/docker-compose.yml down

# With volume cleanup
docker-compose -f infra/compose/docker-compose.yml down -v
```

## Validation Checklist

### Local Development Validation

- [ ] **Dependencies installed**: `npm install` completed without errors
- [ ] **Environment configured**: `.env.local` created with GITHUB_PAT set
- [ ] **Backend runs**: `npm run dev` in backend/ starts on port 8000
- [ ] **Frontend runs**: `npm run dev` in frontend/ starts on port 3000
- [ ] **Health check passes**: GET /api/health returns 200 OK
- [ ] **Posts render**: Frontend displays at least one published post
- [ ] **Manager access**: Can access manager controls with MANAGER_TOKEN

### Docker Validation

- [ ] **Images build**: `docker-compose build` completes successfully
- [ ] **Services start**: `docker-compose up -d` all services healthy
- [ ] **Frontend accessible**: http://localhost:3000 loads application
- [ ] **API accessible**: http://localhost:8000/api/posts returns posts
- [ ] **Health checks pass**: All services report healthy status
- [ ] **Logs clean**: No errors in `docker-compose logs`

### Security Validation

- [ ] **PAT not in code**: `grep -r "ghp_" .` finds no hardcoded tokens
- [ ] **PAT not in logs**: Application logs don't expose token details
- [ ] **HTTPS ready**: nginx.conf configured with SSL paths
- [ ] **Security headers**: Health check shows HSTS and other headers
- [ ] **No debug mode**: `NODE_ENV=production` in containers

## Troubleshooting

### "Cannot find PAT" or 401 Errors

```
✓ Check GITHUB_PAT is set and valid
✓ Ensure token hasn't expired
✓ Verify token has `repo` scope
✓ Check GitHub owner/repo names are correct
```

### Posts not loading

```
✓ Verify blog repository is public or token has access
✓ Check GITHUB_OWNER and GITHUB_REPO are correct
✓ Review backend logs: docker-compose logs backend
✓ Verify markdown files in repo have proper frontmatter
```

### Containers fail to start

```
✓ Check resource limits: docker stats
✓ Review container logs: docker-compose logs
✓ Verify environment variables are passed
✓ Ensure ports 80, 443, 3000, 8000 are available
```

### Health checks failing

```
✓ Check service startup time: wait 40+ seconds before checking
✓ Verify backend is accessible from nginx: docker exec blog_nginx wget localhost:8000/api/health
✓ Check logs for startup errors
✓ Ensure all services are in healthy state: docker-compose ps
```

## PAT Rotation Guide

Rotate your PAT every 90 days to maintain security:

1. **Create new PAT**:
   - Follow "Creating a New PAT" steps above
   - Note the new token value

2. **Update in environment**:
   - Local: Update `.env.local` with new token
   - Docker: Update `.env` file and restart services
   - CI/CD: Update secrets in your deploy system

3. **Test new token**:
   - Run application with new token
   - Verify posts load correctly
   - Check logs for errors

4. **Revoke old token**:
   - Go to GitHub Settings → Developer Settings → Personal Access Tokens
   - Find the old token
   - Click "Delete" to revoke immediately

## Next Steps

- **Deploy to production**: See deployment guide for cloud hosting options
- **Configure custom domain**: Update nginx configuration with your domain
- **Enable SSL**: Add certificates to nginx for HTTPS
- **Set up CI/CD**: Automated testing and deployment pipeline
- **Monitor health**: Set up alerting for health endpoint

## Support

For issues or questions:
1. Check logs: `docker-compose logs` or `npm run dev`
2. Review requirements: `specs/001-github-markdown-blog/checklists/requirements.md`
3. Consult API docs: See OpenAPI specification in `contracts/blog-api.openapi.yaml`

Expected endpoints:
- App: `http://localhost:3000`
- API: `http://localhost:8080/api`
- Health: `http://localhost:8080/api/health`

## 6) Validate Publication Workflow
1. Add/update markdown frontmatter state to one of `draft|unpublished|published`.
2. Trigger sync through manager endpoint or wait for scheduled sync.
3. Confirm only published posts appear publicly.

## 7) Quality Gates Before Merge
```bash
npm run lint
npm run typecheck
npm run test
```

All gates must pass prior to pull request approval.
