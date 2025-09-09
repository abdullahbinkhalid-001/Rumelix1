import { supabase } from '../../config/supabase'
import { User } from '../../types'

// Convert Supabase user to our User type
export const convertSupabaseUser = async (supabaseUser: any): Promise<User> => {
  try {
    // Get user profile from users table
    const { data: profile, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', supabaseUser.id)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching user profile:', error)
    }

    return {
      id: supabaseUser.id,
      username: profile?.username || supabaseUser.email?.split('@')[0] || 'User',
      avatar: profile?.avatar_url || undefined,
      isOnline: true,
      bio: profile?.bio || '',
      voiceBio: profile?.voice_bio || ''
    }
  } catch (error) {
    console.error('Error converting user:', error)
    return {
      id: supabaseUser.id,
      username: supabaseUser.email?.split('@')[0] || 'User',
      avatar: undefined,
      isOnline: true,
      bio: '',
      voiceBio: ''
    }
  }
}

// Sign up with email and password (with email verification)
export const signUpWithEmail = async (email: string, password: string, username: string): Promise<User> => {
  try {
    // Check if username is already taken
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('username')
      .eq('username', username)
      .single()

    if (existingUser) {
      throw new Error('Username is already taken. Please choose a different username.')
    }

    // Sign up user with email verification enabled
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          username: username
        }
      }
    })

    if (error) {
      throw new Error(error.message)
    }

    if (!data.user) {
      throw new Error('Failed to create user account')
    }

    // If email confirmation is required, return a temporary user object
    if (!data.session) {
      // User needs to verify email first
      throw new Error('Please check your email and click the verification link to complete your registration.')
    }

    // Create user profile in users table
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: data.user.id,
        username,
        email: data.user.email!,
        bio: '',
        voice_bio: '',
        avatar_url: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (profileError) {
      console.error('Error creating user profile:', profileError)
      // Don't throw here, user is created but profile might need retry
    }

    return convertSupabaseUser(data.user)
  } catch (error: any) {
    console.error('Signup error:', error)
    throw new Error(error.message || 'Failed to create account')
  }
}

// Sign in with email and password
export const signInWithEmail = async (email: string, password: string): Promise<User> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      throw new Error(error.message)
    }

    if (!data.user) {
      throw new Error('Failed to sign in')
    }

    // Check if email is verified
    if (!data.user.email_confirmed_at) {
      throw new Error('Please verify your email address before signing in. Check your inbox for the verification link.')
    }

    return convertSupabaseUser(data.user)
  } catch (error: any) {
    console.error('Login error:', error)
    throw new Error(error.message || 'Failed to sign in')
  }
}

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw new Error(error.message)
    }
  } catch (error: any) {
    console.error('Logout error:', error)
    throw new Error(error.message || 'Failed to sign out')
  }
}

// Get current user
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.error('Get user error:', error)
      return null
    }

    if (!user) {
      return null
    }

    return convertSupabaseUser(user)
  } catch (error) {
    console.error('Get current user error:', error)
    return null
  }
}

// Listen to auth state changes
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('Auth state changed:', event, session?.user?.email)
    
    if (session?.user) {
      // Ensure user profile exists
      await ensureUserProfile(session.user)
      const user = await convertSupabaseUser(session.user)
      callback(user)
    } else {
      callback(null)
    }
  })
}

// Update user profile
export const updateUserProfile = async (userId: string, updates: {
  username?: string
  bio?: string
  voice_bio?: string
  avatar_url?: string
}): Promise<void> => {
  try {
    const { error } = await supabase
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)

    if (error) {
      throw new Error(error.message)
    }
  } catch (error: any) {
    console.error('Profile update error:', error)
    throw new Error(error.message || 'Failed to update profile')
  }
}

// Ensure user profile exists (helper function)
const ensureUserProfile = async (user: any): Promise<void> => {
  try {
    // Check if profile exists
    const { data: existingProfile, error: fetchError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single()

    if (fetchError && fetchError.code === 'PGRST116') {
      // Profile doesn't exist, create it
      const username = user.user_metadata?.username || user.email?.split('@')[0] || 'User'
      
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          username,
          email: user.email,
          bio: '',
          voice_bio: '',
          avatar_url: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })

      if (insertError) {
        console.error('Error creating user profile:', insertError)
      }
    }
  } catch (error) {
    console.error('Error ensuring user profile:', error)
  }
}

// Resend verification email
export const resendVerificationEmail = async (email: string): Promise<void> => {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    })

    if (error) {
      throw new Error(error.message)
    }
  } catch (error: any) {
    console.error('Resend verification error:', error)
    throw new Error(error.message || 'Failed to resend verification email')
  }
}

// Reset password
export const resetPassword = async (email: string): Promise<void> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })

    if (error) {
      throw new Error(error.message)
    }
  } catch (error: any) {
    console.error('Reset password error:', error)
    throw new Error(error.message || 'Failed to send reset password email')
  }
}