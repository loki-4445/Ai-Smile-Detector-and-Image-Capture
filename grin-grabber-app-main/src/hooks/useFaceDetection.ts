import { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';

export const useFaceDetection = () => {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isSmiling, setIsSmiling] = useState(false);
  const detectionRef = useRef<number>();

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        console.log('Face detection models loaded successfully');
      } catch (error) {
        console.error('Error loading face detection models:', error);
      }
    };

    loadModels();

    return () => {
      if (detectionRef.current) {
        cancelAnimationFrame(detectionRef.current);
      }
    };
  }, []);

  const detectFaces = async (videoElement: HTMLVideoElement, canvasElement: HTMLCanvasElement) => {
    if (!modelsLoaded || !videoElement || videoElement.paused) return null;

    try {
      const detections = await faceapi
        .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (detections && detections.length > 0) {
        const displaySize = { width: videoElement.videoWidth, height: videoElement.videoHeight };
        faceapi.matchDimensions(canvasElement, displaySize);
        
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        canvasElement.getContext('2d')?.clearRect(0, 0, canvasElement.width, canvasElement.height);
        faceapi.draw.drawDetections(canvasElement, resizedDetections);
        faceapi.draw.drawFaceExpressions(canvasElement, resizedDetections);

        // Check for smile (happy expression)
        const expressions = detections[0].expressions;
        const smileScore = expressions.happy;
        const currentlySmiling = smileScore > 0.7;
        
        setIsSmiling(currentlySmiling);
        
        return currentlySmiling;
      } else {
        setIsSmiling(false);
      }
    } catch (error) {
      console.error('Error during face detection:', error);
    }

    return null;
  };

  return { modelsLoaded, detectFaces, isSmiling };
};
