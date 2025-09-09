import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://czsawjqsqtqninegiwum.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6c2F3anFzcXRxbmluZWdpd3VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NTcwMjksImV4cCI6MjA3MDQzMzAyOX0.T-Xhn-BwW-NWTQ8izObc7rDy5jjHuPp5oztIJT-B3PI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database types for TypeScript
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          email: string
          bio: string | null
          voice_bio: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          email: string
          bio?: string | null
          voice_bio?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          email?: string
          bio?: string | null
          voice_bio?: string | null
          avatar_url?: string | null
          updated_at?: string
        }
      }
      rooms: {
        Row: {
          id: string
          name: string
          description: string
          created_by: string
          is_private: boolean
          max_participants: number
          is_scheduled: boolean
          scheduled_for: string | null
          is_recording: boolean
          started_at: string | null
          ended_at: string | null
          recording_started_at: string | null
          participant_count: number
          current_speaker: string | null
          duration: number
          recording_url: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          created_by: string
          is_private?: boolean
          max_participants?: number
          is_scheduled?: boolean
          scheduled_for?: string | null
          is_recording?: boolean
          started_at?: string | null
          ended_at?: string | null
          recording_started_at?: string | null
          participant_count?: number
          current_speaker?: string | null
          duration?: number
          recording_url?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          description?: string
          is_private?: boolean
          max_participants?: number
          is_recording?: boolean
          started_at?: string | null
          ended_at?: string | null
          recording_started_at?: string | null
          participant_count?: number
          current_speaker?: string | null
          duration?: number
          recording_url?: string | null
          status?: string
          updated_at?: string
        }
      }
      room_recordings: {
        Row: {
          id: string
          room_id: string | null
          room_name: string
          file_name: string
          file_url: string
          duration_seconds: number
          file_size_bytes: number
          recorded_at: string
          created_at: string
        }
        Insert: {
          id?: string
          room_id?: string | null
          room_name: string
          file_name: string
          file_url: string
          duration_seconds?: number
          file_size_bytes?: number
          recorded_at?: string
          created_at?: string
        }
        Update: {
          room_name?: string
          file_name?: string
          file_url?: string
          duration_seconds?: number
          file_size_bytes?: number
          recorded_at?: string
        }
      }
    }
  }
}