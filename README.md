# PORTFOLIO AI 3D

AI-powered 3D Portfolio Generator SaaS platform built with **React, TypeScript, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Drei** on the frontend and **Python FastAPI, PostgreSQL, SQLAlchemy, JWT Authentication** on the backend.

## Features Implemented

1. **Futuristic Landing Page**: WebGL 3D interactive geometric background with mouse parallax, glassmorphism UI, How It Works, Features, 4 Live 3D Template Examples, Pricing, FAQ, and Footer.
2. **Authentication & Security**: User registration, JWT access/refresh login, forgot/reset password, optional Google OAuth endpoint, role-based Admin guard, owner-only resume/portfolio isolation, magic-byte PDF/DOCX validation, and full account/file deletion.
3. **Resume Upload & Grounded AI Analysis**: Drag-and-drop PDF/DOCX uploader with progress tracking, text extraction (`pypdf` + `python-docx`), OpenAI/Gemini integration with zero-hallucination prompt + deterministic fallback parser, and interactive review/edit JSON UI.
4. **4 Interactive 3D Themes**:
   - `Futuristic Developer` (dark neon wireframe grid & rotating polyhedra)
   - `Creative Professional` (iridescent morphing 3D forms & gradients)
   - `Minimal Professional` (clean architectural glass rings & studio lighting)
   - `Space Explorer` (interactive starfield, orbiting planet & moons)
   - Switchable anytime without re-uploading your resume.
5. **Portfolio Customization Studio**: Live editor for text, profile image upload, colors, typography, background style, 3D animation style/speed, section reordering, section visibility, custom sections, and Desktop/Mobile preview.
6. **Dashboard, Publishing & Admin**: User dashboard with analytics, duplicate/delete/publish controls, public `/p/:slug` URLs with SEO metadata, and an Admin Control Center tracking users, portfolios, and AI API usage logs.

## Quick Start with Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

- Web App (via Nginx): `http://localhost:8080`
- Backend API Docs: `http://localhost:8001/docs`

## Running Tests

### Backend (`pytest`)
```bash
cd backend
pip install -r requirements.txt
pytest -v
```

### Frontend (`tsc` + `vite build`)
```bash
cd frontend
npm install
npm run build
```

## AWS Deployment Architecture

- **Compute**: AWS ECS Fargate (`deploy/aws/ecs-task-definition.json`) behind an Application Load Balancer (ALB)
- **Database**: Amazon RDS for PostgreSQL 16
- **Secrets**: AWS Secrets Manager (`DATABASE_URL`, `JWT_SECRET_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`)
- **CI/CD**: `.github/workflows/ci-cd.yml` runs backend `pytest`, frontend `tsc && vite build`, pushes images to Amazon ECR, and deploys to ECS.
