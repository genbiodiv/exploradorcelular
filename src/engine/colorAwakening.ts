import { ORGANELLES } from '../data/organelles';
import type { LocalizedText, OrganelleId, Vec3 } from '../types/game';

export type NonMissionStructureKind =
  | 'centrosome_pair'
  | 'peroxisomes'
  | 'lipid_droplets'
  | 'glycogen_granules';

export interface NonMissionStructureDef {
  id: NonMissionStructureKind;
  name: LocalizedText;
  compartment: LocalizedText;
  stateLabel: LocalizedText;
  functionDesc: LocalizedText;
  partners: LocalizedText;
  position: Vec3;
  radius: number;
  accentColor: string;
}

/**
 * Dedicated non-mission cellular structures positioned in open regions of the Living Cell Lobby.
 * Players can interact with any of these (or any outer membrane protein / lipid raft) to read about
 * their biological role and awaken them from black-and-white ink into vibrant multicolor.
 */
export const NON_MISSION_STRUCTURES: NonMissionStructureDef[] = [
  {
    id: 'centrosome_pair',
    name: { en: 'Centrosome & Centrioles', es: 'Centrosoma y centriolos' },
    compartment: { en: 'Perinuclear Cytosol (MTOC)', es: 'Citosol perinuclear (MTOC)' },
    stateLabel: { en: 'Microtubule Organizing Center', es: 'Centro organizador de microtúbulos' },
    functionDesc: {
      en: 'A pair of orthogonal barrel-shaped centrioles built from nine microtubule triplets surrounded by pericentriolar material. It nucleates the cell’s radial microtubule highways and organizes the mitotic spindle during cell division.',
      es: 'Un par de centriolos cilíndricos dispuestos en ángulo recto, formados por nueve tripletes de microtúbulos rodeados de material pericentriolar. Organiza las rutas radiales de microtúbulos y arma el huso mitótico durante la división celular.',
    },
    partners: {
      en: 'γ-Tubulin Ring Complex · α/β-Tubulin · Dynein',
      es: 'Complejo anular de γ-tubulina · α/β-tubulina · Dineína',
    },
    position: { x: 10.5, y: 6.0, z: -2.0 },
    radius: 3.1,
    accentColor: '#f59e0b',
  },
  {
    id: 'peroxisomes',
    name: { en: 'Peroxisomes', es: 'Peroxisomas' },
    compartment: { en: 'Oxidative Cytosolic Microbodies', es: 'Microcuerpos oxidativos del citosol' },
    stateLabel: { en: 'Catalase Detoxification Active', es: 'Detoxificación por catalasa activa' },
    functionDesc: {
      en: 'Single-membrane oxidative organelles containing dense crystalline cores of catalase. They shorten very-long-chain fatty acids via β-oxidation, synthesize plasmalogen myelin lipids, and rapidly convert toxic hydrogen peroxide (H₂O₂) into harmless water and oxygen.',
      es: 'Orgánulos oxidativos de membrana simple con núcleos cristalinos de catalasa. Acortan ácidos grasos de cadena muy larga mediante β-oxidación, fabrican plasmalógenos y transforman el peróxido de hidrógeno tóxico (H₂O₂) en agua y oxígeno inofensivos.',
    },
    partners: {
      en: 'Catalase · Peroxins (PEX) · Very-Long-Chain Fatty Acids',
      es: 'Catalasa · Peroxinas (PEX) · Ácidos grasos de cadena muy larga',
    },
    position: { x: -16.0, y: 5.4, z: -2.5 },
    radius: 3.2,
    accentColor: '#10b981',
  },
  {
    id: 'lipid_droplets',
    name: { en: 'Cytosolic Lipid Droplets', es: 'Gotas lipídicas del citosol' },
    compartment: { en: 'Cytoplasmic Fuel Storage', es: 'Reserva energética citoplasmática' },
    stateLabel: { en: 'Phospholipid Monolayer Reservoir', es: 'Depósito de monocapa fosfolipídica' },
    functionDesc: {
      en: 'Unique organelles bounded by a single phospholipid monolayer instead of a bilayer. Coated with perilipin proteins, they safely store neutral triacylglycerols and cholesteryl esters for rapid membrane repair and metabolic fuel.',
      es: 'Orgánulos singulares rodeados por una sola monocapa de fosfolípidos en vez de una bicapa. Recubiertos por perilipinas, guardan triglicéridos neutros y ésteres de colesterol para reparar membranas y aportar energía.',
    },
    partners: {
      en: 'Perilipin · Triacylglycerols · Cholesteryl Esters · Lipases',
      es: 'Perilipina · Triglicéridos · Ésteres de colesterol · Lipasas',
    },
    position: { x: -11.5, y: 5.0, z: 27.0 },
    radius: 3.0,
    accentColor: '#eab308',
  },
  {
    id: 'glycogen_granules',
    name: { en: 'Glycogen Rosettes', es: 'Gránulos de glucógeno' },
    compartment: { en: 'Cytosolic Carbohydrate Reserve', es: 'Reserva de carbohidratos en el citosol' },
    stateLabel: { en: 'Branched Glucose Polymer Cluster', es: 'Cúmulo ramificado de glucosa' },
    functionDesc: {
      en: 'Dense cytosolic rosettes built around a central glycogenin primer with thousands of branched glucose units. During sudden ATP surges, glycogen phosphorylase clips glucose off these branches within seconds to feed glycolysis.',
      es: 'Rosetas densas construidas sobre un núcleo de glucogenina con miles de unidades ramificadas de glucosa. Cuando la célula necesita ATP de golpe, la glucógeno fosforilasa libera glucosa en segundos para alimentar la glucólisis.',
    },
    partners: {
      en: 'Glycogenin · Glycogen Synthase · Glycogen Phosphorylase',
      es: 'Glucogenina · Glucógeno sintasa · Glucógeno fosforilasa',
    },
    position: { x: 13.0, y: 4.8, z: 25.0 },
    radius: 2.9,
    accentColor: '#ec4899',
  },
];

export function getNonMissionStructureById(id: string): NonMissionStructureDef | undefined {
  return NON_MISSION_STRUCTURES.find((s) => s.id === id);
}

/**
 * Returns the set of mission-associated OrganelleIds awakened into multicolor
 * by the player's completed missions.
 */
export function getAwakenedOrganellesForMissions(completedMissions: string[]): Set<OrganelleId> {
  const completedSet = new Set(completedMissions);
  const awakened = new Set<OrganelleId>();
  for (const org of ORGANELLES) {
    if (org.missionIds.some((mId) => completedSet.has(mId))) {
      awakened.add(org.id);
    }
  }
  return awakened;
}

/**
 * Computes the complete unified set of awakened 3D structure IDs in Ink-on-Paper mode:
 * - Mission-related organelles whose relevant mission has been completed
 * - Non-mission cellular structures (centrosome, peroxisomes, lipid droplets, glycogen granules,
 *   outer plasma membrane lipid rafts & transmembrane proteins) that the player interacted with and read about.
 */
export function getAwakenedStructureIds(
  completedMissions: string[],
  inspectedStructures: string[]
): Set<string> {
  const awakened = new Set<string>(getAwakenedOrganellesForMissions(completedMissions));
  const missionOrganelleIds = new Set<string>(ORGANELLES.map((o) => o.id));
  for (const id of inspectedStructures) {
    // Non-mission structures awaken directly via inspection/reading; mission organelles awaken via mission completion
    if (!missionOrganelleIds.has(id)) {
      awakened.add(id);
    }
  }
  return awakened;
}

export function isStructureColorAwakened(
  structureId: string,
  completedMissions: string[],
  inspectedStructures: string[]
): boolean {
  return getAwakenedStructureIds(completedMissions, inspectedStructures).has(structureId);
}

/**
 * Determines whether an inter-organelle cytoskeletal highway filament should bloom into color
 * when connected organelles or the cytoskeleton mission itself is completed.
 */
export function shouldCytoskeletonTrackAwaken(
  fromOrg: OrganelleId,
  toOrg: OrganelleId,
  awakenedIds: Set<string>
): boolean {
  return awakenedIds.has('cytoskeleton') || (awakenedIds.has(fromOrg) && awakenedIds.has(toOrg));
}
