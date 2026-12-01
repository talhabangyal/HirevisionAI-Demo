'use client';

import { useState, useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';

export default function SetupHardwareCheck({ onBack, onNext }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);

  const [cameraOk, setCameraOk] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);
  const [videoDevices, setVideoDevices] = useState([]);
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [selectedAudioId, setSelectedAudioId] = useState('');

  const stopMedia = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startHardwareCheck = async (videoId = '', audioId = '') => {
    stopMedia();
    setChecking(true);
    setError('');
    setCameraOk(false);
    setMicOk(false);

    try {
      const constraints = {
        video: videoId ? { deviceId: { exact: videoId } } : { width: 1280, height: 720, facingMode: 'user' },
        audio: audioId ? { deviceId: { exact: audioId } } : true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const vTracks = stream.getVideoTracks();
      const aTracks = stream.getAudioTracks();
      setCameraOk(vTracks.length > 0 && vTracks[0].readyState === 'live');
      setMicOk(aTracks.length > 0 && aTracks[0].readyState === 'live');

      // Enumerate devices for switcher
      const devices = await navigator.mediaDevices.enumerateDevices();
      const vList = devices.filter((d) => d.kind === 'videoinput');
      const aList = devices.filter((d) => d.kind === 'audioinput');
      setVideoDevices(vList);
      setAudioDevices(aList);
      if (!videoId && vList[0]) setSelectedVideoId(vList[0].deviceId);
      if (!audioId && aList[0]) setSelectedAudioId(aList[0].deviceId);

      // Real-time audio level meter
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass && aTracks.length > 0) {
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const buffer = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          analyser.getByteFrequencyData(buffer);
          const avg = buffer.reduce((sum, val) => sum + val, 0) / buffer.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }
    } catch (err) {
      setError(
        err?.message ||
          'Camera and microphone permissions are required. Please allow access in your browser settings and retry.'
      );
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    startHardwareCheck();
    return () => stopMedia();
  }, []);

  const handleProceed = () => {
    stopMedia();
    onNext({ videoDeviceId: selectedVideoId, audioDeviceId: selectedAudioId });
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider">
            <span>Step 2 of 4 • Hardware Diagnostics</span>
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-2">
            Camera & Microphone Verification
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Confirm your webcam video feed is clear and speak aloud to verify microphone input signal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startHardwareCheck(selectedVideoId, selectedAudioId)}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Icon icon="solar:restart-bold" className="w-4 h-4" />
          <span>Re-test Devices</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-3">
          <Icon icon="solar:danger-triangle-bold" className="w-5 h-5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Camera Preview */}
        <div className="lg:col-span-7">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-200 shadow-inner flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            {checking && (
              <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center text-white text-xs gap-2">
                <Icon icon="solar:restart-bold" className="w-6 h-6 animate-spin text-[#FF5412]" />
                <span>Initializing camera & microphone...</span>
              </div>
            )}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 ${
                  cameraOk ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{cameraOk ? 'Camera Live' : 'Camera Offline'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Device Selectors & Mic Level Meter */}
        <div className="lg:col-span-5 space-y-5">
          {/* Status Badges */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className={`p-4 rounded-2xl border ${
                cameraOk
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <Icon
                icon={cameraOk ? 'solar:check-circle-bold' : 'solar:videocamera-bold'}
                className="w-5 h-5 mb-1.5"
              />
              <p className="text-xs font-bold">Webcam</p>
              <p className="text-[11px]">{cameraOk ? 'Verified Ready' : 'Not Detected'}</p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                micOk
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <Icon
                icon={micOk ? 'solar:check-circle-bold' : 'solar:microphone-3-bold'}
                className="w-5 h-5 mb-1.5"
              />
              <p className="text-xs font-bold">Microphone</p>
              <p className="text-[11px]">{micOk ? 'Verified Ready' : 'Not Detected'}</p>
            </div>
          </div>

          {/* Real-Time Audio Input Meter */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Icon icon="solar:soundwave-bold" className="w-4 h-4 text-[#1646E5]" />
                <span>Live Microphone Signal</span>
              </span>
              <span className="font-mono text-[11px] text-[#1646E5] font-bold">{micLevel}%</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1646E5] to-[#FF5412] transition-all duration-75"
                style={{ width: `${Math.max(4, micLevel)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Speak a short sentence ("Testing my microphone") to confirm audio input responds.
            </p>
          </div>

          {/* Device Dropdowns */}
          {videoDevices.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Camera Source</label>
              <select
                value={selectedVideoId}
                onChange={(e) => {
                  setSelectedVideoId(e.target.value);
                  startHardwareCheck(e.target.value, selectedAudioId);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
              >
                {videoDevices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {audioDevices.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Microphone Source</label>
              <select
                value={selectedAudioId}
                onChange={(e) => {
                  setSelectedAudioId(e.target.value);
                  startHardwareCheck(selectedVideoId, e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
              >
                {audioDevices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Microphone ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopMedia();
            onBack();
          }}
          className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer flex items-center gap-1.5"
        >
          <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={!cameraOk || !micOk}
          onClick={handleProceed}
          className="px-6 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <span>Next: ID Card & 360° Room Scan</span>
          <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
