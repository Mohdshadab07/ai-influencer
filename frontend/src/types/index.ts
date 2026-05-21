export interface Influencer {
  id: string;
  name: string;
  niche: string;
  gender: string;
  origin: string;
  personality_traits: string[];
  posting_frequency: string;
  character_image_url: string | null;
  bio: string | null;
  status: string;
  target_platforms: string[];
  created_at: string;
  updated_at: string;
}

export interface Content {
  id: string;
  influencer_id: string;
  topic: string | null;
  caption: string | null;
  hashtags: string[] | null;
  description: string | null;
  post_image_url: string | null;
  thumbnail_url: string | null;
  status: string;
  platform: string;
  pipeline_log: { steps?: PipelineStep[]; current_step?: string; error?: string } | null;
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PipelineStep {
  step: string;
  status: string;
  ts: string;
}

export interface PipelineStatus {
  content_id: string;
  status: string;
  current_step: string | null;
  message: string;
}

export interface StudioProject {
  id: string;
  type: "photoshoot" | "lipsync" | "vfx" | "faceswap";
  title: string;
  status: "pending" | "processing" | "completed" | "failed";
  input_image_url: string | null;
  output_url: string | null;
  created_at: string;
}
