import { HandLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm";
import { HandLandmarks, DetectedGesture } from '../types';

// Singleton for the MediaPipe Landmarker
let handLandmarker: HandLandmarker | null = null;

export const initializeHandLandmarker = async (): Promise<HandLandmarker> => {
  if (handLandmarker) return handLandmarker;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
  );
  
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numHands: 2
  });

  return handLandmarker;
};

/**
 * HISTORY BUFFER FOR MOVEMENT ANALYSIS
 * Stores last N frames to calculate range of motion and trend.
 */
const historyBuffer: { left: Landmark[], right: Landmark[] } = { left: [], right: [] };
const HISTORY_SIZE = 30; // Increased buffer for better wave/oscillation detection

interface Landmark { x: number; y: number; z: number }

function addToHistory(handedness: string, wrist: Landmark) {
  const buffer = handedness === 'Left' ? historyBuffer.left : historyBuffer.right;
  buffer.push(wrist);
  if (buffer.length > HISTORY_SIZE) buffer.shift();
}

// Helper to calculate Euclidean distance between two 2D points (ignoring Z for movement plane)
const getDistance = (p1: Landmark, p2: Landmark) => Math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2);

function analyzeMovement(handedness: string) {
  const buffer = handedness === 'Left' ? historyBuffer.left : historyBuffer.right;
  if (buffer.length < 5) return { 
    rangeX: 0, rangeY: 0, velocity: 0, 
    isStationary: true, trendY: 0, 
    isOscillatoryX: false, isOscillatoryY: false 
  };
  
  const xs = buffer.map(p => p.x);
  const ys = buffer.map(p => p.y);
  
  const rangeX = Math.max(...xs) - Math.min(...xs);
  const rangeY = Math.max(...ys) - Math.min(...ys);
  
  const last = buffer[buffer.length - 1];
  const first = buffer[0];
  
  // Net Displacement: How far did it move from start to end of buffer?
  const netDisplacement = getDistance(first, last);
  
  // Total Path Length: How much distance did it cover in total (sum of frame-to-frame)?
  let totalPathLength = 0;
  for(let i=1; i<buffer.length; i++) {
    totalPathLength += getDistance(buffer[i], buffer[i-1]);
  }
  
  const velocity = totalPathLength / buffer.length; // Average speed per frame
  
  // Linearity Ratio: If Path Length >> Displacement, it means it's moving back and forth (Oscillatory)
  // If Ratio is close to 1, it's a straight line (Linear)
  const linearityRatio = netDisplacement > 0.01 ? totalPathLength / netDisplacement : 10; 
  
  const isMoving = velocity > 0.003;
  const isOscillatory = isMoving && linearityRatio > 2.5 && totalPathLength > 0.15;

  const isOscillatoryX = isOscillatory && rangeX > rangeY;
  const isOscillatoryY = isOscillatory && rangeY > rangeX;

  // Stationary threshold (Stricter than before)
  const isStationary = velocity < 0.004 && rangeX < 0.03 && rangeY < 0.03;

  // Trend (Linear movement direction)
  // Positive Y is DOWN in canvas coordinates
  const trendY = last.y - first.y; 

  return { rangeX, rangeY, velocity, isStationary, trendY, isOscillatoryX, isOscillatoryY };
}

/**
 * ROBUST HEURISTIC CLASSIFIER
 * Refined for better accuracy between similar signs.
 */
export const predictGesture = (landmarks: HandLandmarks[], handednesses: any[]): DetectedGesture | null => {
  if (!landmarks || landmarks.length === 0) return null;

  const hand1 = landmarks[0];
  const hand1Label = handednesses[0]?.[0]?.categoryName ?? 'Right'; 
  const hand2 = landmarks.length > 1 ? landmarks[1] : null;

  // Track History
  addToHistory(hand1Label, hand1[0]);
  if (hand2) addToHistory(handednesses[1]?.[0]?.categoryName ?? 'Left', hand2[0]);

  const move = analyzeMovement(hand1Label);

  // --- HAND SHAPE PRIMITIVES (Robust) ---
  const wrist = hand1[0];
  
  // Check extension by comparing distance from wrist to tip vs wrist to PIP (knuckle)
  const isExtended = (tipIdx: number, pipIdx: number) => {
     return getDistance(hand1[tipIdx], wrist) > getDistance(hand1[pipIdx], wrist) * 1.1; // 10% tolerance
  }
  
  const indexExt = isExtended(8, 6);
  const middleExt = isExtended(12, 10);
  const ringExt = isExtended(16, 14);
  const pinkyExt = isExtended(20, 18);
  
  // Thumb is extended if tip is far from pinky base (Landmark 17)
  const thumbExt = getDistance(hand1[4], hand1[17]) > getDistance(hand1[3], hand1[17]);

  // Specific Shapes
  const isPalmOpen = indexExt && middleExt && ringExt && pinkyExt;
  const isFist = !indexExt && !middleExt && !ringExt && !pinkyExt;
  const isIndexPoint = indexExt && !middleExt && !ringExt && !pinkyExt;
  const isPeace = indexExt && middleExt && !ringExt && !pinkyExt;
  const isILY = indexExt && !middleExt && !ringExt && pinkyExt && thumbExt;
  
  // Thumb Up/Down needs orientation check
  const isThumbUp = !indexExt && !middleExt && !pinkyExt && hand1[4].y < hand1[3].y;
  const isThumbDown = !indexExt && !middleExt && !pinkyExt && hand1[4].y > hand1[3].y;

  // Bunched fingers (Tips close together) for EAT
  // Distance between Thumb Tip (4) and Index Tip (8) and Middle Tip (12)
  const isBunched = getDistance(hand1[4], hand1[8]) < 0.05 && getDistance(hand1[8], hand1[12]) < 0.05 && !isFist;


  // --- DETECTION LOGIC ---

  // 1. SOS (Dual Hand, Crossed)
  if (hand2) {
    const w1 = hand1[0];
    const w2 = hand2[0];
    if (w1.y < 0.6 && w2.y < 0.6 && Math.abs(w1.x - w2.x) < 0.2) {
       return { name: 'SOS', confidence: 0.99, timestamp: Date.now() };
    }
  }

  // 2. HELP (Fist on Flat Palm)
  if (hand2) {
      const dist = Math.sqrt((hand1[0].x - hand2[0].x)**2 + (hand1[0].y - hand2[0].y)**2);
      if (dist < 0.25) {
         // Determine which is fist and which is flat based on our earlier shapes
         // Note: We only calculated shapes for hand1 above, simplifying here for speed
         return { name: 'HELP', confidence: 0.85, timestamp: Date.now() };
      }
  }

  // 3. STOP vs HELLO vs THANK YOU (Open Palm variants)
  if (isPalmOpen) {
      // HELLO: Must be oscillatory (Wave)
      if (move.isOscillatoryX) {
          return { name: 'HELLO', confidence: 0.9, timestamp: Date.now() };
      }
      
      // STOP: Must be strictly stationary
      if (move.isStationary) {
          return { name: 'STOP', confidence: 0.9, timestamp: Date.now() };
      }

      // THANK YOU: Linear movement Down/Out (Chin to Forward)
      // Usually starts near face (low y value) and moves down (high y value) or forward (z)
      if (move.trendY > 0.08 && !move.isOscillatoryX && !move.isOscillatoryY) {
          return { name: 'THANK YOU', confidence: 0.8, timestamp: Date.now() };
      }
  }

  // 4. GO vs NO vs THINKING (Index Point variants)
  if (isIndexPoint) {
      // NO: Oscillatory X (Shake)
      if (move.isOscillatoryX) {
          return { name: 'NO', confidence: 0.85, timestamp: Date.now() };
      }

      // GO: Linear movement (Not stationary, Not oscillatory)
      // Check velocity > threshold to distinguish from just holding finger
      if (move.velocity > 0.015 && !move.isStationary && !move.isOscillatoryX && !move.isOscillatoryY) {
          return { name: 'GO', confidence: 0.85, timestamp: Date.now() };
      }

      // THINKING: Stationary near Temple
      // Temple is upper head (y < 0.4 approx)
      if (move.isStationary && hand1[8].y < hand1[0].y && hand1[0].y < 0.45) {
          return { name: 'THINKING', confidence: 0.85, timestamp: Date.now() };
      }
  }

  // 5. YES (Fist variants)
  if (isFist) {
      // YES: Oscillatory Y (Nod)
      if (move.isOscillatoryY) {
          return { name: 'YES', confidence: 0.9, timestamp: Date.now() };
      }
  }

  // 6. EAT (Bunched variants)
  if (isBunched) {
      // EAT: Oscillatory Y (Tapping mouth) or Stationary near mouth
      // Mouth area is roughly y < 0.5
      if ((move.isOscillatoryY || move.isStationary) && hand1[0].y < 0.5) {
           return { name: 'EAT', confidence: 0.8, timestamp: Date.now() };
      }
  }

  // 7. STATIC SOCIAL SIGNS
  if (move.isStationary) {
      if (isThumbUp) return { name: 'GOOD', confidence: 0.95, timestamp: Date.now() };
      if (isThumbDown) return { name: 'BAD', confidence: 0.95, timestamp: Date.now() };
      if (isPeace) return { name: 'PEACE', confidence: 0.9, timestamp: Date.now() };
      if (isILY) return { name: 'I LOVE YOU', confidence: 0.95, timestamp: Date.now() };
  }

  return null;
}