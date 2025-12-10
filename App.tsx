import React, { useState } from 'react';
import { PhotoUpload } from './components/PhotoUpload';
import { AnalysisView } from './components/AnalysisView';
import { ChatWidget } from './components/ChatWidget';
import { analyzeRoomImage } from './services/geminiService';
import { RoomAnalysis } from './types';
import { Sparkles, LayoutDashboard, Menu, X, Github, ArrowLeft } from 'lucide-react';
import { Button } from './components/Button';

function App() {
  const [currentView, setCurrentView] = useState<'upload' | 'analysis'>('upload');
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RoomAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = async (base64: string) => {
    setImage(base64);
    setIsAnalyzing(true);
    setError(null);
    try {
      // Small delay to allow UI to update to loading state
      setTimeout(async () => {
         try {
            const result = await analyzeRoomImage(base64.split(',')[1]); // Remove data URL prefix for API
            setAnalysis(result);
            setCurrentView('analysis');
         } catch (e) {
            setError("Could not analyze the image. Please try again.");
            console.error(e);
         } finally {
            setIsAnalyzing(false);
         }
      }, 100);
    } catch (e) {
      setIsAnalyzing(false);
      setError("An unexpected error occurred.");
    }
  };

  const handleReset = () => {
    setImage(null);
    setAnalysis(null);
    setCurrentView('upload');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <div className="bg-primary text-white p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Declutter<span className="text-primary">AI</span></span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">How it Works</a>
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">About</a>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {isAnalyzing ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fadeIn">
            <div className="relative mb-8">
              <div className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-primary animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <Sparkles className="w-8 h-8 text-primary animate-pulse" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing your space...</h2>
            <p className="text-slate-500 max-w-md">Our AI is identifying clutter, categorizing items, and generating a personalized organization plan.</p>
          </div>
        ) : currentView === 'upload' ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
                Turn Chaos into <span className="text-primary relative">Calm
                  <svg className="absolute w-full h-3 -bottom-1 left-0 text-primary/20" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                  </svg>
                </span>
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed">
                Upload a photo of your messy room. Our AI will analyze it and provide a personalized decluttering plan, storage suggestions, and moral support.
              </p>
            </div>
            
            <PhotoUpload onImageSelected={handleImageSelected} />
            
            {error && (
               <div className="mt-8 p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 flex items-center gap-2">
                 <X className="w-4 h-4" /> {error}
               </div>
            )}

            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left w-full">
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-2">Instant Analysis</h3>
                <p className="text-slate-600 text-sm">Get a detailed breakdown of clutter types and problem areas in seconds.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                 <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                  <Menu className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-2">Actionable Steps</h3>
                <p className="text-slate-600 text-sm">Receive a step-by-step checklist tailored specifically to your room's needs.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                 <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-2">AI Assistant</h3>
                <p className="text-slate-600 text-sm">Chat with our AI organizer to get specific advice on storage products and layout.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 p-4 sm:p-6 lg:p-8 animate-fadeIn h-[calc(100vh-4rem)] overflow-hidden">
             <div className="max-w-7xl mx-auto w-full h-full flex flex-col gap-6">
                <div className="flex items-center justify-between flex-shrink-0">
                  <Button variant="ghost" onClick={handleReset} className="pl-0 hover:bg-transparent hover:text-primary">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Upload another photo
                  </Button>
                  <h2 className="text-lg font-semibold text-slate-800 hidden md:block">Analysis Results</h2>
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
                  {/* Left Column: Analysis Visuals & Text */}
                  <div className="lg:col-span-7 h-full flex flex-col min-h-0">
                     {analysis && image && <AnalysisView analysis={analysis} image={image} />}
                  </div>

                  {/* Right Column: Chat */}
                  <div className="lg:col-span-5 h-full min-h-0">
                     {image && <ChatWidget imageContext={image.split(',')[1]} />}
                  </div>
                </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
