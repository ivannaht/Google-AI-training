import { GoogleGenAI } from "@google/genai";
import { VeoConfig } from "../types";

// Helper to convert Blob to Base64
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateVeoVideo = async (
  imageFile: File,
  config: VeoConfig
): Promise<string> => {
  // 1. Initialize Client
  // CRITICAL: Veo requires a specific paid project key selected via window.aistudio
  // We assume the key is available in process.env.API_KEY after selection.
  // However, for the browser environment with the specific Veo flow, we often rely on the injection.
  // If the prompt implies we use process.env.API_KEY, we use it.
  
  if (!process.env.API_KEY) {
    throw new Error("API Key not found. Please select a project first.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imageBase64 = await blobToBase64(imageFile);

  // 2. Start Generation
  console.log("Starting generation with prompt:", config.prompt);
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: config.prompt,
    image: {
      imageBytes: imageBase64,
      mimeType: imageFile.type,
    },
    config: {
      numberOfVideos: 1,
      resolution: config.resolution,
      aspectRatio: config.aspectRatio,
    }
  });

  console.log("Operation started:", operation);

  // 3. Poll for Completion
  // Veo takes time. We poll every 5-10 seconds.
  while (!operation.done) {
    console.log("Polling status...");
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  console.log("Operation complete:", operation);

  // 4. Extract Video URL
  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
    throw new Error("No video URI returned from the API.");
  }

  // 5. Fetch the actual video blob (proxy through fetch to attach key)
  // The documentation says: fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const finalUrl = `${videoUri}&key=${process.env.API_KEY}`;
  
  return finalUrl;
};