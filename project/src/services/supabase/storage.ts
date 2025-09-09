import { supabase } from '../../config/supabase'

// Upload voice bio
export const uploadVoiceBio = async (userId: string, audioBlob: Blob): Promise<string> => {
  try {
    const fileName = `${userId}/voice-bio-${Date.now()}.wav`
    
    const { data, error } = await supabase.storage
      .from('voice-bios')
      .upload(fileName, audioBlob, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'audio/wav'
      })

    if (error) {
      throw error
    }

    const { data: { publicUrl } } = supabase.storage
      .from('voice-bios')
      .getPublicUrl(fileName)

    return publicUrl
  } catch (error: any) {
    throw new Error(error.message || 'Voice bio upload failed')
  }
}

// Delete voice bio
export const deleteVoiceBio = async (userId: string): Promise<void> => {
  try {
    // List files for this user
    const { data: files, error: listError } = await supabase.storage
      .from('voice-bios')
      .list(userId)

    if (listError) {
      throw listError
    }

    if (files && files.length > 0) {
      const filesToDelete = files.map(file => `${userId}/${file.name}`)
      
      const { error } = await supabase.storage
        .from('voice-bios')
        .remove(filesToDelete)

      if (error) {
        throw error
      }
    }
  } catch (error: any) {
    throw new Error(error.message || 'Voice bio deletion failed')
  }
}

// Upload avatar
export const uploadAvatar = async (userId: string, imageFile: File): Promise<string> => {
  try {
    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${userId}/avatar-${Date.now()}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, imageFile, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) {
      throw error
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return publicUrl
  } catch (error: any) {
    throw new Error(error.message || 'Avatar upload failed')
  }
}

// Delete avatar
export const deleteAvatar = async (userId: string): Promise<void> => {
  try {
    // List files for this user
    const { data: files, error: listError } = await supabase.storage
      .from('avatars')
      .list(userId)

    if (listError) {
      throw listError
    }

    if (files && files.length > 0) {
      const filesToDelete = files.map(file => `${userId}/${file.name}`)
      
      const { error } = await supabase.storage
        .from('avatars')
        .remove(filesToDelete)

      if (error) {
        throw error
      }
    }
  } catch (error: any) {
    throw new Error(error.message || 'Avatar deletion failed')
  }
}

// Upload room recording to recordings bucket
export const uploadRoomRecordingToRecordings = async (
  roomId: string, 
  roomName: string, 
  audioBlob: Blob, 
  durationSeconds: number
): Promise<{ fileUrl: string; fileName: string }> => {
  try {
    console.log('🎙️ Starting room recording upload to recordings bucket...')
    console.log('📊 Recording details:', {
      roomId,
      roomName,
      size: `${(audioBlob.size / 1024 / 1024).toFixed(2)}MB`,
      duration: `${Math.floor(durationSeconds / 60)}:${(durationSeconds % 60).toString().padStart(2, '0')}`
    })
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const fileName = `room-recording-${roomId}-${timestamp}.webm`
    
    // Upload to recordings bucket
    const { data, error } = await supabase.storage
      .from('recordings')
      .upload(fileName, audioBlob, {
        cacheControl: '3600',
        upsert: false,
        contentType: 'audio/webm'
      })

    if (error) {
      console.error('❌ Storage upload failed:', error)
      throw error
    }

    console.log('✅ File uploaded successfully:', fileName)

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('recordings')
      .getPublicUrl(fileName)

    console.log('🔗 Public URL generated:', publicUrl)
    
    // Store recording metadata in database (optional - for tracking)
    const { error: dbError } = await supabase
      .from('room_recordings')
      .insert({
        room_id: roomId,
        room_name: roomName,
        file_name: fileName,
        file_url: publicUrl,
        duration_seconds: durationSeconds,
        file_size_bytes: audioBlob.size,
        recorded_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('❌ Database metadata save error:', dbError)
      // Don't throw here, file is already uploaded
    } else {
      console.log('✅ Recording metadata saved to database')
    }

    console.log('🎉 Room recording upload completed successfully!')
    return { fileUrl: publicUrl, fileName }
  } catch (error: any) {
    console.error('💥 Room recording upload failed:', error)
    throw new Error(error.message || 'Room recording upload failed')
  }
}

// Upload room recording - MAIN FUNCTION FOR ROOM RECORDINGS (backwards compatibility)
export const uploadRoomRecording = uploadRoomRecordingToRecordings;

// Get room recordings for current user
export const getRoomRecordings = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('room_recordings')
      .select('*')
      .order('recorded_at', { ascending: false })

    if (error) {
      throw error
    }

    return data || []
  } catch (error: any) {
    throw new Error(error.message || 'Failed to fetch recordings')
  }
}

// Delete room recording
export const deleteRoomRecording = async (recordingId: string, fileName: string): Promise<void> => {
  try {
    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('room-recordings')
      .remove([fileName])

    if (storageError) {
      throw storageError
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('room_recordings')
      .delete()
      .eq('id', recordingId)

    if (dbError) {
      throw dbError
    }
  } catch (error: any) {
    throw new Error(error.message || 'Recording deletion failed')
  }
}

// Check if storage buckets exist and are properly configured
export const checkStorageSetup = async (): Promise<boolean> => {
  try {
    // Test room-recordings bucket
    const { data, error } = await supabase.storage
      .from('room-recordings')
      .list('', { limit: 1 })

    return !error
  } catch (error) {
    return false
  }
}