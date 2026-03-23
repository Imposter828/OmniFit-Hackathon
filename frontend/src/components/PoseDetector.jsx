import { useState, useRef, useEffect, useCallback } from 'react';

const PoseDetector = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState('Start workout to begin');
  const [kneeAngle, setKneeAngle] = useState(180);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const poseRef = useRef(null);
  const animationRef = useRef(null);
  const repStateRef = useRef('standing');

  const speak = useCallback((text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const calculateAngle = (a, b, c) => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180 / Math.PI);
    if (angle > 180) angle = 360 - angle;
    return angle;
  };

  const startCamera = async () => {
    try {
      setError(null);
      setIsLoading(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const { Pose } = await import('@mediapipe/pose');
      
      poseRef.current = new Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
      });

      poseRef.current.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      poseRef.current.onResults(onPoseResults);
      
      setIsLoading(false);
      setIsRunning(true);
      setFeedback('Get ready! Start your squat');
      
      processFrame();
      
    } catch (err) {
      setError('Camera access denied. Please allow camera access.');
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsRunning(false);
    setFeedback('Workout ended');
  };

  const processFrame = async () => {
    if (!isRunning || !videoRef.current || !poseRef.current) return;

    await poseRef.current.send({ image: videoRef.current });
    animationRef.current = requestAnimationFrame(processFrame);
  };

  const onPoseResults = (results) => {
    if (!canvasRef.current || !videoRef.current) return;
    
    const canvasCtx = canvasRef.current.getContext('2d');
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

    if (results.poseLandmarks) {
      const landmarks = results.poseLandmarks;
      
      const leftHip = landmarks[23];
      const leftKnee = landmarks[25];
      const leftAnkle = landmarks[27];
      const rightHip = landmarks[24];
      const rightKnee = landmarks[26];
      const rightAnkle = landmarks[28];

      canvasCtx.fillStyle = '#10b981';
      canvasCtx.strokeStyle = '#10b981';
      canvasCtx.lineWidth = 3;

      if (leftHip && leftKnee && leftAnkle) {
        canvasCtx.beginPath();
        canvasCtx.arc(leftHip.x * canvasRef.current.width, leftHip.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.arc(leftKnee.x * canvasRef.current.width, leftKnee.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.arc(leftAnkle.x * canvasRef.current.width, leftAnkle.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.stroke();
        
        canvasCtx.beginPath();
        canvasCtx.moveTo(leftHip.x * canvasRef.current.width, leftHip.y * canvasRef.current.height);
        canvasCtx.lineTo(leftKnee.x * canvasRef.current.width, leftKnee.y * canvasRef.current.height);
        canvasCtx.lineTo(leftAnkle.x * canvasRef.current.width, leftAnkle.y * canvasRef.current.height);
        canvasCtx.stroke();
      }

      if (rightHip && rightKnee && rightAnkle) {
        canvasCtx.beginPath();
        canvasCtx.arc(rightHip.x * canvasRef.current.width, rightHip.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.arc(rightKnee.x * canvasRef.current.width, rightKnee.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.arc(rightAnkle.x * canvasRef.current.width, rightAnkle.y * canvasRef.current.height, 8, 0, 2 * Math.PI);
        canvasCtx.stroke();
        
        canvasCtx.beginPath();
        canvasCtx.moveTo(rightHip.x * canvasRef.current.width, rightHip.y * canvasRef.current.height);
        canvasCtx.lineTo(rightKnee.x * canvasRef.current.width, rightKnee.y * canvasRef.current.height);
        canvasCtx.lineTo(rightAnkle.x * canvasRef.current.width, rightAnkle.y * canvasRef.current.height);
        canvasCtx.stroke();
      }

      const avgAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
      setKneeAngle(Math.round(avgAngle));

      const currentState = repStateRef.current;

      if (avgAngle < 90 && currentState === 'standing') {
        repStateRef.current = 'down';
        setFeedback('Go lower!');
        speak('Go lower');
      } else if (avgAngle < 90 && currentState === 'down') {
        setFeedback('Hold it!');
      } else if (avgAngle > 160 && currentState === 'down') {
        repStateRef.current = 'standing';
        setRepCount(prev => prev + 1);
        setFeedback('Good rep!');
        speak('Good rep');
      } else if (currentState === 'standing' && avgAngle > 120) {
        setFeedback('Go down');
      }
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Squat Detector</h2>
          <p className="text-gray-400 mt-1">AI-powered form analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="relative rounded-xl overflow-hidden bg-[#1a1a1a] aspect-video">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a] z-10">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Initializing camera...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a] z-10">
              <div className="text-center p-6">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <p className="text-red-400">{error}</p>
              </div>
            </div>
          )}
          
          <video 
            ref={videoRef} 
            className="w-full h-full object-cover"
            playsInline
            muted
          />
          <canvas 
            ref={canvasRef} 
            className="absolute top-0 left-0 w-full h-full"
          />
        </div>

        <div className="space-y-6">
          <div className="card text-center">
            <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Rep Count</p>
            <p className="text-6xl font-bold gradient-text">{repCount}</p>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <p className="text-gray-400">Knee Angle</p>
              <p className="text-2xl font-bold text-emerald-400">{kneeAngle}°</p>
            </div>
            <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-200"
                style={{ width: `${(kneeAngle / 180) * 100}%` }}
              />
            </div>
          </div>

          <div className="card">
            <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Feedback</p>
            <p className={`text-xl font-medium ${
              feedback.includes('Good') ? 'text-green-400' : 
              feedback.includes('Go') ? 'text-yellow-400' : 'text-white'
            }`}>
              {feedback}
            </p>
          </div>

          <button
            onClick={isRunning ? stopCamera : startCamera}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
              isRunning 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'btn-primary'
            }`}
          >
            {isRunning ? 'Stop Workout' : 'Start Workout'}
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">How it works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">1</span>
            </div>
            <p>Allow camera access when prompted</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">2</span>
            </div>
            <p>Position yourself so full body is visible</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">3</span>
            </div>
            <p>Perform squats - AI will count reps automatically</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoseDetector;