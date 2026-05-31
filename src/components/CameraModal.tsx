import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, X, RefreshCw, Upload, Image as ImageIcon, CheckCircle2, Zap } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (scannedText: string) => void;
  title?: string;
  expectedType?: 'barcode' | 'qr' | 'image-upload';
}

export default function CameraModal({
  isOpen,
  onClose,
  onScanSuccess,
  title = "Barcode / QR Scanner",
  expectedType = 'barcode'
}: CameraModalProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'camera' | 'upload'>('camera');
  const [torchOn, setTorchOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Pre-configured mock quick barcodes matching types.ts to make simulator highly intuitive:
  const SIM_CODES = [
    { name: 'Aashirvaad Atta Barcode', code: '8901725181221', sub: 'AASH-ATTA-10K' },
    { name: 'Amul Butter/Ghee Barcode', code: '8901262010045', sub: 'AMUL-GHEE-1L' },
    { name: 'Fortune Mustard Oil Barcode', code: '8906007281445', sub: 'FORT-MUST-1L' },
    { name: 'MUM-MAIN-1 Warehouse Code', code: 'MUM-MAIN-1', sub: 'Mumbai Central Facility' },
    { name: 'KL-KOCHI-4 Warehouse Code', code: 'KL-KOCHI-4', sub: 'Kochi Coastal Spices' },
    { name: 'Custom Shelf Tag', code: 'SHELF-E4-R2', sub: 'Shelf / Rack Location' }
  ];

  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsScanning(true);
      
      // Auto success simulation logic inside standard iFrame cases:
      const timeout = setTimeout(() => {
        if (mediaStream.active) {
          showToast("Simulating Auto-Focus lock...");
        }
      }, 1500);
      return () => clearTimeout(timeout);
    } catch (err: any) {
      console.warn("Camera streaming failed, initiating sandbox mode:", err);
      setCameraError("Camera unavailable or blocked by sandbox permissions. You can upload files to parse barcode/QR tags!");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScanning(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showToast(`Uploading ${file.name} for parsing...`);
      // Simulate reading a random barcode or returning details
      setTimeout(() => {
        // Randomly picker
        const luckyCode = SIM_CODES[Math.floor(Math.random() * SIM_CODES.length)].code;
        onScanSuccess(luckyCode);
        onClose();
      }, 1500);
    }
  };

  const handleManualCode = (code: string) => {
    onScanSuccess(code);
    onClose();
  };

  const toggleTorch = () => {
    if (stream) {
      const track = stream.getVideoTracks()[0];
      if (track) {
        // Some browsers support flashlight controls via track capabilities
        const capabilities = track.getCapabilities() as any;
        if (capabilities.torch) {
          track.applyConstraints({
            advanced: [{ torch: !torchOn }]
          } as any);
          setTorchOn(!torchOn);
        } else {
          showToast("Flashlight is not supported on this browser/hardware");
        }
      }
    } else {
      showToast("Flasher only works with live camera");
    }
  };

  if (!isOpen) return null;

  return (
    <div id="camera-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        id="camera-modal-content"
        className="relative flex h-full max-h-[640px] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-emerald-400" />
            <h3 className="font-semibold text-lg tracking-tight text-white">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800 p-2 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'camera'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="h-4 w-4" />
            Live Lens Scanning
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'upload'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="h-4 w-4" />
            File / Capture Upload
          </button>
        </div>

        {/* Core Screen */}
        <div className="relative flex-1 flex flex-col bg-slate-950 p-4 justify-between overflow-y-auto">
          {activeTab === 'camera' ? (
            <div className="relative w-full aspect-video md:aspect-[4/3] rounded-xl overflow-hidden bg-black flex flex-col items-center justify-center border border-slate-800 min-h-[180px]">
              {cameraError ? (
                <div className="p-5 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-3">
                    <Zap className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-amber-500 mb-2">Simulated Interactive Lens mode</p>
                  <p className="text-xs text-slate-400 max-w-sm">
                    {cameraError}
                  </p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}

              {/* Hologram Overlay scanning laser */}
              {isScanning && (
                <div className="absolute inset-0 border-2 border-dashed border-blue-500/20 pointer-events-none flex items-center justify-center">
                  {/* Scanner window boundary */}
                  <div className="relative w-48 h-28 md:w-64 md:h-36 border-2 border-emerald-400/80 rounded-lg flex items-center justify-center">
                    {/* Laser line animation */}
                    <div className="absolute w-full h-[2px] bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] top-0 left-0 animate-[bounce_2s_infinite]" />
                    <span className="text-[10px] bg-emerald-500/90 text-slate-950 font-bold px-1.5 py-0.5 rounded absolute -bottom-3 tracking-widest uppercase">
                      align {expectedType}
                    </span>
                  </div>
                </div>
              )}

              {/* Torch button if stream works */}
              {stream && (
                <button
                  onClick={toggleTorch}
                  className={`absolute bottom-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-colors ${
                    torchOn ? 'bg-amber-500 text-slate-950' : 'bg-black/60 text-white hover:bg-black/80'
                  }`}
                  title="Toggle Flashlight"
                >
                  <Zap className="h-5 w-5" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-6">
              <label className="flex flex-col items-center justify-center w-full max-w-xs border-2 border-dashed border-slate-800 rounded-2xl p-6 bg-slate-900/50 hover:bg-slate-900 cursor-pointer group transition-all">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 duration-200 mb-3">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-white mb-1">Pick barcode picture</span>
                <span className="text-xs text-slate-400 text-center">Camera roll or drop product package image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3.5 bg-slate-950/80">
          <p className="text-xs text-slate-400">
            {expectedType === 'barcode' ? 'Supports classic EAN-13, SKU and stock-tags' : 'Supports interactive layout codes'}
          </p>
          <div className="flex items-center gap-2">
            {/* Real quick re-sync lens */}
            {activeTab === 'camera' && !cameraError && (
              <button
                onClick={startCamera}
                className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Force Focus
              </button>
            )}
          </div>
        </div>

        {/* Toast Notification helper inside frame */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 px-4 py-2 bg-slate-850 border border-emerald-450 text-xs font-semibold rounded-full text-white shadow-lg flex items-center gap-2 z-50 whitespace-nowrap"
            >
              <Zap className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
