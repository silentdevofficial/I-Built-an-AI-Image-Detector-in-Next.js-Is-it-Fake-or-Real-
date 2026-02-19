"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIScanner() {
  const [image, setImage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      setResult(null);
      startScan(file);
    }
  };

  const startScan = async (file, retries = 3) => {
    setScanning(true);

    try {

      const formData = new FormData();
      formData.append("file", file);

      
      const response = await fetch("/api/scan", {
        method: "POST",
        body: formData,
      });

      const resultData = await response.json();

    
      if (resultData.error && resultData.error.includes("loading")) {
        if (retries > 0) {
          console.log(`Model loading... retrying in 5 seconds. Retries left: ${retries - 1}`);
          setTimeout(() => startScan(file, retries - 1), 5000);
          return; 
        } else {
          throw new Error("Model took too long to load.");
        }
      }


      if (Array.isArray(resultData) && resultData.length > 0) {

        const aiScore = resultData.find(item => item.label === 'artificial')?.score || 0;
        const percentage = (aiScore * 100).toFixed(1);

        setScanning(false);
        setResult({
          probability: percentage,
          status: percentage > 50 ? "AI GENERATED" : "REAL IMAGE",
          detail: percentage > 50 ? "Synthetic patterns detected in pixels." : "Natural photographic elements confirmed."
        });
      } else {
        throw new Error(resultData.error || "Invalid API response");
      }

    } catch (error) {
      console.error("Scanning Error:", error);
      setScanning(false);
      setResult({
        probability: 0,
        status: "SCAN FAILED",
        detail: "Please check your network connection or try again."
      });
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Background Glow */}
      <div className="fixed top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-black to-black -z-10" />

      <h1 className="text-2xl font-black tracking-[0.3em] mb-12 text-cyan-500">
        DEEP-SCAN v1.0
      </h1>

      <div className="relative w-full max-w-[400px] aspect-[3/4] bg-zinc-950 rounded-[40px] border border-zinc-800 shadow-2xl overflow-hidden group">
        {!image ? (
          <label className="flex flex-col items-center justify-center h-full cursor-pointer hover:bg-zinc-900 transition-all">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4 border border-zinc-700">
              <span className="text-2xl">+</span>
            </div>
            <p className="text-zinc-500 font-medium tracking-wider">DROP IMAGE TO SCAN</p>
            <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
          </label>
        ) : (
          <div className="relative h-full w-full">
            <img src={image} className="h-full w-full object-cover" alt="Preview" />
            
            {/* Scanning Laser Line */}
            <AnimatePresence>
              {scanning && (
                <motion.div
                  initial={{ top: "-5%" }}
                  animate={{ top: "105%" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 w-full h-1 bg-cyan-400 shadow-[0_0_20px_#22d3ee] z-10"
                />
              )}
            </AnimatePresence>
            
            <div className="absolute inset-0 bg-black/20" />
          </div>
        )}
      </div>

      {/* Result Section */}
      <div className="h-24 mt-8 flex flex-col items-center justify-center">
        {scanning && (
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-cyan-400 font-mono tracking-widest text-center"
          >
            ANALYZING PIXELS WITH AI...
          </motion.p>
        )}

        {result && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            className="text-center"
          >
            <p className={`text-3xl font-black ${result.probability > 50 ? 'text-red-500' : 'text-green-500'}`}>
              {result.probability}% {result.status}
            </p>
            <p className="text-zinc-500 text-sm mt-2 max-w-[300px]">{result.detail}</p>
          </motion.div>
        )}
      </div>

      {/* Reset Button */}
      {image && !scanning && (
        <button 
          onClick={() => setImage(null)}
          className="mt-6 text-zinc-600 hover:text-white transition-colors text-xs tracking-widest uppercase"
        >
          Scan New File
        </button>
      )}
    </main>
  );
}