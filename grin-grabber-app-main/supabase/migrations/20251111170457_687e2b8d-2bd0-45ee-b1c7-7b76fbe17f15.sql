-- Create storage bucket for captured images
INSERT INTO storage.buckets (id, name, public)
VALUES ('captured-images', 'captured-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for the captured images bucket
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'captured-images');

CREATE POLICY "Public Upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'captured-images');

CREATE POLICY "Public Delete"
ON storage.objects FOR DELETE
USING (bucket_id = 'captured-images');

-- Create a table to track captured images metadata
CREATE TABLE IF NOT EXISTS public.captured_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on captured_images table
ALTER TABLE public.captured_images ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public read access"
ON public.captured_images FOR SELECT
USING (true);

-- Allow public insert
CREATE POLICY "Public insert access"
ON public.captured_images FOR INSERT
WITH CHECK (true);

-- Allow public delete
CREATE POLICY "Public delete access"
ON public.captured_images FOR DELETE
USING (true);