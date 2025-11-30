import React, { useState, useRef } from 'react';
import { Upload, Sparkles, AlertCircle, Film, Music, CheckCircle2, Loader2, Image as ImageIcon } from 'lucide-react';
import { ApiKeyGate } from './components/ApiKeyGate';
import { generateVeoVideo } from './services/veoService';
import { VideoPlayer } from './components/VideoPlayer';
import { VeoConfig, VideoGenerationState } from './types';

// Default prompt based on user request
const DEFAULT_PROMPT = "Christmas outside, heavy snow falling, a happy snowman and decorated glowing Christmas trees, cinematic lighting, magical atmosphere";

export default function App() {
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [config, setConfig] = useState<VeoConfig>({
    prompt: DEFAULT_PROMPT,
    aspectRatio: '16:9',
    resolution: '720p',
  });
  
  const [genState, setGenState] = useState<VideoGenerationState>({ status: 'idle' });
  const [isSongRequested, setIsSongRequested] = useState(true);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setGenState({ status: 'idle' }); // Reset state on new file
    }
  };

  // Handle Drag and Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const selectedFile = e.dataTransfer.files[0];
        if (selectedFile.type.startsWith('image/')) {
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setGenState({ status: 'idle' });
        }
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  // Generate Video
  const handleGenerate = async () => {
    if (!file) return;

    setGenState({ status: 'uploading' });

    try {
      // Small delay to let UI update
      await new Promise(r => setTimeout(r, 100));
      setGenState({ status: 'generating' });

      // Append music context to prompt if checked, although Veo 3.1 is primarily video.
      // We add it to the descriptive prompt to influence the "vibe" or if the model happens to support audio in future updates or internal capabilities.
      // Currently Veo 3.1 preview is video-only via this API, but we honor the user's intent in the text prompt description.
      const finalPrompt = isSongRequested 
        ? `${config.prompt}. The scene feels like it is set to the song 'Snowman' by Sia, emotional, melancholic yet festive winter mood.` 
        : config.prompt;

      const videoUrl = await generateVeoVideo(file, {
        ...config,
        prompt: finalPrompt
      });

      setGenState({ status: 'complete', videoUrl });
    } catch (error: any) {
      console.error(error);
      // If unauthorized, we might need to reset key selection
      if (error.message?.includes('Requested entity was not found') || error.message?.includes('403') || error.message?.includes('401')) {
         setGenState({ status: 'error', error: 'Authentication error. Please re-select your API key.' });
         // Optional: could automatically trigger key re-selection logic
      } else {
         setGenState({ status: 'error', error: error.message || "Failed to generate video" });
      }
    }
  };

  if (!apiKeyReady) {
    return <ApiKeyGate onKeySelected={() => setApiKeyReady(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
                <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-white">Veo Animator</h1>
          </div>
          <div className="text-xs font-medium px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">
            Powered by Gemini
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* LEFT COLUMN: Controls & Input */}
          <div className="space-y-8">
            
            {/* 1. Upload Section */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-sm border border-slate-700">1</span>
                Upload Source Image
              </h2>
              
              <div 
                className={`
                  relative border-2 border-dashed rounded-xl p-8 transition-all text-center group cursor-pointer
                  ${file ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-900'}
                `}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <input 
                  type="file" 
                  id="file-upload" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileChange}
                />
                
                {previewUrl ? (
                  <div className="relative rounded-lg overflow-hidden shadow-lg border border-slate-700/50">
                    <img src={previewUrl} alt="Preview" className="w-full h-auto max-h-64 object-contain mx-auto" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-white font-medium flex items-center gap-2">
                        <Upload size={18} /> Change Image
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    <div className="w-16 h-16 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4 text-slate-400 group-hover:text-indigo-400 transition-colors">
                      <ImageIcon size={32} />
                    </div>
                    <p className="text-slate-300 font-medium mb-1">Click or drag image here</p>
                    <p className="text-slate-500 text-sm">Supports JPG, PNG</p>
                  </div>
                )}
              </div>
            </section>

            {/* 2. Configuration Section */}
            <section className="space-y-6">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-sm border border-slate-700">2</span>
                Video Settings
              </h2>

              <div className="space-y-4 bg-slate-900/50 p-6 rounded-xl border border-slate-800">
                
                {/* Prompt Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400">Prompt</label>
                  <textarea
                    value={config.prompt}
                    onChange={(e) => setConfig(prev => ({ ...prev, prompt: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 resize-none h-28"
                    placeholder="Describe how you want the image to move..."
                  />
                </div>

                {/* Aspect Ratio */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Aspect Ratio</label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-700">
                      <button
                        onClick={() => setConfig(prev => ({ ...prev, aspectRatio: '16:9' }))}
                        className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-md transition-all ${config.aspectRatio === '16:9' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        <Film size={14} className="rotate-90" /> Landscape
                      </button>
                      <button
                        onClick={() => setConfig(prev => ({ ...prev, aspectRatio: '9:16' }))}
                        className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-md transition-all ${config.aspectRatio === '9:16' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                         <Film size={14} /> Portrait
                      </button>
                    </div>
                  </div>
                  
                  {/* Resolution (Static for now based on fast-generate) */}
                   <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Quality</label>
                     <div className="px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-400 cursor-not-allowed opacity-75">
                        720p (Fast Preview)
                     </div>
                  </div>
                </div>

                 {/* Song Toggle (Visual Only Warning) */}
                 <div className="flex items-start gap-3 p-3 bg-indigo-900/10 border border-indigo-500/20 rounded-lg">
                    <div className="mt-0.5 text-indigo-400">
                        <Music size={16} />
                    </div>
                    <div className="space-y-1">
                         <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-200 cursor-pointer select-none" htmlFor="song-toggle">
                                Style: "Snowman" by Sia
                            </label>
                            <input 
                                id="song-toggle"
                                type="checkbox" 
                                checked={isSongRequested}
                                onChange={(e) => setIsSongRequested(e.target.checked)}
                                className="w-4 h-4 rounded border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-slate-800"
                            />
                         </div>
                         <p className="text-xs text-slate-400 leading-relaxed">
                            Influences the video mood and pacing. Note: Veo Preview generates video only; audio may not be included.
                         </p>
                    </div>
                 </div>

              </div>
              
              <button
                onClick={handleGenerate}
                disabled={!file || genState.status === 'generating' || genState.status === 'polling' || genState.status === 'uploading'}
                className={`
                    w-full py-4 px-6 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-3
                    ${(!file || genState.status === 'generating' || genState.status === 'polling' || genState.status === 'uploading') 
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-500/25 active:scale-[0.98]'}
                `}
              >
                {genState.status === 'idle' || genState.status === 'complete' || genState.status === 'error' ? (
                    <>
                        <Sparkles size={20} className="text-indigo-200" />
                        Generate Video
                    </>
                ) : (
                    <>
                        <Loader2 size={20} className="animate-spin text-indigo-200" />
                        {genState.status === 'uploading' ? 'Uploading Image...' : 'Dreaming up pixels...'}
                    </>
                )}
              </button>
              
              {genState.status === 'error' && (
                <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg flex items-start gap-3 text-red-300">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <p className="text-sm">{genState.error}</p>
                </div>
              )}

            </section>
          </div>

          {/* RIGHT COLUMN: Output */}
          <div className="space-y-4">
             <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-sm border border-slate-700">3</span>
                Result
              </h2>

              <div className="h-[600px] bg-slate-900 rounded-2xl border-2 border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
                
                {genState.status === 'complete' && genState.videoUrl ? (
                    <div className="w-full h-full bg-black flex items-center justify-center p-4">
                        <VideoPlayer src={genState.videoUrl} />
                    </div>
                ) : genState.status === 'generating' || genState.status === 'polling' || genState.status === 'uploading' ? (
                     <div className="text-center px-6 max-w-sm">
                        <div className="relative w-24 h-24 mx-auto mb-8">
                            <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-t-indigo-500 border-r-indigo-500 border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Sparkles size={24} className="text-indigo-400 animate-pulse" />
                            </div>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Creating Magic</h3>
                        <p className="text-slate-400">
                            Veo is generating your video frame by frame. This usually takes about 1-2 minutes.
                        </p>
                        <div className="mt-6 flex justify-center gap-1">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                        </div>
                     </div>
                ) : (
                    <div className="text-center p-8 text-slate-600">
                        <Film size={64} className="mx-auto mb-4 opacity-20" />
                        <p className="text-lg font-medium">No video generated yet</p>
                        <p className="text-sm mt-2">Upload an image and click generate to see the magic happen.</p>
                    </div>
                )}
              </div>
          </div>
        </div>
      </main>
    </div>
  );
}