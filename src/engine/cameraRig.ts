import type { CameraMode, Vec3, WorldMode } from '../types/game';

export interface CameraPose {
  position: Vec3;
  lookAt: Vec3;
  useLookAt: boolean;
  pitch: number;
  yaw: number;
}

export interface AerialCameraConfig {
  heightOffset: number;
  followDistance: number;
  lookAheadDistance: number;
  lookAtYOffset: number;
}

export const LOBBY_AERIAL_CONFIG: AerialCameraConfig = {
  heightOffset: 9.2,
  followDistance: 10.2,
  lookAheadDistance: 2.1,
  lookAtYOffset: 0.35,
};

export const MISSION_AERIAL_CONFIG: AerialCameraConfig = {
  heightOffset: 5.4,
  followDistance: 7.0,
  lookAheadDistance: 1.9,
  lookAtYOffset: 0.35,
};

/**
 * Computes the 3D camera pose for either First-Person or Aerial mode,
 * with smooth interpolation via `aerialBlend` in [0, 1].
 */
export function computeCameraPose(
  mode: CameraMode,
  worldMode: WorldMode,
  playerPos: Vec3,
  playerYaw: number,
  playerPitch: number,
  aerialBlend: number,
  shakeYaw = 0,
  shakePitch = 0
): CameraPose {
  const clampedBlend = Math.max(0, Math.min(1, aerialBlend));
  const clampedPitch = Math.max(-1.28, Math.min(1.28, playerPitch + shakePitch));
  const totalYaw = playerYaw + shakeYaw;

  // Pure 1st-person pose
  if (mode === 'first_person' && clampedBlend <= 0.001) {
    return {
      position: { x: playerPos.x, y: playerPos.y, z: playerPos.z },
      lookAt: {
        x: playerPos.x - Math.sin(totalYaw) * 6,
        y: playerPos.y + Math.sin(clampedPitch) * 6,
        z: playerPos.z - Math.cos(totalYaw) * 6,
      },
      useLookAt: false,
      pitch: clampedPitch,
      yaw: totalYaw,
    };
  }

  const cfg = worldMode === 'lobby' ? LOBBY_AERIAL_CONFIG : MISSION_AERIAL_CONFIG;
  const fwdX = -Math.sin(totalYaw);
  const fwdZ = -Math.cos(totalYaw);

  // Pitch subtly adjusts aerial tilt height so mouse/touch vertical look still feels responsive
  const pitchFactor = Math.max(-0.45, Math.min(0.45, clampedPitch));
  const dynamicHeight = Math.max(3.4, cfg.heightOffset - pitchFactor * 3.2);
  const dynamicDist = Math.max(4.5, cfg.followDistance + pitchFactor * 2.0);

  const aerialPos: Vec3 = {
    x: playerPos.x - fwdX * dynamicDist,
    y: playerPos.y + dynamicHeight,
    z: playerPos.z - fwdZ * dynamicDist,
  };

  const aerialLook: Vec3 = {
    x: playerPos.x + fwdX * cfg.lookAheadDistance,
    y: playerPos.y + cfg.lookAtYOffset,
    z: playerPos.z + fwdZ * cfg.lookAheadDistance,
  };

  // Blend smoothly from 1st-person camera eye to aerial chase position
  const fpLook: Vec3 = {
    x: playerPos.x + fwdX * Math.cos(clampedPitch) * 6,
    y: playerPos.y + Math.sin(clampedPitch) * 6,
    z: playerPos.z + fwdZ * Math.cos(clampedPitch) * 6,
  };

  // Smoothstep easing on blend factor
  const t = clampedBlend * clampedBlend * (3 - 2 * clampedBlend);

  return {
    position: {
      x: playerPos.x + (aerialPos.x - playerPos.x) * t,
      y: playerPos.y + (aerialPos.y - playerPos.y) * t,
      z: playerPos.z + (aerialPos.z - playerPos.z) * t,
    },
    lookAt: {
      x: fpLook.x + (aerialLook.x - fpLook.x) * t,
      y: fpLook.y + (aerialLook.y - fpLook.y) * t,
      z: fpLook.z + (aerialLook.z - fpLook.z) * t,
    },
    useLookAt: true,
    pitch: clampedPitch,
    yaw: totalYaw,
  };
}

/**
 * Determines which avatar visual rig is active for a given camera blend.
 * Uses a single crisp handoff threshold so 1st-person forearms and full-body
 * world avatar never overlap on the same frame.
 */
export function resolveAvatarRigVisibility(
  aerialBlend: number,
  isPlaying: boolean
): { showFirstPersonRig: boolean; showWorldAvatar: boolean } {
  if (!isPlaying) {
    return { showFirstPersonRig: false, showWorldAvatar: false };
  }
  const showWorld = aerialBlend >= 0.25;
  return {
    showFirstPersonRig: !showWorld,
    showWorldAvatar: showWorld,
  };
}
