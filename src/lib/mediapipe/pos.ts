//here we configure the Ai and how to draw
import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export const initPoseLandmarker = async ()=>{
    const vision =await FilesetResolver.forVisionTasks(
"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");

return await PoseLandmarker.createFromOptions(vision,
    {
        baseOptions:
        {
          modelAssetPath: "/models/pose_landmarker_lite.task"
        },
        runningMode:"VIDEO",
 
    }
);}
 