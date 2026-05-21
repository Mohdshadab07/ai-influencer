# AI Influencer Automation Platform

A platform that automatically generates and publishes Instagram image posts using AI. Create virtual influencers with consistent identities and let the system generate daily topics, captions, hashtags, and branded post images.

## Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌──────────────┐
│   React UI  │────▶│  FastAPI Backend │────▶│  PostgreSQL  │
│  (Vite+TW)  │     │                 │     └──────────────┘
└─────────────┘     │  Pipeline:      │
                    │  Portrait →     │     ┌──────────────┐
                    │  Topic → Caption│────▶│ Media Storage │
                    │  → Post Image   │     └──────────────┘
                    │                 │
                    │  APScheduler    │     ┌──────────────┐
                    │  (cron triggers)│────▶│ Redis (cache)│
                    └─────────────────┘     └──────────────┘
```

## Quick Start

### Prerequisites

- Docker & Docker Compose

### Run

```bash
cd ai-influencer-platform
cp .env.example .env
docker compose up --build
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### Mock Mode (default)

The platform runs in **mock mode** by default — no API keys needed. The pipeline generates realistic placeholder content so you can test the full flow:

- Topics are randomly selected from curated lists per niche
- Captions and hashtags use template-based generation
- Character portraits use a Pillow-drawn placeholder
- Publishing is simulated (logged, not posted)

### Enable Real AI Services

Edit `.env` and set:

```bash
MOCK_AI_SERVICES=false
FREE_TIER_ONLY=true
HF_TOKEN=hf_...   # Free token from https://huggingface.co/settings/tokens
```

## Content Pipeline

Each influencer runs through a 4-step automated pipeline:

| Step | Service | What it does |
|------|---------|-------------|
| 1 | Image Generator | Generates a photorealistic portrait (HF Inference, one-time) |
| 2 | Topic Generator | Generates trending post topics based on niche (Ollama) |
| 3 | Caption Generator | Creates captions, hashtags, title, description (Ollama) |
| 4 | Post Image Generator | Composites portrait + topic + caption into 1080×1080 post (Pillow) |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/influencers/` | List all influencers |
| `POST` | `/api/influencers/` | Create influencer |
| `GET` | `/api/influencers/{id}` | Get influencer details |
| `PATCH` | `/api/influencers/{id}` | Update influencer |
| `DELETE` | `/api/influencers/{id}` | Delete influencer |
| `POST` | `/api/influencers/{id}/avatar` | Upload character image |
| `GET` | `/api/content/` | List generated content |
| `POST` | `/api/pipeline/{id}/run` | Trigger content pipeline |
| `GET` | `/api/pipeline/{id}/status` | Check pipeline progress |

## Tech Stack

- **Backend**: Python, FastAPI, SQLAlchemy, APScheduler
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Database**: PostgreSQL 16
- **Cache**: Redis 7
- **Image Generation**: Hugging Face Inference API (FLUX, SDXL)
- **Text Generation**: Ollama (Llama 3.1, local)
- **Image Compositing**: Pillow
- **Containers**: Docker, Docker Compose

## Project Structure

```
ai-influencer-platform/
├── backend/
│   ├── app/
│   │   ├── api/              # REST endpoints
│   │   │   ├── influencers.py
│   │   │   ├── content.py
│   │   │   └── pipeline.py
│   │   ├── services/         # Pipeline services
│   │   │   ├── topic_generator.py
│   │   │   ├── caption_generator.py
│   │   │   ├── image_generator.py
│   │   │   ├── post_image_generator.py
│   │   │   ├── free_tier_media.py
│   │   │   ├── publisher.py
│   │   │   └── pipeline.py   # Orchestrator
│   │   ├── models.py         # Database models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── database.py
│   │   ├── config.py
│   │   ├── scheduler.py      # APScheduler cron
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/            # Dashboard, Influencers, Content
│   │   ├── components/       # Layout, StatusBadge, PipelineProgress
│   │   ├── api/              # API client
│   │   └── types/
│   ├── Dockerfile
│   └── package.json
├── media/                    # Uploaded + generated assets
├── content_output/           # Generated post images & metadata
├── docker-compose.yml
└── .env.example
```
