import React, { useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface AudioPlayerProps {
  stream: MediaStream | null;
  speakerName: string;
  isLocal?: boolean;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  stream,
  speakerName,
  isLocal = false,
  volume = 1,
  onVolumeChange
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = React.useState(false);

  useEffect(() => {
    if (audioRef.current && stream) {
      audioRef.current.srcObject = stream;
      audioRef.current.volume = volume;
      
      // Don't play local audio to avoid feedback
      if (!isLocal) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [stream, volume, isLocal]);

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !audioRef.current.muted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    onVolumeChange?.(newVolume);
  };

  if (!stream) return null;

  return (
    <div className="bg-white rounded-lg p-4 shadow-md">
      <audio
        ref={audioRef}
        autoPlay={!isLocal}
        muted={isLocal}
        playsInline
        className="hidden"
      />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-medium">
            {speakerName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-800">{speakerName}</p>
            <p className="text-sm text-green-600">
              {isLocal ? 'Your audio' : 'Speaking'}
            </p>
          </div>
        </div>

        {!isLocal && (
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleMute}
              className={`p-2 rounded-lg transition-colors ${
                isMuted
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="w-20 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioPlayer;