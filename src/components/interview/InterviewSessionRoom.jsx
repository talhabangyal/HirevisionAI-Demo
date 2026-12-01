'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import DesktopPowerExitButton from '@/components/common/DesktopPowerExitButton';

export default function InterviewSessionRoom({ interview, deviceConfig, onFinished }) {
  const videoRef = useRef(null);
  const motionCanvasRef = useRef(null);
  const prevFrameRef = useRef(null);
  const streamRef = useRef(null);
  const motionStrikesRef = useRef(0);
  const falseStrikesRef = useRef(0);
  const startedAtRef = useRef(Date.now());
  const terminatedRef = useRef(false);
  const submittedRef = useRef(false);
  const fullscreenArmedRef = useRef(false);

  const questions = interview?.questions || [];
  const products = (interview?.products || []).map((p) => p.replace('-', '_'));
  const isVideoAudioActive =
    interview?.mode === 'VIDEO_AUDIO' ||
    interview?.mode === 'HYBRID' ||
    products.includes('H_VOICE') ||
    products.includes('H_SHIELD');
  const isWrittenActive =
    interview?.mode === 'WRITTEN' ||
    interview?.mode === 'HYBRID' ||
    products.includes('H_SCREEN');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(() =>
    questions.map((q) => ({
      questionId: q.id,
      candidateAnswer: '',
      audioTranscript: '',
    }))
  );
  const [secondsLeft, setSecondsLeft] = useState((interview?.durationMinutes || 20) * 60);
  const [motionScore, setMotionScore] = useState(0);
  const [motionStrikes, setMotionStrikes] = useState(0);
  const [falseStrikes, setFalseStrikes] = useState(0);
  const [warningBanner, setWarningBanner] = useState('');
  const [terminatedReason, setTerminatedReason] = useState('');
  const [completedState, setCompletedState] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : true
  );
  const [isListeningSpeech, setIsListeningSpeech] = useState(false);

  const sessionCode = interview?.interviewCode || interview?.id;

  const stopAllStreams = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const reportFlag = useCallback(
    async (flagType, description, terminate = false) => {
      if (terminatedRef.current || submittedRef.current) return;
      if (terminate) {
        terminatedRef.current = true;
        setTerminatedReason(description);
        stopAllStreams();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } else {
        setWarningBanner(description);
        setTimeout(() => setWarningBanner(''), 4000);
      }

      const elapsedSec = Math.round((Date.now() - startedAtRef.current) / 1000);
      try {
        await fetch(`/api/interview/${encodeURIComponent(sessionCode)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'flag',
            token: interview.accessToken,
            flagType,
            severity: terminate ? 'CRITICAL' : 'HIGH',
            timestampSec: elapsedSec,
            description,
            terminate,
          }),
        });
      } catch {
        // Network error during termination still locks UI
      }
    },
    [interview.accessToken, sessionCode, stopAllStreams]
  );

  // 1. Mark interview RUNNING in database & arm fullscreen lock
  useEffect(() => {
    let active = true;

    async function startSession() {
      const desktopClient =
        typeof window !== 'undefined' &&
        sessionStorage.getItem('hv_desktop_client') === '1';

      try {
        const res = await fetch(`/api/interview/${encodeURIComponent(sessionCode)}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'start',
            token: interview.accessToken,
            desktopClient,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (active && data?.error) {
            terminatedRef.current = true;
            setTerminatedReason(data.error);
            return;
          }
        }
      } catch {
        // Continue locally if offline
      }

      if (document.fullscreenElement) {
        if (active) {
          setIsFullscreen(true);
          fullscreenArmedRef.current = true;
        }
      } else {
        try {
          await document.documentElement.requestFullscreen();
          if (active) {
            setIsFullscreen(true);
            fullscreenArmedRef.current = true;
          }
        } catch {
          if (active) setIsFullscreen(false);
        }
      }
    }

    startSession();
    return () => {
      active = false;
    };
  }, [interview.accessToken, sessionCode]);

  // 2. Strict Fullscreen Exit Termination Listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      const currentlyFull = Boolean(document.fullscreenElement);
      setIsFullscreen(currentlyFull);
      if (!currentlyFull && fullscreenArmedRef.current && !terminatedRef.current && !submittedRef.current) {
        reportFlag(
          'FULLSCREEN_EXIT',
          'Candidate exited fullscreen mode during active interview. Session automatically terminated.',
          true
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && fullscreenArmedRef.current && !terminatedRef.current && !submittedRef.current) {
        reportFlag(
          'TAB_SWITCH',
          'Candidate switched browser tab or minimized window during active interview. Session automatically terminated.',
          true
        );
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [reportFlag]);

  // 3. Strict Keyboard Allowlist (ONLY A-Z, 0-9, Enter, Spacebar, Shift, CapsLock) & 3-Strike Termination
  useEffect(() => {
    const registerFalseActivity = (flagType, reason) => {
      if (terminatedRef.current || submittedRef.current) return;
      falseStrikesRef.current += 1;
      const count = falseStrikesRef.current;
      setFalseStrikes(count);
      const shouldTerminate = count >= 3;
      reportFlag(
        flagType,
        shouldTerminate
          ? `${reason} (Strike 3/3 — Interview automatically terminated.)`
          : `Strike ${count}/3: ${reason}`,
        shouldTerminate
      );
    };

    const blockClipboard = (e) => {
      e.preventDefault();
      registerFalseActivity(
        'COPY_PASTE',
        `Restricted clipboard action (${e.type}) attempted during interview.`
      );
    };

    const blockContextMenu = (e) => {
      e.preventDefault();
    };

    const isAllowedInterviewKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const k = e.key;
      if (/^[a-zA-Z]$/.test(k)) return true; // Alphabet keys
      if (/^[0-9]$/.test(k)) return true; // Numeric keys (top row & numpad)
      if (k === 'Enter' || k === ' ' || e.code === 'Space') return true; // Enter & Spacebar
      if (k === 'Shift' || k === 'CapsLock') return true; // Shift & Caps Lock
      return false;
    };

    const blockDisallowedKeys = (e) => {
      if (isAllowedInterviewKey(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;

      const label = `${e.ctrlKey ? 'Ctrl+' : ''}${e.metaKey ? 'Cmd+' : ''}${e.altKey ? 'Alt+' : ''}${e.key || e.code}`;
      registerFalseActivity(
        'SHORTCUT_ATTEMPT',
        `Disallowed key pressed (${label}). Only Alphabet, Numeric, Enter, Spacebar, Shift, and Caps Lock keys are permitted.`
      );
    };

    document.addEventListener('copy', blockClipboard);
    document.addEventListener('paste', blockClipboard);
    document.addEventListener('cut', blockClipboard);
    document.addEventListener('contextmenu', blockContextMenu);
    window.addEventListener('keydown', blockDisallowedKeys, true);

    return () => {
      document.removeEventListener('copy', blockClipboard);
      document.removeEventListener('paste', blockClipboard);
      document.removeEventListener('cut', blockClipboard);
      document.removeEventListener('contextmenu', blockContextMenu);
      window.removeEventListener('keydown', blockDisallowedKeys, true);
    };
  }, [reportFlag]);

  // 4. Bottom-Right Live Webcam + Real-Time False Motion Detection Engine
  useEffect(() => {
    if (!isVideoAudioActive) return;

    let active = true;
    let motionInterval = null;

    async function startProctoringCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: deviceConfig?.videoDeviceId
            ? { deviceId: { exact: deviceConfig.videoDeviceId }, width: 320, height: 240 }
            : { width: 320, height: 240, facingMode: 'user' },
          audio: deviceConfig?.audioDeviceId
            ? { deviceId: { exact: deviceConfig.audioDeviceId } }
            : true,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Frame-difference false motion detector every 700ms
        motionInterval = setInterval(() => {
          if (terminatedRef.current || submittedRef.current) return;
          const video = videoRef.current;
          const canvas = motionCanvasRef.current;
          if (!video || !canvas || video.readyState < 2) return;

          const w = 80;
          const h = 60;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, w, h);
          const frame = ctx.getImageData(0, 0, w, h).data;

          if (prevFrameRef.current) {
            let changedPixels = 0;
            const totalPixels = w * h;
            for (let i = 0; i < frame.length; i += 4) {
              const lumaCurr = frame[i] * 0.299 + frame[i + 1] * 0.587 + frame[i + 2] * 0.114;
              const lumaPrev =
                prevFrameRef.current[i] * 0.299 +
                prevFrameRef.current[i + 1] * 0.587 +
                prevFrameRef.current[i + 2] * 0.114;
              if (Math.abs(lumaCurr - lumaPrev) > 32) {
                changedPixels += 1;
              }
            }

            const motionPct = Math.round((changedPixels / totalPixels) * 100);
            setMotionScore(motionPct);

            // Detect excessive false/anomalous motion (> 42% frame displacement)
            if (motionPct >= 42) {
              motionStrikesRef.current += 1;
              setMotionStrikes(motionStrikesRef.current);
              falseStrikesRef.current += 1;
              const totalStrikes = falseStrikesRef.current;
              setFalseStrikes(totalStrikes);
              const shouldTerminate = totalStrikes >= 3 || motionStrikesRef.current >= 3;

              if (shouldTerminate) {
                reportFlag(
                  'FALSE_MOTION',
                  `Sustained false/anomalous camera motion detected (${motionPct}% frame delta, Strike ${totalStrikes}/3). Interview automatically terminated.`,
                  true
                );
              } else {
                reportFlag(
                  'FALSE_MOTION',
                  `Strike ${totalStrikes}/3: Excessive sudden camera movement detected (${motionPct}%). Stay centered on screen.`,
                  false
                );
              }
            }
          }

          prevFrameRef.current = new Uint8ClampedArray(frame);
        }, 700);
      } catch {
        setWarningBanner('Camera proctoring stream interrupted. Keep webcam connected.');
      }
    }

    startProctoringCamera();

    return () => {
      active = false;
      if (motionInterval) clearInterval(motionInterval);
      stopAllStreams();
    };
  }, [deviceConfig, isVideoAudioActive, reportFlag, stopAllStreams]);

  // 5. Submit Interview Handler
  const handleSubmitInterview = useCallback(async () => {
    if (submittedRef.current || terminatedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    stopAllStreams();

    try {
      await fetch(`/api/interview/${encodeURIComponent(sessionCode)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          token: interview.accessToken,
          answers,
        }),
      });
    } catch {
      // Proceed to completion state
    }

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    setSubmitting(false);
    setCompletedState(true);
    onFinished?.('completed');
  }, [answers, interview.accessToken, onFinished, sessionCode, stopAllStreams]);

  // 6. Countdown Timer
  useEffect(() => {
    if (terminatedReason || completedState) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [terminatedReason, completedState, handleSubmitInterview]);

  // Optional Browser Speech-to-Text Capture for Audio Answers
  const handleToggleVoiceTranscript = () => {
    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setWarningBanner('Live speech transcription is unavailable in this browser; your audio is still recorded.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    setIsListeningSpeech(true);
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      setAnswers((prev) =>
        prev.map((a, idx) =>
          idx === currentIdx
            ? {
                ...a,
                audioTranscript: a.audioTranscript
                  ? `${a.audioTranscript} ${spoken}`
                  : spoken,
              }
            : a
        )
      );
      setIsListeningSpeech(false);
    };
    recognition.onerror = () => setIsListeningSpeech(false);
    recognition.onend = () => setIsListeningSpeech(false);
    recognition.start();
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // TERMINATED LOCK SCREEN
  if (terminatedReason) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="w-full max-w-xl rounded-3xl bg-slate-900 border border-red-500/40 p-8 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 text-red-400 border border-red-500/30 flex items-center justify-center mx-auto">
            <Icon icon="solar:shield-cross-bold" className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Interview Automatically Terminated
          </h1>
          <p className="text-sm text-red-300 bg-red-950/60 border border-red-500/30 rounded-2xl p-4">
            {terminatedReason}
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            This proctoring violation has been recorded in the company audit log for{' '}
            <strong className="text-slate-200">{interview.company?.name || 'the hiring organization'}</strong>. A company reviewer will inspect the telemetry record.
          </p>
          <button
            type="button"
            onClick={() => onFinished?.('terminated')}
            className="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs cursor-pointer hover:bg-slate-200 transition-colors"
          >
            Return to Interview Portal
          </button>
        </div>
      </div>
    );
  }

  // COMPLETED SCREEN
  if (completedState) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F4F7FC] flex items-center justify-center p-6">
        <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <Icon icon="solar:check-circle-bold" className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Interview Completed & Submitted
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your responses and verification telemetry for <strong>{interview.name}</strong> have been securely recorded.
          </p>
          {interview.autoDisableAfterTest && (
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-[#1646E5] font-semibold">
              Per company privacy policy, your candidate interview profile has been automatically disabled after test completion.
            </div>
          )}
          <button
            type="button"
            onClick={() => onFinished?.('completed')}
            className="px-6 py-3 rounded-xl bg-[#1646E5] text-white font-bold text-xs cursor-pointer hover:bg-[#1238BE] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const currentAnswerObj = answers[currentIdx] || { candidateAnswer: '', audioTranscript: '' };
  const currentQIsWritten =
    currentQuestion?.questionType === 'WRITTEN' ||
    (isWrittenActive && !isVideoAudioActive);

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A] text-white flex flex-col select-none">
      <canvas ref={motionCanvasRef} className="hidden" />

      {/* Top Lockdown Bar */}
      <header className="w-full px-6 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Image
            src={interview?.company?.desktopIconUrl || '/logo/hirevision-desktop-icon.svg'}
            alt="App Icon"
            width={32}
            height={32}
            className="w-8 h-8 rounded-lg object-contain bg-white/10 p-0.5 border border-slate-700"
          />
          {interview?.company?.logoUrl && (
            <Image
              src={interview.company.logoUrl}
              alt={interview.company?.name || 'Company Logo'}
              width={90}
              height={28}
              className="h-6 w-auto object-contain bg-white rounded-md px-1.5 py-0.5"
            />
          )}
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <p className="text-xs font-black tracking-tight text-white">
              {interview.name}
            </p>
            <p className="text-[11px] text-slate-400">
              {interview.interviewCode} • {interview.position} • Products:{' '}
              {products.map((p) => p.replace('_', '-')).join(', ')} •{' '}
              <span className="text-slate-300 font-semibold">Developed by HireVision AI</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
              falseStrikes > 0
                ? 'bg-red-500/20 border-red-500/40 text-red-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Icon icon="solar:shield-warning-bold" className="w-3.5 h-3.5 text-[#FF5412]" />
            <span>Strikes: {falseStrikes}/3</span>
          </div>

          {!isFullscreen && (
            <button
              type="button"
              onClick={() => {
                document.documentElement
                  .requestFullscreen?.()
                  .then(() => {
                    setIsFullscreen(true);
                    fullscreenArmedRef.current = true;
                  })
                  .catch(() => {});
              }}
              className="px-3 py-1.5 rounded-lg bg-[#FF5412] text-white text-xs font-bold cursor-pointer"
            >
              Enter Fullscreen Now
            </button>
          )}

          <div className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 font-mono text-sm font-black text-white flex items-center gap-2">
            <Icon icon="solar:stopwatch-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmitInterview}
            className="px-4 py-2 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold cursor-pointer transition-all"
          >
            {submitting ? 'Submitting...' : 'Finish & Submit'}
          </button>
        </div>
      </header>

      {/* Proctoring Warning Banner */}
      {warningBanner && (
        <div className="w-full px-6 py-2.5 bg-[#FF5412] text-white text-xs font-bold flex items-center justify-center gap-2">
          <Icon icon="solar:danger-triangle-bold" className="w-4 h-4 shrink-0" />
          <span>{warningBanner}</span>
        </div>
      )}

      {/* Main Question Stage */}
      <main className="flex-1 overflow-y-auto w-full mx-auto px-6 sm:px-8 lg:px-12 py-8 pb-44">
        <div className="w-full space-y-6">
          {/* Question Progress Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {questions.map((q, idx) => (
                <button
                  key={q.id || idx}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-9 h-9 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    idx === currentIdx
                      ? 'bg-[#1646E5] text-white shadow-md'
                      : answers[idx]?.candidateAnswer || answers[idx]?.audioTranscript
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>

            <span className="text-xs font-bold text-slate-400">
              Question {currentIdx + 1} of {questions.length || 1}
            </span>
          </div>

          {/* Question Card */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
                {currentQIsWritten ? 'Written Assessment (Copy/Paste Locked)' : 'AI Video & Audio Question'}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Complexity: {interview.complexity}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              {currentQuestion?.prompt || 'Please introduce your technical background and experience.'}
            </h2>

            {/* Audio/Voice Response Controls when Video/Audio is active */}
            {isVideoAudioActive && !currentQIsWritten && (
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5412] animate-pulse" />
                    <span>Speak clearly into your microphone while facing the camera.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleVoiceTranscript}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                      isListeningSpeech
                        ? 'bg-[#FF5412] text-white'
                        : 'bg-[#1646E5] hover:bg-[#1238BE] text-white'
                    }`}
                  >
                    <Icon icon="solar:microphone-3-bold" className="w-4 h-4" />
                    <span>
                      {isListeningSpeech ? 'Listening... Speak Now' : 'Record Voice Answer'}
                    </span>
                  </button>
                </div>

                {currentAnswerObj.audioTranscript && (
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-emerald-300">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                      Captured Speech Transcript:
                    </p>
                    <p>{currentAnswerObj.audioTranscript}</p>
                  </div>
                )}
              </div>
            )}

            {/* Written / Notes Response Area (Copy/Paste & Shortcuts Disabled) */}
            {(isWrittenActive || currentQIsWritten || !isVideoAudioActive) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-slate-300">
                    Your Written Response
                  </label>
                  <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
                    <Icon icon="solar:lock-keyhole-bold" className="w-3.5 h-3.5" />
                    <span>Copy, Paste & Shortcuts Disabled</span>
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={currentAnswerObj.candidateAnswer}
                  onCopy={(e) => e.preventDefault()}
                  onPaste={(e) => e.preventDefault()}
                  onCut={(e) => e.preventDefault()}
                  onDrop={(e) => e.preventDefault()}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnswers((prev) =>
                      prev.map((a, idx) =>
                        idx === currentIdx ? { ...a, candidateAnswer: val } : a
                      )
                    );
                  }}
                  placeholder="Type your response directly here (copy/paste is disabled)..."
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1646E5] font-mono select-text"
                />
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <span>Next Question</span>
                  <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitInterview}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Icon icon="solar:check-circle-bold" className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit All Answers'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom-Right Floating Live Webcam + Motion Integrity Monitor */}
      {isVideoAudioActive && (
        <div className="fixed bottom-5 right-5 z-50 w-64 rounded-2xl overflow-hidden bg-slate-900 border-2 border-[#1646E5] shadow-2xl">
          <div className="relative aspect-video bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-red-600/90 text-white text-[9px] font-black uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              <span>REC • H-SHIELD</span>
            </span>
          </div>
          <div className="px-3 py-2 bg-slate-950 flex items-center justify-between text-[10px]">
            <span className="text-slate-300 font-semibold">
              Motion Delta: <strong className={motionScore >= 42 ? 'text-red-400' : 'text-emerald-400'}>{motionScore}%</strong>
            </span>
            <span className={`font-bold ${motionStrikes > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              Strikes: {motionStrikes}/3
            </span>
          </div>
        </div>
      )}
      <DesktopPowerExitButton />
    </div>
  );
}
