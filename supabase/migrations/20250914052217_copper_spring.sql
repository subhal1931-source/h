/*
  # Create P❤️H Chat Schema

  1. New Tables
    - `rooms`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `is_private` (boolean)
      - `theme` (jsonb)
      - `created_at` (timestamp)
      - `created_by` (uuid, references auth.users)
    
    - `messages`
      - `id` (uuid, primary key)
      - `content` (text)
      - `type` (text) - 'text', 'image', 'video', 'voice'
      - `media_url` (text, optional)
      - `room_id` (uuid, references rooms)
      - `user_id` (uuid, references auth.users)
      - `user_name` (text)
      - `user_avatar` (text)
      - `created_at` (timestamp)
    
    - `room_members`
      - `room_id` (uuid, references rooms)
      - `user_id` (uuid, references auth.users)
      - `joined_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Allow users to read/write their own data
*/

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  is_private boolean DEFAULT false,
  theme jsonb DEFAULT '{"primary": "#dc2626", "secondary": "#b91c1c", "accent": "#f87171"}',
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  type text DEFAULT 'text' CHECK (type IN ('text', 'image', 'video', 'voice')),
  media_url text,
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  user_name text NOT NULL,
  user_avatar text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create room_members table
CREATE TABLE IF NOT EXISTS room_members (
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (room_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_members ENABLE ROW LEVEL SECURITY;

-- Policies for rooms
CREATE POLICY "Users can view all public rooms"
  ON rooms
  FOR SELECT
  TO authenticated
  USING (NOT is_private OR created_by = auth.uid());

CREATE POLICY "Users can create rooms"
  ON rooms
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Room creators can update their rooms"
  ON rooms
  FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- Policies for messages
CREATE POLICY "Users can view messages in rooms they have access to"
  ON messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = messages.room_id 
      AND (NOT rooms.is_private OR rooms.created_by = auth.uid())
    )
  );

CREATE POLICY "Users can send messages to accessible rooms"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = messages.room_id 
      AND (NOT rooms.is_private OR rooms.created_by = auth.uid())
    )
  );

CREATE POLICY "Users can delete their own messages"
  ON messages
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Policies for room_members
CREATE POLICY "Users can view room members"
  ON room_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = room_members.room_id 
      AND (NOT rooms.is_private OR rooms.created_by = auth.uid())
    )
  );

CREATE POLICY "Users can join rooms"
  ON room_members
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_messages_room_id ON messages(room_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_room_members_room_id ON room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_rooms_created_at ON rooms(created_at);