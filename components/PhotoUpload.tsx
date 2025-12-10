import React, { useRef, useState, useEffect } from 'react';
import { Upload, Image as ImageIcon, Camera, X } from 'lucide-react';
import { Button } from './Button';
import { Tooltip } from './Tooltip';

interface PhotoUploadProps {
  onImageSelected: (base64: string) => void;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({ onImageSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (isCameraOpen && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [isCameraOpen, stream]);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const startCamera = async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      setIsCameraOpen(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setCameraError("Could not access camera. Please ensure you have granted camera permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        stopCamera();
        onImageSelected(dataUrl);
      }
    }
  };

  if (isCameraOpen) {
    return (
       <div className="w-full max-w-2xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-black shadow-lg aspect-video sm:aspect-[4/3] flex flex-col items-center justify-center">
             <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="absolute inset-0 w-full h-full object-cover"
             />
             <canvas ref={canvasRef} className="hidden" />
             
             {/* Overlay for framing guidance */}
             <div className="absolute inset-0 pointer-events-none border-[1px] border-white/30 m-8 rounded-lg"></div>

             <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-8 z-10">
                <Tooltip content="Cancel camera">
                  <button 
                    onClick={stopCamera} 
                    className="p-3 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors text-white"
                    title="Cancel"
                  >
                     <X className="w-6 h-6" />
                  </button>
                </Tooltip>
                
                <Tooltip content="Capture photo">
                  <button 
                    onClick={capturePhoto} 
                    className="w-16 h-16 rounded-full bg-white border-4 border-white/50 flex items-center justify-center hover:scale-105 transition-transform active:scale-95"
                    title="Take Photo"
                  >
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-black/10"></div>
                  </button>
                </Tooltip>
                
                <div className="w-12"></div> {/* Spacer to help center the shutter button visually relative to cancel */}
             </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        className={`relative group cursor-pointer rounded-3xl border-3 border-dashed transition-all duration-300 ease-in-out p-12 text-center overflow-hidden
        ${isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-slate-300 hover:border-primary hover:bg-slate-50'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="relative z-10 flex flex-col items-center justify-center space-y-6">
           <div className={`p-6 rounded-full transition-colors duration-300 ${isDragging ? 'bg-primary/20 text-primary' : 'bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary'}`}>
             <Upload className="w-10 h-10" />
           </div>
           
           <div className="space-y-2">
             <h3 className="text-xl font-semibold text-slate-800">
               Upload a room photo
             </h3>
             <p className="text-slate-500 max-w-xs mx-auto">
               Drag and drop your image here, choose a file, or take a photo
             </p>
           </div>
           
           {cameraError && (
             <p className="text-red-500 text-sm max-w-xs mx-auto bg-red-50 p-2 rounded">{cameraError}</p>
           )}

           <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Tooltip content="Upload from your device">
                <Button variant="outline" className="rounded-full px-6" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Select File
                </Button>
              </Tooltip>
              
              <Tooltip content="Use your camera">
                <Button variant="primary" className="rounded-full px-6" onClick={(e) => { e.stopPropagation(); startCamera(); }}>
                  <Camera className="w-4 h-4 mr-2" />
                  Take Photo
                </Button>
              </Tooltip>
           </div>
        </div>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*"
          onChange={handleChange}
        />
      </div>
    </div>
  );
};
