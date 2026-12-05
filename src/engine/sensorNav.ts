export interface RawOrientationSample {
  alpha: number; // degrees [0, 360)
  beta: number;  // degrees [-180, 180]
  gamma: number; // degrees [-90, 90]
  screenAngle: number; // 0, 90, 180, 270
}

export interface SensorCalibration {
  neutralYawRad: number;
  neutralPitchRad: number;
  calibrated: boolean;
}

export interface SmoothedSensorLook {
  yawRad: number;
  pitchRad: number;
}

const DEG_TO_RAD = Math.PI / 180;

export function wrapAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Converts a browser DeviceOrientation sample into screen-orientation-compensated yaw/pitch radians.
 */
export function sampleToYawPitch(sample: RawOrientationSample): { yawRad: number; pitchRad: number } {
  const alphaRad = sample.alpha * DEG_TO_RAD;
  const betaRad = sample.beta * DEG_TO_RAD;
  const gammaRad = sample.gamma * DEG_TO_RAD;

  let pitchRad: number;
  let yawRad: number;

  const angle = ((sample.screenAngle % 360) + 360) % 360;
  if (angle === 90) {
    // Landscape-left
    pitchRad = -gammaRad - Math.PI / 2;
    yawRad = alphaRad;
  } else if (angle === 270) {
    // Landscape-right
    pitchRad = gammaRad - Math.PI / 2;
    yawRad = alphaRad;
  } else {
    // Portrait
    pitchRad = betaRad - Math.PI / 2;
    yawRad = alphaRad;
  }

  // Clamp pitch safely within comfortable viewing cone
  pitchRad = Math.max(-Math.PI * 0.46, Math.min(Math.PI * 0.46, pitchRad));
  return { yawRad: wrapAngleRad(yawRad), pitchRad };
}

export function createNeutralCalibration(sample: RawOrientationSample): SensorCalibration {
  const { yawRad, pitchRad } = sampleToYawPitch(sample);
  return {
    neutralYawRad: yawRad,
    neutralPitchRad: pitchRad,
    calibrated: true,
  };
}

/**
 * Computes relative look angles from the calibrated neutral pose with sensitivity and exponential smoothing.
 */
export function computeCalibratedSensorLook(
  sample: RawOrientationSample,
  calibration: SensorCalibration,
  previous: SmoothedSensorLook,
  sensitivity: number,
  smoothing: number
): SmoothedSensorLook {
  const raw = sampleToYawPitch(sample);
  const relYaw = wrapAngleRad(raw.yawRad - calibration.neutralYawRad) * sensitivity;
  const relPitch = Math.max(
    -1.25,
    Math.min(1.25, (raw.pitchRad - calibration.neutralPitchRad) * sensitivity)
  );

  const alpha = Math.max(0.05, Math.min(0.95, 1 - smoothing));
  const yawDelta = wrapAngleRad(relYaw - previous.yawRad);
  const nextYaw = wrapAngleRad(previous.yawRad + yawDelta * alpha);
  const nextPitch = previous.pitchRad + (relPitch - previous.pitchRad) * alpha;

  return {
    yawRad: nextYaw,
    pitchRad: Math.max(-1.25, Math.min(1.25, nextPitch)),
  };
}
