
export enum AspectRatio {
  SQUARE = "1:1",
  LANDSCAPE_16_9 = "16:9",
  LANDSCAPE_4_3 = "4:3",
  PORTRAIT_3_4 = "3:4",
  PORTRAIT_9_16 = "9:16",
}

export interface GenerationConfig {
  prompt: string;
  aspectRatio: AspectRatio;
  stylePreset: string;
  detailLevel: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  timestamp: number;
  prompt: string;
  base64Data: string; // Storing base64 to avoid blob url revocation issues in this simple demo
}

export type LoadingState = 'idle' | 'uploading' | 'generating' | 'success' | 'error';

export interface MapStyle {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
  previewUrl?: string; // Optional preview image URL for the style
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  originalImageBase64: string;
  generatedImageBase64: string;
  config: GenerationConfig;
  promptFull: string; // The actual full prompt used
  styleRefBase64?: string;
}
