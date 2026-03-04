"use client";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { initPoseLandmarker } from "@/src/lib/mediapipe/pos";
import { PoseLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";
import { evaluatePosture, speak } from "@/src/lib/mediapipe/exercises";

export default function WorkoutDetails() {
  const params = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarkerRef = useRef<any>(null);
  const [evaluation, setEvaluation] = useState<{
    isCorrect: boolean;
    breakdown: any[];
  } | null>(null);
  const [isGoodForm, setIsGoodForm] = useState(false);
  const lastSpeechTime = useRef<number>(0);

  useEffect(() => {
    let animationId: number;
    let lastVideoTime = -1;
    const initAI = async () => {
      //setup phase :initialising machine learning model:PoseLandmarker
      const landmarker = await initPoseLandmarker();
      landmarkerRef.current = landmarker; //loaded once and stored in memory for reuse

      const renderLoop = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const landmarker = landmarkerRef.current;

        if (video && landmarker && canvas && video.readyState >= 2) {
          if (video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime; //to see if a new frame is available

            // Sync Canvas Size
            if (canvas.width !== video.videoWidth) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
            }

            const results = landmarker.detectForVideo(video, performance.now()); //landmarker detects and converts pixel to 33 points

            if (results.landmarks && results.landmarks.length > 0) {
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                const drawingUtils = new DrawingUtils(ctx);
                const mainPerson = results.landmarks[0]; //grabs the first person detected

                //MATHEMATICAL CALCULATION
                const workoutId = (params.id as string) || "squats";
                const evaluation = evaluatePosture(mainPerson, workoutId); //this is where the rulebook is checked

                if (evaluation) {
                  setEvaluation(evaluation);
                  setIsGoodForm(evaluation.isCorrect);

                  if (!evaluation.isCorrect) {
                    const now = Date.now();

                    // Check if it's been at least 3 seconds since we last spoke
                    if (now - lastSpeechTime.current > 10000) {
                      // Re-evaluate the current errors right now
                      const currentErrors = evaluation.breakdown
                        .filter((item) => !item?.isOk && item?.label)
                        .map((item) => item?.label);

                      if (currentErrors.length > 0) {
                        const errorList = currentErrors.join(" and ");

                        // This log will now repeat every 3 seconds as long as form is bad

                        speak(`Still need to adjust your ${errorList}`);

                        // Reset the 3-second timer
                        lastSpeechTime.current = now;
                      }
                    }
                  } else {
                    // If form is finally correct, reset the timer so the next mistake triggers immediately
                    lastSpeechTime.current = 0;
                  }
                }

                // DRAW SKELETON
                // change color based on posture math!
                const themeColor = evaluation?.isCorrect
                  ? "#00FF00"
                  : "#FF0000";

                for (const landmark of results.landmarks) {
                  drawingUtils.drawConnectors(
                    landmark,
                    PoseLandmarker.POSE_CONNECTIONS,
                    {
                      color: themeColor,
                      lineWidth: 4,
                    },
                  );
                  drawingUtils.drawLandmarks(landmark, {
                    color: "#FFFFFF",
                    radius: 4,
                  });
                }
              }
            }
          }
        }
        animationId = requestAnimationFrame(renderLoop); //syncing the logic with the monitor refresh rate (60fps)
      };
      renderLoop();
    };

    initAI();

    return () => cancelAnimationFrame(animationId);
  }, [params.id]);

  // Camera setup
  useEffect(() => {
    async function startCamera() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    }
    startCamera();
  }, []);

  return (
    <div className="h-screen w-full bg-zinc-950 flex flex-col items-center justify-center p-4">
      {/* HUD display for calculations */}
      <div className="mb-4 text-center">
        <h1 className="text-white text-xl uppercase tracking-widest font-bold">
          {params.id} Analysis
        </h1>

        <div className="flex flex-row flex-wrap gap-7 justify-center w-full mt-4">
          {evaluation?.breakdown?.map((item, index) => (
            <div
              key={index}
              className={`flex flex-col  min-w-[200px]   items-center p-3 rounded-lg border-l-4  ${
                item?.isOk
                  ? "bg-green-500/10 border-green-500"
                  : "bg-red-500/10 border-red-500"
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-wider text-gray-400">
                  {item?.label || "Detecting..."}
                </span>
                <span
                  className={`text-lg font-mono font-bold ${item?.isOk ? "text-green-400" : "text-red-400"}`}
                >
                  {item?.currentAngle ? `${item.currentAngle}°` : "--"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-2xl aspect-video rounded-3xl overflow-hidden border-4 border-zinc-800">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: "scaleX(-1)" }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10"
          style={{ transform: "scaleX(-1)" }}
        />
      </div>
    </div>
  );
}
