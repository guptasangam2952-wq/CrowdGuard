import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, Play, Pause, Shield, Eye, Scan, Radio, Sparkles, Cpu, UserCheck } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { SimulatedCrowdDetector, RealWebcamDetector, drawDetections } from '../services/detector';
import { Detection } from '../types/detection';

export const VideoFeed: React.FC = () => {
  const { selectedLocation, selectedReading, updateFromWebcam } = useHub();
  const [feedMode, setFeedMode] = useState<'synthetic' | 'webcam'>('synthetic');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [detectionCount, setDetectionCount] = useState<number>(0);
  const [webcamScaleMode, setWebcamScaleMode] = useState<'direct' | 'venue'>('direct');
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isNeuralModelLoaded, setIsNeuralModelLoaded] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const syntheticCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const simDetectorRef = useRef<SimulatedCrowdDetector>(new SimulatedCrowdDetector(24));
  const realDetectorRef = useRef<RealWebcamDetector | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastSyncTimeRef = useRef<number>(0);

  // Initialize Real Neural Detector on mount
  useEffect(() => {
    if (!realDetectorRef.current) {
      realDetectorRef.current = new RealWebcamDetector();
      realDetectorRef.current.initModel().then(() => {
        setIsNeuralModelLoaded(true);
      });
    }
  }, []);

  // Sync simulated detector with live crowd count from SignalR
  useEffect(() => {
    if (selectedReading && feedMode === 'synthetic') {
      const count = Math.min(65, Math.max(6, Math.floor(selectedReading.crowdCount / 14)));
      simDetectorRef.current.setTargetCount(count);
    }
  }, [selectedReading, feedMode]);

  // Webcam Stream Management
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (feedMode === 'webcam') {
      navigator.mediaDevices
        ?.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
        })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(() => {});
          }
          setWebcamError(null);
        })
        .catch((err) => {
          console.warn('Webcam access error:', err);
          setWebcamError('Webcam unavailable or permission denied. Switched to CCTV Simulation.');
          setFeedMode('synthetic');
        });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const s = videoRef.current.srcObject as MediaStream;
        s.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [feedMode]);

  // Telemetry Sync Callback
  const syncWebcamToDashboard = useCallback(
    (count: number) => {
      const now = Date.now();
      // Throttle telemetry broadcasting to ~350ms for snappy real-time responsiveness
      if (now - lastSyncTimeRef.current > 350) {
        lastSyncTimeRef.current = now;
        updateFromWebcam(count, webcamScaleMode);
      }
    },
    [updateFromWebcam, webcamScaleMode]
  );

  // Main Render Loop (Synthetic CCTV Background / Live Webcam + Neural YOLO Overlay)
  useEffect(() => {
    const renderLoop = async () => {
      if (!isPlaying) {
        animationFrameRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      const overlayCanvas = overlayCanvasRef.current;
      const syntheticCanvas = syntheticCanvasRef.current;

      if (overlayCanvas) {
        const ctx = overlayCanvas.getContext('2d');
        const width = overlayCanvas.width || 640;
        const height = overlayCanvas.height || 360;

        let currentDetections: Detection[] = [];

        if (feedMode === 'synthetic' && syntheticCanvas) {
          // Draw Synthetic CCTV Concourse Background
          const sCtx = syntheticCanvas.getContext('2d');
          if (sCtx) {
            const grad = sCtx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, '#030712');
            grad.addColorStop(0.35, '#0f172a');
            grad.addColorStop(1, '#020617');
            sCtx.fillStyle = grad;
            sCtx.fillRect(0, 0, width, height);

            sCtx.strokeStyle = 'rgba(217, 70, 239, 0.25)';
            sCtx.lineWidth = 1.5;

            // Horizontal perspective lines
            for (let y = height * 0.35; y < height; y += (height - y) * 0.22 + 14) {
              sCtx.beginPath();
              sCtx.moveTo(0, y);
              sCtx.lineTo(width, y);
              sCtx.stroke();
            }

            // Vanishing point convergence lines
            const vpX = width * 0.5;
            const vpY = height * 0.22;
            for (let x = 0; x <= width; x += width / 8) {
              sCtx.beginPath();
              sCtx.moveTo(vpX, vpY);
              sCtx.lineTo(x, height);
              sCtx.stroke();
            }

            // Radar reticle
            sCtx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
            sCtx.beginPath();
            sCtx.arc(vpX, vpY, 40, 0, Math.PI * 2);
            sCtx.stroke();

            // Scanlines
            sCtx.fillStyle = 'rgba(255, 255, 255, 0.02)';
            for (let i = 0; i < height; i += 4) {
              sCtx.fillRect(0, i, width, 1);
            }
          }

          // Run simulated detection
          currentDetections = await simDetectorRef.current.detectFrame(syntheticCanvas || overlayCanvas);
        } else if (feedMode === 'webcam' && videoRef.current && realDetectorRef.current) {
          // Run Real Hybrid Neural & Optical Detection on Live Webcam
          currentDetections = await realDetectorRef.current.detectFrame(videoRef.current);
          syncWebcamToDashboard(currentDetections.length);
        }

        setDetectionCount(currentDetections.length);

        // Draw Bounding Boxes on Overlay Canvas
        if (ctx) {
          drawDetections(
            ctx,
            currentDetections,
            width,
            height,
            selectedReading?.riskLevel || 'NORMAL'
          );
        }
      }

      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, feedMode, selectedReading, syncWebcamToDashboard]);

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col h-full shadow-xl">
      {/* Header with Camera Title, Mode Selector, and Calibration Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-fuchsia-500/20 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-purple-500/20 border border-fuchsia-400/40 text-fuchsia-600 dark:text-fuchsia-300 shadow-sm">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2 tracking-wide">
              <span>LIVE CAMERA STREAM</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-500/15 dark:bg-red-500/30 text-red-700 dark:text-red-300 border border-red-500/30 dark:border-red-500/50 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                LIVE REC
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-fuchsia-200/80 truncate font-medium">
              {selectedLocation?.locationName || 'Camera Feed'} · {feedMode === 'webcam' ? 'Real-Time Neural Detection' : 'YOLOv8s-Crowd Simulation'}
            </p>
          </div>
        </div>

        {/* Stream Source Mode Selector & Scale Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {feedMode === 'webcam' && (
            <div className="flex items-center gap-1 bg-fuchsia-100 dark:bg-magenta-950/90 p-1 rounded-xl border border-fuchsia-200 dark:border-fuchsia-500/30 text-xs shadow-inner">
              <button
                onClick={() => setWebcamScaleMode('direct')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  webcamScaleMode === 'direct'
                    ? 'bg-fuchsia-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-fuchsia-300 hover:text-slate-900'
                }`}
                title="Direct 1:1 Headcount (1 person in webcam = 1 in telemetry)"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Direct 1:1 (Real Count)</span>
              </button>
              <button
                onClick={() => setWebcamScaleMode('venue')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  webcamScaleMode === 'venue'
                    ? 'bg-fuchsia-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-fuchsia-300 hover:text-slate-900'
                }`}
                title="Scale count to stadium capacity (1 person = 240 ppl, 3 people = High Alert, 4+ = Critical Surge)"
              >
                🏢 Scaled Venue (x200)
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-900/90 p-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs shadow-inner">
            <button
              onClick={() => setFeedMode('synthetic')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                feedMode === 'synthetic'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              CCTV AI Sim
            </button>
            <button
              onClick={() => setFeedMode('webcam')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                feedMode === 'webcam'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Webcam</span>
            </button>
          </div>
        </div>
      </div>

      {webcamError && (
        <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
          <span>⚠️ {webcamError}</span>
        </div>
      )}

      {/* Video / Canvas Viewport */}
      <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 dark:border-fuchsia-500/30 flex items-center justify-center group shadow-2xl">
        {/* Synthetic Canvas Background */}
        {feedMode === 'synthetic' && (
          <canvas
            ref={syntheticCanvasRef}
            width={640}
            height={360}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Live Webcam Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${feedMode === 'webcam' ? 'block' : 'hidden'}`}
        />

        {/* Real-time YOLO Bounding Box Canvas Overlay */}
        <canvas
          ref={overlayCanvasRef}
          width={640}
          height={360}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
        />

        {/* Tactical HUD Overlay Elements */}
        {/* Top Left Watermark */}
        <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs font-mono text-white flex items-center gap-2 shadow-lg">
          <Scan className="w-4 h-4 text-fuchsia-400" />
          <span className="font-bold">
            CAM-0{selectedLocation?.locationId || 1} · {feedMode === 'webcam' ? 'LIVE WEBCAM' : selectedLocation?.locationName.split('-')[0] || 'GATE'}
          </span>
        </div>

        {/* Top Right Live Real Detections Counter */}
        <div className="absolute top-3.5 right-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/20 text-xs font-mono text-emerald-300 flex items-center gap-2 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-extrabold tracking-wide">
            {detectionCount} {detectionCount === 1 ? 'PERSON' : 'PEOPLE'} IN FRAME
          </span>
        </div>

        {/* Bottom Left AI Model & FPS */}
        <div className="absolute bottom-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-[11px] font-mono text-slate-200 flex items-center gap-2 shadow-lg">
          {feedMode === 'webcam' ? (
            <>
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                Neural AI + Optical Head/Body Tracker · {isNeuralModelLoaded ? '⚡ Active' : '⚡ Initialized'}
              </span>
            </>
          ) : (
            <>
              <Shield className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>YOLOv8 + ByteTrack · 30 FPS · Confidence &gt; 0.80</span>
            </>
          )}
        </div>

        {/* Bottom Right Live Telemetry Sync Indicator */}
        {feedMode === 'webcam' && (
          <div className="absolute bottom-3.5 right-3.5 z-20 pointer-events-none bg-fuchsia-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-fuchsia-400/50 text-[11px] font-mono text-fuchsia-200 flex items-center gap-1.5 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 animate-spin" />
            <span>Telemetry: {detectionCount} {detectionCount === 1 ? 'Person' : 'People'}</span>
          </div>
        )}

        {/* Play / Pause Toggle Button */}
        <div className="absolute bottom-12 right-3.5 z-20 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="glass-button p-2.5 rounded-xl text-white hover:text-fuchsia-400 transition-all shadow-lg"
            title={isPlaying ? 'Pause Vision Feed' : 'Resume Vision Feed'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-3.5 flex items-center justify-between text-xs text-slate-600 dark:text-fuchsia-200/80 px-1 font-medium">
        <span className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400 animate-pulse" />
          <span>
            {feedMode === 'webcam'
              ? `Real-Time Webcam Detection · Actively streaming ${detectionCount} ${detectionCount === 1 ? 'person' : 'people'} to telemetry & graph!`
              : 'Simulated CCTV Edge Stream · YOLOv8s-Crowd Inference'}
          </span>
        </span>
        <span className="font-mono text-slate-700 dark:text-fuchsia-300 bg-fuchsia-100 dark:bg-magenta-950/80 px-2 py-0.5 rounded border border-fuchsia-200 dark:border-fuchsia-500/30">
          Latency: ~12ms
        </span>
      </div>
    </div>
  );
};
