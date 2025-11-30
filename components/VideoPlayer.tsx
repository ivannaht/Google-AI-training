import React, { useRef, useEffect } from 'react';
import { Play, Pause, Download, Maximize2 } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleDownload = async () => {
    try {
        const response = await fetch(src);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `veo-generated-${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (e) {
        console.error("Download failed", e);
        // Fallback to simple opening
        window.open(src, '_blank');
    }
  };

  return (
    <div className="relative group rounded-xl overflow-hidden bg-black shadow-2xl border border-slate-800">
      <video
        ref={videoRef}
        src={src}
        className="w-full h-auto max-h-[70vh] object-contain mx-auto"
        loop
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      
      {/* Overlay Controls */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
        <button 
          onClick={togglePlay}
          className="p-4 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 text-white transition-all transform hover:scale-110"
        >
          {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        
        <button 
          onClick={handleDownload}
          className="p-4 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 text-white transition-all transform hover:scale-110"
          title="Download Video"
        >
          <Download />
        </button>
      </div>
    </div>
  );
};