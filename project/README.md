# Rumelix - Voice-Based Social Platform

A modern voice-based social platform built with React, TypeScript, and Firebase.

## Features

- 🎙️ **Voice Rooms**: Create and join voice-based conversations
- 🔒 **Private Rooms**: Create private rooms with join request system
- 📅 **Room Scheduling**: Schedule rooms for future times
- 🎯 **Role Management**: Speaker and listener roles with permissions
- 🌐 **Multi-language**: Support for English and Estonian
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🔥 **Real-time**: Powered by Firebase for real-time updates

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage) + Firebase (optional)
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Deployment**: Netlify

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Firebase project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rumelix
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project at [Supabase Console](https://supabase.com/dashboard)
   - Enable Email Authentication with email confirmation
   - Copy your project URL and anon key
   - Run the database migration (see Database Setup section)
   - Set up Storage buckets

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your Supabase configuration:
```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

5. Start the development server:
```bash
npm run dev
```

## Supabase Setup (Recommended)

### Database Migration

1. In your Supabase dashboard, go to the SQL Editor
2. Copy and paste the contents of `supabase/migrations/create_initial_schema.sql`
3. Run the migration to create all necessary tables and policies

### Storage Setup

Create the following storage buckets in your Supabase dashboard:

1. **voice-bios** - For voice bio recordings
   - Public: Yes
   - File size limit: 10MB
   - Allowed file types: audio/*

2. **avatars** - For user profile pictures
   - Public: Yes
   - File size limit: 5MB
   - Allowed file types: image/*

### Storage Security Policies

Add these policies in the Supabase Storage settings:

```sql
-- Voice bios bucket policies
CREATE POLICY "Users can upload own voice bio"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own voice bio"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own voice bio"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Avatars bucket policies
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## Authentication Setup

### Email Verification

1. In your Supabase dashboard, go to Authentication > Settings
2. Enable "Enable email confirmations" 
3. Set the Site URL to your domain (e.g., `https://rumelix.com`)
4. Configure email templates as needed

### Email Templates

The application uses Supabase's built-in email verification system:
- **Signup**: Users receive verification email after registration
- **Email Callback**: `/auth/callback` route handles verification
- **Resend**: Users can request new verification emails
- **Security**: Only verified users can access the application
## Project Structure

```
src/
├── components/          # React components
│   ├── Auth/           # Authentication components
│   ├── Dashboard/      # Dashboard and room management
│   ├── Navigation/     # Navigation components
│   ├── Pages/          # Page components
│   ├── Settings/       # Settings components
│   ├── VoiceRoom/      # Voice room components
│   └── Common/         # Shared components
├── contexts/           # React contexts
├── hooks/              # Custom hooks
├── services/           # Backend services
│   ├── supabase/       # Supabase utilities (recommended)
│   └── firebase/       # Firebase utilities (optional)
├── types/              # TypeScript types
├── config/             # Configuration files
├── supabase/           # Supabase migrations and config
└── App.tsx            # Main app component
```

## Database Schema

The application uses the following main tables:

- **users** - User profiles and authentication
- **rooms** - Voice rooms with scheduling and recording features
- **participants** - Room participation and roles
- **join_requests** - Private room access requests
- **speaker_requests** - Requests to become a speaker

All tables include Row Level Security (RLS) policies for secure access control.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features

### 🎙️ Voice Rooms
- Create public or private voice rooms
- Real-time participant management
- Speaker/listener role system
- Room recording with duration tracking
- Scheduled rooms for future events

### 🔐 Authentication & Profiles
- Secure email/password authentication
- User profiles with bio and voice bio
- Avatar upload support
- Multi-language support (English/Estonian)

### 📱 Real-time Features
- Live participant updates
- Real-time room status changes
- Instant notifications
- WebRTC voice communication

### 🎯 Advanced Features
- Private room join requests
- Speaker request system
- Room scheduling
- Recording management
- Responsive mobile design
- **Automatic Room Recording** - Auto-record conversations and save to Supabase Storage
- **Recording Management** - View, download, and manage room recordings
- **Real-time Upload** - Automatic upload to cloud storage when room ends

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.