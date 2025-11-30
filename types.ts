export interface VeoConfig {
  prompt: string;
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

export interface VideoGenerationState {
  status: 'idle' | 'uploading' | 'generating' | 'polling' | 'complete' | 'error';
  progress?: number; // Simulated progress 0-100
  error?: string;
  videoUrl?: string;
}