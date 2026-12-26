# E2E Demo Guide - GitHub Markdown Blog

This guide will help you run an end-to-end demo of the GitHub Markdown Blog application locally.

## Sample Blog Posts Created

I've created 4 sample blog posts in the `/posts` directory:

### 1. **Getting Started with GitHub Markdown Blog** (Published)
- Comprehensive introduction to the platform
- File: `getting-started-with-github-markdown-blog.md`
- State: `published` - will be visible to readers

### 2. **Advanced Markdown Techniques** (Published)
- Shows code highlighting, tables, lists, blockquotes
- File: `advanced-markdown-techniques.md`
- State: `published` - will be visible to readers

### 3. **Tips for Writing Better Technical Content** (Draft)
- Work-in-progress post about content writing
- File: `tips-for-writing-better-technical-content.md`
- State: `draft` - not visible to regular readers (only managers)

### 4. **Legacy: Building Blogs with Static Site Generators** (Unpublished)
- Archived content for historical reference
- File: `legacy-building-blogs-with-static-site-generators.md`
- State: `unpublished` - archived but could be republished

### 5. **Best Practices for Git Workflow** (Published)
- Detailed guide with code examples and tables
- File: `best-practices-for-git-workflow.md`
- State: `published` - will be visible to readers

## Step 1: Push Posts to GitHub

To make these posts available through the application, you need to push them to your GitHub repository:

```bash
# Navigate to your repo
cd /path/to/speckit-demo

# Create a posts directory if it doesn't exist
mkdir -p posts

# Copy the sample posts
cp /Users/dssanthosh/workspace/santhosh-test-workspace/rakki-sreenu-demo/posts/*.md posts/

# Add the posts
git add posts/

# Commit the changes
git commit -m "feat: Add sample blog posts for E2E testing"

# Push to GitHub
git push origin main
```

## Step 2: Start the Application

Start both frontend and backend services:

```bash
# In the project root directory
cd /Users/dssanthosh/workspace/santhosh-test-workspace/rakki-sreenu-demo

# Load environment variables and start dev servers
export $(cat .env | xargs) && npm run dev
```

You should see output like:
```
Backend listening on port 8000
Frontend listening on port 3000
```

## Step 3: Test the Application

### Test 1: View Published Posts
1. Open browser: **http://localhost:3000**
2. You should see 3 published posts:
   - Getting Started with GitHub Markdown Blog
   - Advanced Markdown Techniques
   - Best Practices for Git Workflow
3. Click on any post to view its full content
4. Verify markdown rendering, code highlighting, tables

### Test 2: View Post Detail
1. Click on "Getting Started with GitHub Markdown Blog"
2. Verify:
   - Title is displayed
   - Author name (Santhosh Dasari) is shown
   - Markdown content is properly rendered
   - Excerpt is visible
   - Tags are displayed

### Test 3: Test Manager Features (Requires Manager Token)

#### Option A: Using Browser DevTools
1. Open Developer Tools (F12)
2. Go to Console and set manager token:
   ```javascript
   localStorage.setItem('managerToken', 'demo-manager-token-12345');
   ```
3. Refresh the page

#### Option B: Using API Directly
```bash
# Get all posts (manager view - includes draft/unpublished)
curl -H "Authorization: Bearer demo-manager-token-12345" \
  http://localhost:8000/api/posts?showAll=true

# Get single post with state change option
curl -H "Authorization: Bearer demo-manager-token-12345" \
  http://localhost:8000/api/posts/getting-started-with-github-markdown-blog
```

### Test 4: Change Post State (Manager Only)

Once logged in as manager, you should see a state dropdown on each post:

1. Click on any post
2. Look for state dropdown (Draft → Unpublished → Published)
3. Change "Tips for Writing Better Technical Content" from `draft` to `published`
4. Verify the change is saved

### Test 5: Test Error Resilience

#### Simulate GitHub API Error
1. Stop the backend server
2. Try to load posts in the frontend
3. Should see user-friendly error message: "Unable to load blog posts"
4. Retry button should be available

#### Test Graceful Fallbacks
The app should handle:
- Missing frontmatter fields (uses defaults)
- Malformed markdown (still renders safely)
- Network timeouts (retry logic)

### Test 6: Health Check Endpoints

Verify system health:

```bash
# Full health status
curl http://localhost:8000/api/health | jq

# Readiness probe (for container orchestration)
curl http://localhost:8000/api/ready | jq

# Liveness probe (for monitoring)
curl http://localhost:8000/api/live | jq
```

Expected responses:
```json
{
  "status": "ok",
  "timestamp": "2026-03-28T...",
  "uptime": 123.45,
  "services": {
    "github": {
      "available": true
    }
  },
  "version": "1.0.0"
}
```

## Step 7: Test Sync Trigger (Manager Only)

Trigger a manual content refresh:

```bash
curl -X POST \
  -H "Authorization: Bearer demo-manager-token-12345" \
  -H "Content-Type: application/json" \
  http://localhost:8000/api/sync
```

Expected response:
```json
{
  "success": true,
  "message": "Content synchronized successfully",
  "syncedAt": "2026-03-28T...",
  "postsCount": 5,
  "posts": [...]
}
```

## Testing Checklist

Use this checklist as you test:

### Reader View (Public)
- [ ] Posts list loads successfully
- [ ] Only published posts are visible (3 posts)
- [ ] Post cards display title, excerpt, tags, author
- [ ] Clicking post opens detail view
- [ ] Markdown is rendered correctly
- [ ] Code blocks have syntax highlighting
- [ ] Tables display properly
- [ ] Images render responsively

### Manager View (Requires Token)
- [ ] Can see all posts including draft/unpublished (5 posts total)
- [ ] State dropdown is visible on each post
- [ ] Can change post state
- [ ] Changes are persisted
- [ ] Sync button triggers refresh
- [ ] Can see publication audit trail

### Error Handling
- [ ] Network errors show user-friendly messages
- [ ] Retry button works after error
- [ ] Empty states are handled gracefully
- [ ] Malformed content renders safely (no XSS)

### Performance
- [ ] Posts load within 2 seconds
- [ ] No console errors
- [ ] Responsive design works on mobile view
- [ ] Code highlighting loads without delays

## Troubleshooting

### Posts not showing up?
1. Verify GitHub PAT has correct permissions
2. Check `GITHUB_CONTENT_PATH=posts` in .env
3. Confirm posts are pushed to main branch
4. Check backend logs for GitHub API errors

### Manager features not working?
1. Verify `MANAGER_BEARER_TOKEN` is set correctly
2. Check that token is in `Authorization: Bearer <token>` header
3. Verify you're using the correct endpoint URLs

### Styling looks off?
1. Clear browser cache (Cmd+Shift+Delete on Mac)
2. Verify Material UI imported correctly
3. Check frontend build completed successfully

### Backend not starting?
1. Check all required env vars are set
2. Verify GitHub PAT has repo read access
3. Check network connectivity to api.github.com

## API Reference

### Public Endpoints
- `GET /api/health` - Health status
- `GET /api/ready` - Readiness probe
- `GET /api/live` - Liveness probe
- `GET /api/posts` - List published posts
- `GET /api/posts/{slug}` - Get post detail

### Manager Endpoints (Requires Bearer Token)
- `PATCH /api/posts/{slug}/state` - Update post state
- `POST /api/sync` - Trigger content sync

## Next Steps After Testing

1. **Deploy to Docker**:
   ```bash
   docker-compose -f infra/compose/docker-compose.yml build
   docker-compose -f infra/compose/docker-compose.yml up -d
   ```

2. **Add Your Own Posts**: Add more markdown files to the posts directory

3. **Customize Styling**: Modify Material UI theme in `frontend/src/theme/theme.ts`

4. **Set Up CI/CD**: Use GitHub Actions workflow pre-configured in `.github/workflows/`

---

Happy testing! 🚀
