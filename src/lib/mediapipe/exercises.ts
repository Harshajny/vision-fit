interface WorkoutRule {
  joints: [number, number, number];
  min?: number;
  max?: number;
  label: string;
}

//Rulebook: Full-Body Biometric Standards
export const POSTURE_RULES: Record<string, WorkoutRule[]> = {
  pushups: [
    {
      joints: [11, 13, 15], // Shoulder-Elbow-Wrist: Tracks depth and extension
      min: 70, // Threshold for deep chest-to-floor rep
      max: 165, // Threshold for full lockout
      label: "Elbow Depth",
    },
    {
      joints: [11, 23, 25], // Shoulder-Hip-Knee: Ensures core rigidity
      min: 170, // Prevents piking (butt too high)
      max: 195, // Prevents sagging (hips too low)
      label: "Core Alignment",
    },
    {
      joints: [13, 11, 23], // Elbow-Shoulder-Hip: Monitors elbow flare
      max: 90, // Protects rotator cuffs from excessive flaring
      label: "Shoulder Safety",
    },
    {
      joints: [23, 25, 27], // Hip-Knee-Ankle: Ensures lower body engagement
      min: 170,
      label: "Knee Stability",
    },
  ],

  squats: [
    {
      joints: [24, 26, 28], // Hip-Knee-Ankle: The primary depth indicator
      min: 80, // Parallel squat threshold
      max: 185, // Standing lockout threshold
      label: "Knee Flexion",
    },
    {
      joints: [12, 24, 26], // Shoulder-Hip-Knee: Torso angle check
      min: 80, // Prevents excessive forward lean
      max: 120,
      label: "Hip Hinge",
    },
    {
      joints: [26, 28, 32], // Knee-Ankle-Foot: Heel lift detection
      min: 75, // Ensures heels stay grounded
      label: "Ankle Mobility",
    },
  ],

  planks: [
    {
      joints: [11, 23, 25], // Shoulder-Hip-Knee: Main plank line
      min: 170,
      max: 190,
      label: "Pelvic Alignment",
    },
    {
      joints: [13, 11, 23], // Elbow-Shoulder-Hip: Vertical shoulder stack (Replaced 35 with 23)
      min: 85,
      max: 105,
      label: "Shoulder Stack",
    },
    {
      joints: [23, 25, 27], // Hip-Knee-Ankle: Fully extended legs
      min: 170,
      label: "Leg Rigidity",
    },
  ],
};

// Trigonometry
// Calculates the angle at point b (the vertex)
export const calculateAngle = (a: any, b: any, c: any): number => {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);

  let angle = Math.abs((radians * 180.0) / Math.PI);

  // interior angle (0-180)
  if (angle > 180.0) {
    angle = 360 - angle;
  }

  return Math.round(angle);
};
export const speak = (message: string) => { //managing the speak output
  if (typeof window !== "undefined") {
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.8; 
    utterance.pitch = 1.0;
  
    if (synth.speaking) {
      synth.cancel();
    }

    const preferredVoice =
      voices.find((v) => v.lang.includes("en") && v.name.includes("Google")) ||
      voices[0];
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    synth.speak(utterance);
  }
};
// is the ai right?
export const evaluatePosture = (landmarks: any[], workoutType: string) => {
  const rules = POSTURE_RULES[workoutType];
  if (!rules || !landmarks || landmarks.length === 0) return null;
  const results = rules.map((rule) => {
    const p1 = landmarks[rule.joints[0]];
    const p2 = landmarks[rule.joints[1]];
    const p3 = landmarks[rule.joints[2]];
    if (!p1 || !p2 || !p3) return null;
    const currentAngle = calculateAngle(p1, p2, p3);
    const MIN_CONFIDENCE = 0.7;
    if (
      p1.visibility < MIN_CONFIDENCE ||
      p2.visibility < MIN_CONFIDENCE ||
      p3.visibility < MIN_CONFIDENCE
    ) {
      return null; // when no one is there
    }

    const isOk =
      (rule.min === undefined || currentAngle >= rule.min) &&
      (rule.max === undefined || currentAngle <= rule.max);
    return {
      label: rule.label,
      currentAngle,
      isOk,
    };
  });

  // A posture is only Correct only if every rule is satisfied
  const validResult = results.filter((r) => r !== null);
  const isCorrect = validResult.length > 0 && validResult.every((r) => r?.isOk);
  return {
    isCorrect,
    breakdown: results, //array of results
  };
};
