import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Camera, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

interface CapturedImage {
  id: string;
  file_path: string;
  created_at: string;
}

const Gallery = () => {
  const [images, setImages] = useState<CapturedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const { data, error } = await supabase
        .from('captured_images')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error('Error fetching images:', error);
      toast({
        title: "Error",
        description: "Failed to load images.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (id: string, filePath: string) => {
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('captured-images')
        .remove([filePath]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('captured_images')
        .delete()
        .eq('id', id);

      if (dbError) throw dbError;

      setImages(images.filter((img) => img.id !== id));
      toast({
        title: "Image deleted",
        description: "Image removed from gallery.",
      });
    } catch (error) {
      console.error('Error deleting image:', error);
      toast({
        title: "Error",
        description: "Failed to delete image.",
        variant: "destructive",
      });
    }
  };

  const getImageUrl = (filePath: string) => {
    const { data } = supabase.storage
      .from('captured-images')
      .getPublicUrl(filePath);
    return data.publicUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/10">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm bg-background/80">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Grin Grabber
              </h1>
            </div>
            <div className="flex gap-4">
              <Link to="/">
                <Button variant="ghost">Home</Button>
              </Link>
              <Link to="/gallery">
                <Button variant="ghost">Gallery</Button>
              </Link>
              <Link to="/about">
                <Button variant="ghost">About</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Gallery Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Smile Gallery
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading gallery...</p>
          </div>
        ) : images.length === 0 ? (
          <Card className="p-12 text-center">
            <Camera className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No smiles captured yet!</h3>
            <p className="text-muted-foreground mb-6">
              Start capturing your beautiful smiles on the home page.
            </p>
            <Link to="/">
              <Button className="bg-gradient-to-r from-primary to-accent">
                Start Capturing
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((image) => (
              <Card key={image.id} className="overflow-hidden group relative border-2 border-primary/20 hover:border-primary/40 transition-all">
                <img
                  src={getImageUrl(image.file_path)}
                  alt="Captured smile"
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    onClick={() => deleteImage(image.id, image.file_path)}
                    variant="destructive"
                    size="icon"
                    className="rounded-full"
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
                <div className="p-3 bg-card">
                  <p className="text-xs text-muted-foreground">
                    {new Date(image.created_at).toLocaleString()}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}

        {images.length > 0 && (
          <div className="text-center mt-8">
            <p className="text-muted-foreground">
              Total smiles captured: <span className="font-bold text-primary">{images.length}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
