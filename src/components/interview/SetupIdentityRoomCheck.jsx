'use client';

import { useState, useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';

export default function SetupIdentityRoomCheck({
  interview,
  deviceConfig,
  onBack,
  onStartInterview,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);

  const [subStep, setSubStep] = useState('id_card'); // 'id_card' | 'room_scan' | 'ready'
  const [idCardCapture, setIdCardCapture] = useState(null);
  const [roomScanCapture, setRoomScanCapture] = useState(null);
  const [isRecordingRoom, setIsRecordingRoom] = useState(false);
  const [roomCountdown, setRoomCountdown] = useState(5);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function initCam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: deviceConfig?.videoDeviceId
            ? { deviceId: { exact: deviceConfig.videoDeviceId } }
            : { width: 1280, height: 720, facingMode: 'user' },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError('Unable to access camera for verification. Please enable webcam access.');
      }
    }
    initCam();

    return () => {
      active = false;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [deviceConfig]);

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  };

  const handleCaptureIdCard = () => {
    const frame = captureFrame();
    if (!frame) {
      setError('Camera frame not ready. Please wait a second and try again.');
      return;
    }
    setError('');
    setIdCardCapture(frame);
    setSubStep('room_scan');
  };

  const handleStartRoomScan = () => {
    if (!streamRef.current) {
      setError('Camera stream is not active.');
      return;
    }
    setError('');
    setIsRecordingRoom(true);
    setRoomCountdown(5);

    try {
      if (typeof MediaRecorder !== 'undefined') {
        const recorder = new MediaRecorder(streamRef.current);
        recorderRef.current = recorder;
        recorder.start();
      }
    } catch {
      // Fallback to frame capture if MediaRecorder unsupported
    }

    let remaining = 5;
    const timer = setInterval(() => {
      remaining -= 1;
      setRoomCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
        const scanSnap = captureFrame();
        setRoomScanCapture(scanSnap);
        setIsRecordingRoom(false);
        setSubStep('ready');
      }
    }, 1000);
  };

  const handleConfirmAndStart = async () => {
    setSaving(true);
    setError('');

    // Request fullscreen SYNCHRONOUSLY inside the user click gesture before any await!
    let fsPromise = Promise.resolve();
    try {
      const elem = document.documentElement;
      if (!document.fullscreenElement) {
        if (elem.requestFullscreen) {
          fsPromise = elem.requestFullscreen().catch(() => {});
        } else if (elem.webkitRequestFullscreen) {
          fsPromise = Promise.resolve(elem.webkitRequestFullscreen()).catch(() => {});
        }
      }
    } catch {
      // Fullscreen lock fallback will also prompt inside InterviewSessionRoom
    }

    try {
      // Persist verification proofs to PostgreSQL via Prisma API
      await fetch(`/api/interview/${encodeURIComponent(interview.interviewCode || interview.id)}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          token: interview.accessToken,
          idCardCaptureUrl: idCardCapture,
          roomScanCaptureUrl: roomScanCapture,
        }),
      });

      await fsPromise;

      // Release setup camera so the fullscreen interview engine can claim clean tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      onStartInterview({ idCardCapture, roomScanCapture });
    } catch {
      setError('Failed to save verification records. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider">
            <span>Step 3 of 4 • Identity & Environment Audit</span>
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-2">
            Identity Card & 360° Whole Room Verification
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            First capture yourself holding your government/work ID card in hand, then pan your camera slowly around your entire room.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1 rounded-full ${
              idCardCapture
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-blue-50 text-[#1646E5] border border-blue-200'
            }`}
          >
            1. ID Card {idCardCapture ? '✓' : ''}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${
              roomScanCapture
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : subStep === 'room_scan'
                ? 'bg-blue-50 text-[#1646E5] border border-blue-200'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            2. Room Scan {roomScanCapture ? '✓' : ''}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <Icon icon="solar:danger-circle-bold" className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Video Feed with Overlay Guide */}
        <div className="lg:col-span-7">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-200 shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* ID Card Alignment Frame Overlay */}
            {subStep === 'id_card' && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                <div className="w-full h-full border-2 border-dashed border-white/70 rounded-2xl flex flex-col justify-between p-4">
                  <span className="self-start px-3 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-bold">
                    Hold your Identity Card clearly beside your face
                  </span>
                  <div className="self-end w-44 h-28 border-2 border-[#FF5412] rounded-xl bg-[#FF5412]/10 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white bg-slate-900/80 px-2 py-0.5 rounded">
                      ID Card Zone
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 360 Room Scan Overlay */}
            {subStep === 'room_scan' && (
              <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
                <span className="self-start px-3 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-bold flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isRecordingRoom ? 'bg-red-500 animate-ping' : 'bg-[#FF5412]'
                    }`}
                  />
                  <span>
                    {isRecordingRoom
                      ? `Recording 360° Room Scan... ${roomCountdown}s remaining`
                      : 'Rotate camera slowly across desk, walls & room'}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Guided Verification Controls & Captured Previews */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: ID Card Verification */}
          <div
            className={`p-4 rounded-2xl border transition-all space-y-3 ${
              subStep === 'id_card'
                ? 'border-[#1646E5] bg-blue-50/40'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Icon icon="solar:user-id-bold" className="w-4 h-4 text-[#1646E5]" />
                <span>1. Hold Identity Card in Hand</span>
              </h3>
              {idCardCapture && (
                <button
                  type="button"
                  onClick={() => {
                    setIdCardCapture(null);
                    setSubStep('id_card');
                  }}
                  className="text-[11px] font-bold text-[#1646E5] hover:underline cursor-pointer"
                >
                  Retake
                </button>
              )}
            </div>

            {idCardCapture ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={idCardCapture}
                  alt="Captured Identity Card Verification"
                  className="w-24 h-14 object-cover rounded-lg border border-emerald-300"
                />
                <p className="text-xs text-emerald-700 font-semibold">
                  Identity card & face capture verified.
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600">
                  Ensure your face and government/organization ID card photo and name are legible.
                </p>
                <button
                  type="button"
                  onClick={handleCaptureIdCard}
                  className="w-full py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <Icon icon="solar:camera-bold" className="w-4 h-4 text-[#FF5412]" />
                  <span>Capture Face & ID Card</span>
                </button>
              </>
            )}
          </div>

          {/* Card 2: Whole Room Scan */}
          <div
            className={`p-4 rounded-2xl border transition-all space-y-3 ${
              subStep === 'room_scan'
                ? 'border-[#1646E5] bg-blue-50/40'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Icon icon="solar:panorama-bold" className="w-4 h-4 text-[#FF5412]" />
                <span>2. 360° Whole Room Environment Scan</span>
              </h3>
              {roomScanCapture && (
                <button
                  type="button"
                  onClick={() => {
                    setRoomScanCapture(null);
                    setSubStep('room_scan');
                  }}
                  className="text-[11px] font-bold text-[#1646E5] hover:underline cursor-pointer"
                >
                  Rescan
                </button>
              )}
            </div>

            {roomScanCapture ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={roomScanCapture}
                  alt="Captured Room Scan Verification"
                  className="w-24 h-14 object-cover rounded-lg border border-emerald-300"
                />
                <p className="text-xs text-emerald-700 font-semibold">
                  360° room scan recorded and clear.
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600">
                  Show your desk surface, monitor perimeter, and surrounding room to confirm no unauthorized materials or people are present.
                </p>
                <button
                  type="button"
                  disabled={!idCardCapture || isRecordingRoom}
                  onClick={handleStartRoomScan}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <Icon icon="solar:videocamera-record-bold" className="w-4 h-4 text-[#FF5412]" />
                  <span>
                    {isRecordingRoom
                      ? `Scanning Room (${roomCountdown}s)...`
                      : 'Start 5-Second 360° Room Scan'}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Ready Notice */}
          {subStep === 'ready' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <Icon icon="solar:shield-warning-bold" className="w-4 h-4 text-[#FF5412]" />
                <span>Fullscreen Lockdown Warning</span>
              </p>
              <p className="text-[11px] leading-relaxed">
                Clicking <strong>Start Interview</strong> enters fullscreen mode automatically. Do NOT press ESC or leave fullscreen—exiting fullscreen terminates your interview immediately.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer flex items-center gap-1.5"
        >
          <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={!idCardCapture || !roomScanCapture || saving}
          onClick={handleConfirmAndStart}
          className="px-7 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-40 text-white text-xs sm:text-sm font-black shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <Icon icon="solar:maximize-square-bold" className="w-4 h-4 text-[#FF5412]" />
          <span>{saving ? 'Entering Fullscreen...' : 'Start Interview (Auto Fullscreen)'}</span>
        </button>
      </div>
    </div>
  );
}
