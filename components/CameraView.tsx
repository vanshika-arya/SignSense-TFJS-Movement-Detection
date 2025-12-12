import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { initializeHandLandmarker, predictGesture } from '../services/gestureService';
import { HandLandmarks, DetectedGesture, AppMode } from '../types';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';

interface CameraViewProps {
  onGestureDetected: (gesture: DetectedGesture) => void;
  isActive: boolean;
  mode: AppMode;
}

const CameraView: React.FC<CameraViewProps> = ({ onGestureDetected, isActive, mode }) => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>();

  const [fps, setFps] = useState(0);

  // Initialize MediaPipe
  useEffect(() => {
    const init = async () => {
      try {
        await initializeHandLandmarker();
        setIsLoading(false);
      } catch (error) {
        console.error("Failed to load MediaPipe:", error);
      }
    };
    init();
  }, []);

  const drawLandmarks = (ctx: CanvasRenderingContext2D, landmarks: HandLandmarks[]) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    landmarks.forEach((hand) => {
      // Draw Connections
      const connections = [[0,1],[1,2],[2,3],[3,4], [0,5],[5,6],[6,7],[7,8], [0,9],[9,10],[10,11],[11,12], [0,13],[13,14],[14,15],[15,16], [0,17],[17,18],[18,19],[19,20], [5,9],[9,13],[13,17]];
      
      ctx.strokeStyle = '#4ade80'; // Neon Green
      ctx.lineWidth = 2;
      
      connections.forEach(([i, j]) => {
        const p1 = hand[i];
        const p2 = hand[j];
        ctx.beginPath();
        ctx.moveTo(p1.x * ctx.canvas.width, p1.y * ctx.canvas.height);
        ctx.lineTo(p2.x * ctx.canvas.width, p2.y * ctx.canvas.height);
        ctx.stroke();
      });

      // Draw Points
      ctx.fillStyle = '#facc15'; // Yellow accents
      hand.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x * ctx.canvas.width, p.y * ctx.canvas.height, 4, 0, 2 * Math.PI);
        ctx.fill();
      });
    });
  };

  const predict = useCallback(async () => {
    if (
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4 &&
      !isLoading
    ) {
      const video = webcamRef.current.video;
      const { videoWidth, videoHeight } = video;

      // Ensure canvas matches video
      if (canvasRef.current) {
        canvasRef.current.width = videoWidth;
        canvasRef.current.height = videoHeight;
        
        const startTimeMs = performance.now();
        if (lastVideoTimeRef.current !== video.currentTime) {
          lastVideoTimeRef.current = video.currentTime;
          
          const landmarker = await initializeHandLandmarker();
          const results = landmarker.detectForVideo(video, startTimeMs);

          const ctx = canvasRef.current.getContext('2d');
          if (ctx && results.landmarks) {
            drawLandmarks(ctx, results.landmarks);
            
            // Core Logic: Predict Gesture
            const gesture = predictGesture(results.landmarks, results.handednesses);
            if (gesture) {
              onGestureDetected(gesture);
            }
          }
        }
      }
      // Simple FPS Counter
      setFps(Math.round(1000 / (performance.now() - (lastVideoTimeRef.current || performance.now())) * 60)); // Rough estimate
    }
    
    if (isActive && cameraEnabled) {
      requestRef.current = requestAnimationFrame(predict);
    }
  }, [isActive, isLoading, cameraEnabled, onGestureDetected]);

  useEffect(() => {
    if (isActive && cameraEnabled) {
      requestRef.current = requestAnimationFrame(predict);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isActive, cameraEnabled, predict]);

  return (
    <div className="relative w-full h-full bg-black rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
      {cameraEnabled ? (
        <>
          <Webcam
            ref={webcamRef}
            audio={false}
            className="w-full h-full object-cover mirror-x" // mirror-x custom class or style usually needed
            style={{ transform: 'scaleX(-1)' }}
            videoConstraints={{ facingMode: "user" }}
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            style={{ transform: 'scaleX(-1)' }}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full text-slate-500">
          <CameraOff size={64} className="mb-4" />
          <p>Camera Paused</p>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
          <RefreshCw className="animate-spin text-green-400 mb-2" size={48} />
          <p className="text-green-400 font-mono">Initializing Neural Network...</p>
        </div>
      )}

      {/* Controls Overlay */}
      <div className="absolute bottom-4 right-4 flex gap-2 z-10">
        <button
          onClick={() => setCameraEnabled(!cameraEnabled)}
          className={`p-3 rounded-full backdrop-blur-md transition-all ${
            cameraEnabled ? 'bg-green-500/20 text-green-400 border border-green-500/50 hover:bg-green-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/40'
          }`}
        >
          {cameraEnabled ? <Camera size={24} /> : <CameraOff size={24} />}
        </button>
      </div>

      {/* Mode Indicator */}
      <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur rounded-full border border-white/10 text-xs font-mono text-white/70">
        MODE: <span className="text-green-400 font-bold">{mode}</span>
      </div>
    </div>
  );
};

export default CameraView;