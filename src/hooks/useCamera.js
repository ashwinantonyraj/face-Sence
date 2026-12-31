import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for safe, explicit webcam management.
 * - Never starts the camera without an explicit user action.
 * - Properly handles permission denial, missing devices, and stream cleanup.
 */
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState('idle'); // idle | requesting | active | stopped | error
  const [error, setError] = useState(null);
  const [resolution, setResolution] = useState(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setResolution(null);
    setStatus('stopped');
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('error');
      setError({
        title: 'Camera API Unavailable',
        message:
          'This browser or context does not support webcam access. Try Chrome, Edge, or Safari on HTTPS or localhost.',
      });
      return false;
    }

    setStatus('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        const settings = stream.getVideoTracks()[0]?.getSettings();
        if (settings?.width && settings?.height) {
          setResolution(`${settings.width} × ${settings.height}`);
        }
      }

      setStatus('active');
      return true;
    } catch (err) {
      setStatus('error');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError({
          title: 'Camera Permission Denied',
          message:
            'You denied camera access. Please allow camera permission in your browser address bar and try again.',
        });
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError({
          title: 'No Camera Found',
          message:
            'No webcam device was detected on this system. Connect a camera or use an uploaded photo on the Heatmap page.',
        });
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError({
          title: 'Camera In Use',
          message:
            'Your camera is currently busy in another app (like Zoom or FaceTime). Close it and try again.',
        });
      } else {
        setError({
          title: 'Unable to Start Camera',
          message: err.message || 'An unexpected error occurred while accessing the webcam.',
        });
      }
      return false;
    }
  }, []);

  // Always release the webcam when the user leaves the page
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    videoRef,
    status,
    error,
    resolution,
    isActive: status === 'active',
    startCamera,
    stopCamera,
  };
}
