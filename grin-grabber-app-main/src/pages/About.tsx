import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, ArrowLeft, Sparkles, Brain, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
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

      {/* About Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            About Grin Grabber
          </h2>
        </div>

        <Card className="p-8 mb-8 border-2 border-primary/20">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
            <h3 className="text-2xl font-bold">Project Overview</h3>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Grin Grabber is an intelligent smile detection and auto-capture application that uses
            cutting-edge AI technology to detect when you smile and automatically captures your
            happiest moments. Built with modern web technologies, it runs entirely in your browser
            with real-time face and expression detection.
          </p>
        </Card>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 border-2 border-primary/20">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="h-6 w-6 text-primary" />
              <h3 className="text-xl font-bold">AI Technology</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Real-time face detection</li>
              <li>• Expression analysis</li>
              <li>• Smile recognition AI</li>
              <li>• Browser-based processing</li>
            </ul>
          </Card>

          <Card className="p-6 border-2 border-secondary/20">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="h-6 w-6 text-secondary" />
              <h3 className="text-xl font-bold">Features</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Automatic smile capture</li>
              <li>• Manual capture option</li>
              <li>• Image gallery management</li>
              <li>• Secure cloud storage</li>
            </ul>
          </Card>
        </div>

        <Card className="p-8 border-2 border-accent/20">
          <h3 className="text-2xl font-bold mb-4">Technologies Used</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2 text-primary">Frontend</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• React & TypeScript</li>
                <li>• Tailwind CSS</li>
                <li>• Face-API.js</li>
                <li>• WebRTC Camera API</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-secondary">Backend</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Lovable Cloud</li>
                <li>• Cloud Storage</li>
                <li>• PostgreSQL Database</li>
                <li>• Real-time Updates</li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="text-center mt-8">
          <Link to="/">
            <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
              Start Capturing Smiles
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
