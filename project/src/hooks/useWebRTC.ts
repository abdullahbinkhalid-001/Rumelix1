import { useState, useEffect, useRef, useCallback } from 'react';
import { User, AudioStream } from '../types';

export function useWebRTC(roomId: string, user: User | null, isSpeaker: boolean) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, AudioStream>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  // Initialize audio stream for speakers
  const initializeAudio = useCallback(async () => {
    if (!isSpeaker || !user) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      });

      setLocalStream(stream);
      localStreamRef.current = stream;
      setHasPermission(true);
      setIsConnected(true);
      setError(null);

      // Set up audio level monitoring
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      
      analyser.fftSize = 256;
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Start monitoring audio levels
      const monitorAudioLevel = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          const normalizedLevel = (average / 255) * 100;
          
          setAudioLevel(normalizedLevel);
        }
        
        animationFrameRef.current = requestAnimationFrame(monitorAudioLevel);
      };
      
      monitorAudioLevel();

    } catch (err: any) {
      console.error('Failed to initialize audio:', err);
      setError(err.message || 'Failed to access microphone');
      setHasPermission(false);
    }
  }, [isSpeaker, user]);

  // Toggle microphone
  const toggleMicrophone = useCallback((muted: boolean) => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !muted;
      });
    }
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Clear remote streams
    remoteStreams.forEach(stream => {
      stream.stream.getTracks().forEach(track => track.stop());
    });

    setLocalStream(null);
    setRemoteStreams(new Map());
    setIsConnected(false);
    setHasPermission(false);
    setAudioLevel(0);
    setError(null);
  }, [remoteStreams]);

  // Initialize when speaker status changes
  useEffect(() => {
    if (isSpeaker && user && roomId) {
      initializeAudio();
    } else {
      cleanup();
    }

    return cleanup;
  }, [isSpeaker, user, roomId, initializeAudio, cleanup]);

  return {
    localStream,
    remoteStreams,
    isConnected,
    hasPermission,
    audioLevel,
    error,
    toggleMicrophone,
    cleanup
  };
}