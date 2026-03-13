// src/services/crashDetection.ts
/**
 * ML-inspired crash detection heuristic.
 * Uses accelerometer + gyroscope data to compute a crash confidence score.
 * Threshold: confidence > 0.75 → crash detected
 */

export interface SensorReading {
  ax: number; ay: number; az: number; // accelerometer (g)
  gx: number; gy: number; gz: number; // gyroscope (rad/s)
  speed: number;                        // speed km/h
  prevSpeed: number;
}

export interface CrashResult {
  isCrash: boolean;
  confidence: number;
  reason: string;
}

/**
 * Weighted crash scoring model
 */
export function detectCrash(reading: SensorReading): CrashResult {
  const { ax, ay, az, gx, gy, gz, speed, prevSpeed } = reading;

  // 1. G-force magnitude (normal ~1g, crash >2.5g)
  const gForce = Math.sqrt(ax * ax + ay * ay + az * az);
  const gScore = gForce > 4.0 ? 1.0 : gForce > 2.5 ? 0.7 : gForce > 1.8 ? 0.3 : 0;

  // 2. Rotational burst (rollover detection)
  const rotation = Math.max(Math.abs(gx), Math.abs(gy), Math.abs(gz));
  const rotScore = rotation > 10 ? 1.0 : rotation > 8 ? 0.8 : rotation > 5 ? 0.4 : 0;

  // 3. Sudden speed drop (collision)
  const speedDrop = prevSpeed - speed;
  const speedScore = prevSpeed > 30 && speedDrop > 25 ? 1.0
    : prevSpeed > 15 && speedDrop > 15 ? 0.6 : 0;

  // Weighted combination (weights sum to 1)
  const confidence = gScore * 0.45 + rotScore * 0.30 + speedScore * 0.25;

  let reason = '';
  if (gScore > 0.5) reason += `High G-force (${gForce.toFixed(1)}g). `;
  if (rotScore > 0.5) reason += `Rotation burst (${rotation.toFixed(1)} rad/s). `;
  if (speedScore > 0.5) reason += `Sudden speed drop (${speedDrop.toFixed(0)} km/h). `;

  return {
    isCrash: confidence > 0.75,
    confidence,
    reason: reason || 'Normal driving',
  };
}

/** Simulate a crash reading for testing */
export function simulateCrashReading(): SensorReading {
  return {
    ax: 0.2, ay: 0.1, az: 8.5,  // massive z-axis spike
    gx: 12.3, gy: 9.1, gz: 3.2, // rollover
    speed: 5,
    prevSpeed: 80,
  };
}

/** Normal driving reading */
export function normalReading(): SensorReading {
  return {
    ax: 0.05 * (Math.random() - 0.5),
    ay: 0.05 * (Math.random() - 0.5),
    az: 1.0 + 0.05 * (Math.random() - 0.5),
    gx: 0.1 * (Math.random() - 0.5),
    gy: 0.1 * (Math.random() - 0.5),
    gz: 0.05 * (Math.random() - 0.5),
    speed: 40 + Math.random() * 20,
    prevSpeed: 40 + Math.random() * 20,
  };
}
