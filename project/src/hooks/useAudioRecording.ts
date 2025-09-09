import { useState, useRef, useCallback } from 'react';
import { uploadRoomRecordingToRecordings } from '../services/supabase/storage';

export function useAudioRecording(roomId: string, roomName: string) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const durationIntervalRef = useRef<NodeJS.Timeout>();

  const startRecording = useCallback(async (): Promise<void> => {
    try {
      console.log('🎙️ Starting audio recording for room:', roomName);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      streamRef.current = stream;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log('🛑 Recording stopped, processing audio...');
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        console.log('📦 Audio blob created:', {
          size: `${(audioBlob.size / 1024 / 1024).toFixed(2)}MB`,
          type: audioBlob.type
        });
        
        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        // Upload to Supabase
        if (roomId && roomName) {
          setIsUploading(true);
          setError(null);
          
          try {
            console.log('☁️ Uploading to Supabase storage...');
            await uploadRoomRecordingToRecordings(roomId, roomName, audioBlob, recordingDuration);
            console.log('✅ Upload completed successfully!');
          } catch (uploadError: any) {
            console.error('❌ Upload failed:', uploadError);
            setError(uploadError.message || 'Failed to upload recording');
          } finally {
            setIsUploading(false);
          }
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setError(null);
      console.log('✅ Recording started successfully');

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('❌ Failed to start recording:', err);
      setError(err.message || 'Failed to start recording');
    }
  }, [roomId, roomName, recordingDuration]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
  }, [isRecording]);

  const cleanup = useCallback(() => {
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }

    // Clear duration timer
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Reset state
    setIsRecording(false);
    setRecordingDuration(0);
    setError(null);
    setIsUploading(false);
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  }, [isRecording, stopRecording]);

  return {
    isRecording,
    recordingDuration,
    error,
    isUploading,
    startRecording,
    stopRecording,
    cleanup
  };
}