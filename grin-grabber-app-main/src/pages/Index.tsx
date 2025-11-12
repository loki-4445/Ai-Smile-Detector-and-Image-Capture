import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, CameraOff, Sparkles } from 'lucide-react';
import { useCamera } from '@/hooks/useCamera';
import { useFaceDetection } from '@/hooks/useFaceDetection';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

const Index = () => {
  const { videoRef, isCameraActive, startCamera, stopCamera, captureImage } = useCamera();
  const { modelsLoaded, detectFaces, isSmiling } = useFaceDetection();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionIntervalRef = useRef<number>();
  const lastCaptureTimeRef = useRef<number>(0);
  const [captureCount, setCaptureCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (isCameraActive && modelsLoaded && videoRef.current && canvasRef.current) {
      const detect = async () => {
        const smiled = await detectFaces(videoRef.current!, canvasRef.current!);
        
        // Auto-capture when smile detected (with 3 second cooldown)
        if (smiled) {
          const now = Date.now();
          if (now - lastCaptureTimeRef.current > 3000) {
            lastCaptureTimeRef.current = now;
            await handleCapture();
          }
        }
        
        detectionIntervalRef.current = requestAnimationFrame(detect);
      };
      
      detect();
    }

    return () => {
      if (detectionIntervalRef.current) {
        cancelAnimationFrame(detectionIntervalRef.current);
      }
    };
  }, [isCameraActive, modelsLoaded]);

  const handleCapture = async () => {
    const imageData = captureImage();
    if (!imageData) return;

    try {
      // Convert base64 to blob
      const response = await fetch(imageData);
      const blob = await response.blob();
      
      const fileName = `smile_${Date.now()}.jpg`;
      const filePath = `${fileName}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('captured-images')
        .upload(filePath, blob);

      if (uploadError) throw uploadError;

      // Save metadata
      const { error: dbError } = await supabase
        .from('captured_images')
        .insert({ file_path: filePath });

      if (dbError) throw dbError;

      setCaptureCount(prev => prev + 1);
      toast({
        title: "📸 Smile captured!",
        description: "Your beautiful smile has been saved to the gallery.",
      });
    } catch (error) {
      console.error('Error saving image:', error);
      toast({
        title: "Error",
        description: "Failed to save image. Please try again.",
        variant: "destructive",
      });
    }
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

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Smile Detection & Auto Capture
          </h2>
          <p className="text-muted-foreground text-lg">
            {!isCameraActive 
              ? "Start the camera and let AI detect your smile!" 
              : modelsLoaded 
                ? "😊 Smile to auto-capture a photo!" 
                : "Loading AI models..."}
          </p>
        </div>

        <Card className="max-w-4xl mx-auto p-6 shadow-2xl border-2 border-primary/20">
          <div className="relative">
            {/* Video Feed */}
            <div className="relative rounded-lg overflow-hidden bg-muted aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full"
              />
              
              {!isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted">
                  <Camera className="h-24 w-24 text-muted-foreground/20" />
                </div>
              )}

              {/* Smile Indicator */}
              {isCameraActive && modelsLoaded && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Sparkles className={`h-5 w-5 ${isSmiling ? 'text-secondary animate-pulse' : 'text-muted-foreground'}`} />
                  <span className="font-medium">
                    {isSmiling ? '😄 Smiling!' : '😐 No smile'}
                  </span>
                </div>
              )}

              {/* Capture Count */}
              {captureCount > 0 && (
                <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-4 py-2 rounded-full font-bold">
                  {captureCount} {captureCount === 1 ? 'smile' : 'smiles'} captured!
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="mt-6 flex justify-center gap-4">
              {!isCameraActive ? (
                <Button
                  onClick={startCamera}
                  size="lg"
                  className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                >
                  <Camera className="h-5 w-5" />
                  Start Camera
                </Button>
              ) : (
                <>
                  <Button
                    onClick={stopCamera}
                    size="lg"
                    variant="destructive"
                    className="gap-2"
                  >
                    <CameraOff className="h-5 w-5" />
                    Stop Camera
                  </Button>
                  <Button
                    onClick={handleCapture}
                    size="lg"
                    className="gap-2 bg-gradient-to-r from-secondary to-accent hover:opacity-90"
                  >
                    <Sparkles className="h-5 w-5" />
                    Manual Capture
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-8">
          <Card className="p-6 border-primary/20">
            <h3 className="font-bold text-lg mb-2 text-primary">🤖 AI Powered</h3>
            <p className="text-sm text-muted-foreground">
              Real-time face detection using advanced AI models
            </p>
          </Card>
          <Card className="p-6 border-secondary/20">
            <h3 className="font-bold text-lg mb-2 text-secondary">📸 Auto Capture</h3>
            <p className="text-sm text-muted-foreground">
              Automatically captures when you smile
            </p>
          </Card>
          <Card className="p-6 border-accent/20">
            <h3 className="font-bold text-lg mb-2 text-accent">🖼️ Gallery</h3>
            <p className="text-sm text-muted-foreground">
              View and manage all your captured smiles
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
