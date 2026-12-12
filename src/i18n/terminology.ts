import type { Language, LocalizedText, TerminologyMode } from '../types/game';

export const TERMINOLOGY_MODE_ORDER: TerminologyMode[] = ['simple', 'process', 'molecular'];

export interface TerminologyModeMeta {
  id: TerminologyMode;
  label: LocalizedText;
  shortLabel: LocalizedText;
  description: LocalizedText;
  accentColor: string;
}

export const TERMINOLOGY_MODES: Record<TerminologyMode, TerminologyModeMeta> = {
  simple: {
    id: 'simple',
    label: { en: 'Simple Explorer', es: 'Lenguaje sencillo' },
    shortLabel: { en: 'Simple', es: 'Sencillo' },
    description: {
      en: 'Everyday metaphors to understand what happens in each step — no gene names or molecular complexes.',
      es: 'Metáforas cotidianas para entender qué ocurre en cada paso de forma básica, sin nombres de genes ni complejos.',
    },
    accentColor: '#34d399',
  },
  process: {
    id: 'process',
    label: { en: 'Process Flow', es: 'Por procesos' },
    shortLabel: { en: 'Process', es: 'Procesos' },
    description: {
      en: 'Names each biological process, its step-by-step flow, and how steps connect — without specific genes or complexes.',
      es: 'Explica el nombre de cada proceso, su flujo paso a paso y cómo se conecta con el siguiente, sin nombrar genes ni complejos.',
    },
    accentColor: '#38bdf8',
  },
  molecular: {
    id: 'molecular',
    label: { en: 'Molecular Precision', es: 'Precisión molecular' },
    shortLabel: { en: 'Molecular', es: 'Molecular' },
    description: {
      en: 'Full molecular precision with specific genes, protein complexes, modification sites, and biochemical pathways.',
      es: 'Precisión molecular completa: nombra genes, complejos proteicos, sitios de modificación y rutas bioquímicas.',
    },
    accentColor: '#a78bfa',
  },
};

export interface MetaphorEquivalenceEntry {
  id: string;
  domain: { en: string; es: string };
  simple: { en: string; es: string };
  process: { en: string; es: string };
  molecular: { en: string; es: string };
}

/**
 * Master bilingual equivalence table defining the three pedagogical tiers used across
 * all 13 missions, the tutorial, side quests, atlas entries, and live HUD guidance:
 * - simple: everyday metaphor so anyone grasps what happens in each step (zero genes/complexes)
 * - process: biological process name & causal flow between steps (zero specific genes/complexes)
 * - molecular: exact genes, protein complexes, sites, and biochemical pathways
 */
export const METAPHOR_EQUIVALENCE_TABLE: MetaphorEquivalenceEntry[] = [
  // 1. Control genético y ADN
  {
    id: 'condensed_chromatin',
    domain: { en: 'DNA & Gene Control', es: 'ADN y control genético' },
    simple: { en: 'Locked recipe book', es: 'Manual cerrado con candados' },
    process: { en: 'Gene silencing & DNA compaction', es: 'Compactación y silenciamiento del ADN' },
    molecular: { en: 'H3K9me3 Heterochromatin & HP1 / KDM', es: 'Heterocromatina H3K9me3, HP1 y KDM' },
  },
  {
    id: 'open_chromatin',
    domain: { en: 'DNA & Gene Control', es: 'ADN y control genético' },
    simple: { en: 'Unpacking DNA spools to open the page', es: 'Aflojar los carretes para abrir la página' },
    process: { en: 'Chromatin opening (DNA accessibility)', es: 'Apertura de la cromatina (acceso al gen)' },
    molecular: { en: 'Histone Acetylation (HAT, Acetyl-CoA, SWI/SNF)', es: 'Acetilación de histonas (HAT, Acetil-CoA, SWI/SNF)' },
  },
  {
    id: 'enhancer_loop',
    domain: { en: 'DNA & Gene Control', es: 'ADN y control genético' },
    simple: { en: 'Power booster folded onto the starting page', es: 'Interruptor de refuerzo acercado al inicio' },
    process: { en: 'Long-range gene activation loop', es: 'Bucle de activación genética a distancia' },
    molecular: { en: 'Distal Enhancer, Cohesin & Mediator Complex', es: 'Potenciador distal, cohesina y complejo Mediador' },
  },
  {
    id: 'transcription_start',
    domain: { en: 'DNA & Gene Control', es: 'ADN y control genético' },
    simple: { en: 'Recipe copier lined up and unlocked to copy', es: 'Copiadora de recetas alineada y liberada' },
    process: { en: 'Transcription initiation & gene copying', es: 'Inicio de la transcripción y copia del gen' },
    molecular: { en: 'TFIID (TBP), TFIIB, RNA Pol II & TFIIH (CTD Ser5)', es: 'TFIID (TBP), TFIIB, ARN Pol II y TFIIH (CTD Ser5)' },
  },

  // 2. Mensajes genéticos y edición
  {
    id: 'rna_ends',
    domain: { en: 'Genetic Messages & Editing', es: 'Mensajes genéticos y edición' },
    simple: { en: 'Safety helmet at the front & protective shield at the back', es: 'Tapa protectora al frente y escudo al final' },
    process: { en: 'Message end-protection & stabilization', es: 'Protección de extremos y estabilización del mensaje' },
    molecular: { en: '5′ m7G Cap (CBC) & 3′ Poly-A Tail (PABP)', es: 'Caperuza 5′ m7G (CBC) y cola 3′ poli-A (PABP)' },
  },
  {
    id: 'rna_splicing',
    domain: { en: 'Genetic Messages & Editing', es: 'Mensajes genéticos y edición' },
    simple: { en: 'Cutting out filler pages and taping the real instructions together', es: 'Recortar tramos sobrantes y pegar las instrucciones útiles' },
    process: { en: 'Message editing (splicing out non-coding stretches)', es: 'Corte y empalme (edición del mensaje genético)' },
    molecular: { en: 'Spliceosome (U1/U2/U6 snRNPs), Introns & Exons', es: 'Espliceosoma (snRNP U1/U2/U6), intrones y exones' },
  },
  {
    id: 'nuclear_export',
    domain: { en: 'Genetic Messages & Editing', es: 'Mensajes genéticos y edición' },
    simple: { en: 'Stamping an exit pass and crossing the control-center doorway', es: 'Sellar el pase de salida y cruzar la puerta del núcleo' },
    process: { en: 'Selective nuclear export into the cell interior', es: 'Exportación nuclear selectiva hacia el interior celular' },
    molecular: { en: 'NXF1/NXT1, TREX, Dbp5 & Nuclear Pore Complex (NPC)', es: 'NXF1/NXT1, TREX, Dbp5 y complejo de poro nuclear (NPC)' },
  },

  // 3. Fábrica de proteínas y plegamiento
  {
    id: 'translation_assembly',
    domain: { en: 'Protein Building & Folding', es: 'Fábrica de proteínas y plegado' },
    simple: { en: 'Loading building blocks and snapping them into a chain on a builder', es: 'Cargar piezas y unirlas en cadena en el constructor' },
    process: { en: 'Protein synthesis (translation from start to finish)', es: 'Síntesis proteica (traducción paso a paso)' },
    molecular: { en: 'aaRS, 43S/80S Ribosome, AUG, 28S rRNA, eEF2 & eRF1', es: 'aaRS, ribosoma 43S/80S, AUG, ARNr 28S, eEF2 y eRF1' },
  },
  {
    id: 'protein_folding',
    domain: { en: 'Protein Building & Folding', es: 'Fábrica de proteínas y plegado' },
    simple: { en: 'Folding helpers untangling knots and locking the 3D shape', es: 'Asistentes que desenredan grumos y fijan la forma 3D' },
    process: { en: 'Assisted protein folding & internal bridge stabilization', es: 'Plegamiento asistido y estabilización estructural' },
    molecular: { en: 'BiP, Hsp70, Calnexin & Protein Disulfide Isomerase (PDI)', es: 'BiP, Hsp70, Calnexina y proteína disulfuro isomerasa (PDI)' },
  },
  {
    id: 'folding_stress_response',
    domain: { en: 'Protein Building & Folding', es: 'Fábrica de proteínas y plegado' },
    simple: { en: 'Workshop overload alarm: pause arrivals and call more helpers', es: 'Alarma de taller saturado: pausar llegadas y llamar refuerzos' },
    process: { en: 'Folding-stress response (slowing influx & boosting capacity)', es: 'Respuesta al estrés de plegamiento (pausa y refuerzo)' },
    molecular: { en: 'UPR: IRE1 → XBP1s & PERK → eIF2α Phosphorylation', es: 'UPR: IRE1 → XBP1s y fosforilación PERK → eIF2α' },
  },

  // 4. Códigos postales y envíos
  {
    id: 'address_tags',
    domain: { en: 'Address Tags & Shipping', es: 'Códigos postales y envíos' },
    simple: { en: 'Address labels & mail carriers guiding each worker to its room', es: 'Etiquetas de dirección y mensajeros hacia cada zona' },
    process: { en: 'Protein sorting, import & compartment retrieval', es: 'Direccionamiento, importación y recuperación proteica' },
    molecular: { en: 'SRP/Sec61, NLS/Importin/Ran-GTP, MTS/TOM-TIM/mtHsp70 & KDEL', es: 'SRP/Sec61, NLS/Importina/Ran-GTP, MTS/TOM-TIM/mtHsp70 y KDEL' },
  },
  {
    id: 'vesicular_secretion',
    domain: { en: 'Address Tags & Shipping', es: 'Códigos postales y envíos' },
    simple: { en: 'Packing into bubbles, labeling, hauling on roads & releasing outside', es: 'Empacar en burbujas, etiquetar, llevar por rieles y liberar' },
    process: { en: 'Vesicular transport, surface maturation & regulated secretion', es: 'Transporte vesicular, maduración en el Golgi y secreción' },
    molecular: { en: 'COPII (Sar1/Sec23-24), COPI, Golgi Glycans, Kinesin-1 & v/t-SNAREs', es: 'COPII (Sar1/Sec23-24), COPI, glicanos, Quinesina-1 y v/t-SNARE' },
  },

  // 5. Sensores y señales externas
  {
    id: 'signal_transduction',
    domain: { en: 'Outside Signals & Sensors', es: 'Sensores y señales externas' },
    simple: { en: 'Surface antennas passing a fast alert wave to the control center', es: 'Antenas externas que pasan una ola de aviso al centro de control' },
    process: { en: 'Signal reception, internal amplification & pathway integration', es: 'Recepción, amplificación y coordinación de señales (transducción)' },
    molecular: { en: 'GPCR/Gαs → cAMP/PKA + RTK/Grb2/SOS → MAPK/ERK → CREB/Elk-1', es: 'GPCR/Gαs → AMPc/PKA + RTK/Grb2/SOS → MAPK/ERK → CREB/Elk-1' },
  },
  {
    id: 'receptor_recycling',
    domain: { en: 'Outside Signals & Sensors', es: 'Sensores y señales externas' },
    simple: { en: 'Pulling tired antennas inside in a basket, cleaning them & sending them back', es: 'Retirar antenas cansadas en una canasta, limpiarlas y devolverlas' },
    process: { en: 'Receptor uptake (endocytosis), reset & surface recycling', es: 'Endocitosis, reinicio en endosomas y reciclaje a la superficie' },
    molecular: { en: 'β-Arrestin, AP2/Clathrin, Dynamin, Rab5 Endosome & Rab11', es: 'β-Arrestina, AP2/Clatrina, Dinamina, endosoma Rab5 y Rab11' },
  },

  // 6. Energía celular
  {
    id: 'cellular_respiration',
    domain: { en: 'Cell Energy', es: 'Energía celular' },
    simple: { en: 'Loading fuel into the powerhouse, building pressure & spinning the energy turbine', es: 'Meter combustible a la central, acumular presión y girar la turbina' },
    process: { en: 'Cellular respiration, energy-transfer chain & rotary fuel synthesis', es: 'Respiración celular, cadena respiratoria y síntesis energética' },
    molecular: { en: 'MPC Pyruvate → TCA (NADH) → Complexes I/III/IV → F₀F₁ ATP Synthase → ANT', es: 'Piruvato (MPC) → Ciclo de Krebs (NADH) → Complejos I/III/IV → F₀F₁ → ANT' },
  },

  // 7. Limpieza y reciclaje
  {
    id: 'proteostasis_recycling',
    domain: { en: 'Cleanup & Recycling', es: 'Limpieza y reciclaje' },
    simple: { en: 'Sticking recycle tags on broken parts for the shredder & acid bath', es: 'Poner etiquetas de reciclaje para el triturador y el baño ácido' },
    process: { en: 'Protein quality control, targeted breakdown & organelle autophagy', es: 'Control de calidad, degradación proteica y autofagia celular' },
    molecular: { en: 'ERAD, E1/E2/E3 K48-Ubiquitin → 26S Proteasome + PINK1/Parkin → LC3-II → V-ATPase', es: 'ERAD, E1/E2/E3 Ubiquitina K48 → Proteasoma 26S + PINK1/Parkin → LC3-II → V-ATPasa' },
  },

  // 8. Reparación y división celular
  {
    id: 'membrane_repair',
    domain: { en: 'Repair & Cell Division', es: 'Reparación y división celular' },
    simple: { en: 'Calcium tear alarm, rushing lipid patches, trimming the edge & bracing the wall', es: 'Alarma de rotura, parches de lípidos, recorte del borde y refuerzo' },
    process: { en: 'Emergency membrane repair, patch fusion & structural restoration', es: 'Reparación de membrana por calcio, fusión de parches y refuerzo' },
    molecular: { en: 'Ca²⁺/Annexin/Dysferlin → Smooth ER Lipids → Synaptotagmin VII → ESCRT-III → Cortical Actin', es: 'Ca²⁺/Anexina/Disferlina → Lípidos RE liso → Sinaptotagmina VII → ESCRT-III → Actina cortical' },
  },
  {
    id: 'cell_cycle_checkpoint',
    domain: { en: 'Repair & Cell Division', es: 'Reparación y división celular' },
    simple: { en: 'Safety guard pausing division until snapped DNA is mended whole', es: 'Guardián de seguridad que frena la división hasta reparar el ADN roto' },
    process: { en: 'DNA-damage checkpoint, repair arrest, release & safe cell division', es: 'Punto de control del ciclo celular, reparación del ADN y división segura' },
    molecular: { en: 'MRN/ATM → Chk2/p53 → p21 G1/S Arrest → NHEJ (Ku70/80, Ligase IV) → MDM2 → APC/C Spindle', es: 'MRN/ATM → Chk2/p53 → Freno p21 G1/S → NHEJ (Ku70/80, Ligasa IV) → MDM2 → Huso APC/C' },
  },
];

let currentTerminologyMode: TerminologyMode = 'molecular';

export function setActiveTerminologyMode(mode: TerminologyMode): void {
  currentTerminologyMode = mode;
}

export function getActiveTerminologyMode(): TerminologyMode {
  return currentTerminologyMode;
}

/**
 * Curated exact overrides for high-visibility UI labels, organelles, tools, reserve bars,
 * division phases, and welcome guides so Simple and Process modes read naturally and
 * grammatically in both English and Spanish.
 */
const EXACT_OVERRIDES_EN: Record<string, { simple: string; process: string }> = {
  // Organelles (short & full titles)
  'Nucleus': { simple: 'Control Center', process: 'Gene Control Center' },
  'Nucleus & Nuclear Pores': { simple: 'Control Center & Doorways', process: 'Gene Control Center & Gates' },
  'Rough ER': { simple: 'Protein Workshop', process: 'Protein Assembly Labyrinth' },
  'Rough Endoplasmic Reticulum': { simple: 'Protein Workshop', process: 'Protein Assembly Labyrinth' },
  'Smooth ER': { simple: 'Lipid & Supply Maker', process: 'Lipid Synthesis Network' },
  'Smooth Endoplasmic Reticulum': { simple: 'Lipid & Supply Maker', process: 'Lipid Synthesis Network' },
  'Golgi Apparatus': { simple: 'Packing & Shipping Hub', process: 'Sorting & Packaging Center' },
  'Ribosomes': { simple: 'Protein Builders', process: 'Protein Assembly Units' },
  'Cytosolic Ribosomes': { simple: 'Protein Builders', process: 'Cytosolic Assembly Units' },
  'Mitochondria': { simple: 'Powerhouses', process: 'Cell Energy Generators' },
  'Mitochondrion': { simple: 'Powerhouse', process: 'Cell Energy Generator' },
  'Lysosomes': { simple: 'Recycling Center', process: 'Digestion & Recycling Chamber' },
  'Proteasomes': { simple: 'Waste Shredders', process: 'Protein Breakdown Units' },
  'Endosomes': { simple: 'Incoming Mailroom', process: 'Cargo Sorting Stations' },
  'Endosomes & Transport Vesicles': { simple: 'Incoming Mailroom & Bubbles', process: 'Sorting Stations & Carriers' },
  'Cytoskeleton': { simple: 'Internal Highways', process: 'Structural Transport Tracks' },
  'Cytoskeleton Highways': { simple: 'Internal Highways', process: 'Cytoskeletal Transport Tracks' },
  'Plasma Membrane': { simple: 'Outer Cell Skin', process: 'Cell Boundary Layer' },
  'Plasma Membrane & Receptors': { simple: 'Outer Cell Skin & Antennas', process: 'Cell Boundary & Signal Sensors' },

  // Organelle descriptions (natural, jargon-free English for Simple mode)
  'Enclosed by a double nuclear envelope perforated with octagonal Nuclear Pore Complexes. Houses chromatin where gene accessibility, transcription, and RNA maturation begin.': {
    simple: 'Surrounded by a protective wall with busy doorways. It holds the cell’s DNA recipe book, where instructions are unlocked and copied.',
    process: 'Enclosed by a protective double boundary with regulated gates. Stores DNA where gene access, copying, and message editing begin.',
  },
  'Folded membrane cisternae continuous with the nuclear envelope, studded with ribosomes. Secretory and membrane proteins enter through Sec61 translocons for chaperone-assisted folding.': {
    simple: 'A maze of folded hallways lined with protein builders. New proteins enter here so helpers can fold them into their right 3D shapes.',
    process: 'Folded membrane corridors lined with assembly units. Newly built proteins enter through membrane channels to fold with guided support.',
  },
  'Branching tubular membranes lacking ribosomes. Synthesizes phospholipids and steroids, detoxifies lipophilic compounds, and buffers intracellular Ca²⁺ ions.': {
    simple: 'Branching smooth tubes without protein builders. Makes fresh patches for the outer cell skin, clears toxins, and stores calcium alerts.',
    process: 'Branching tubular channels that synthesize boundary lipids, clear fat-soluble toxins, and store rapid calcium signals.',
  },
  'Ribonucleoprotein machines composed of large (60S) and small (40S) subunits that decode mRNA codons into polypeptide chains prior to SRP targeting.': {
    simple: 'Tiny twin-part builders that read copied instruction ribbons and snap building blocks together to make brand-new proteins.',
    process: 'Two-part assembly units that read genetic messages step by step and link amino acids into growing protein chains.',
  },
  'Polarized stacks of flattened cisternae (cis, medial, trans) that remodel ER-initiated N-linked oligosaccharides, add O-linked glycans, and sort proteins into tagged transport vesicles.': {
    simple: 'Stacks of flat sorting trays that add sugar shipping labels to finished proteins and pack them into delivery bubbles.',
    process: 'Layered sorting chambers that finish surface tags on proteins and package them into labeled export carriers.',
  },
  'Double-membrane bioenergetic organelles whose folded inner cristae house the respiratory chain and rotary ATP synthases powering every cellular pathway.': {
    simple: 'Twin-walled powerhouses with folded inner rooms where tiny spinning turbines make the energy fuel that powers the whole cell.',
    process: 'Double-walled energy generators whose folded inner membranes run the energy-transfer chain and rotary fuel turbines.',
  },
  'Membrane-bound acidic organelles (pH ~4.5–5.0) packed with acid hydrolases that break down damaged organelles via autophagy and digest endocytosed macromolecules into reusable substrates.': {
    simple: 'Safe acidic recycling bubbles filled with breakdown helpers that recycle worn-out parts and turn leftovers into fresh building blocks.',
    process: 'Acidic digestion chambers that break down worn-out cell components and recycle incoming cargo into reusable supplies.',
  },
  'ATP-dependent barrel-shaped protease complexes that recognize poly-ubiquitin tags on misfolded or obsolete proteins, shredding them into short peptides.': {
    simple: 'Fuel-powered barrel shredders that spot recycle-tagged broken proteins and chop them back into reusable pieces.',
    process: 'Energy-powered breakdown barrels that recognize disposal tags on damaged proteins and recycle them into short fragments.',
  },
  'Sorting compartments that receive internalized receptors from the plasma membrane and route them either back to the surface or toward lysosomal degradation.': {
    simple: 'Busy sorting rooms that take in used surface antennas and either refresh them for reuse or send them to recycling.',
    process: 'Cargo sorting hubs that receive receptors pulled in from the cell boundary and route them back to the surface or to recycling.',
  },
  'Polarized microtubules and actin filaments act as directional tracks for kinesin, dynein, and myosin motors, while nonpolar intermediate filaments provide mechanical strength.': {
    simple: 'A crisscrossed network of highways and support cables that cargo walkers travel along while giving the cell its strength.',
    process: 'Directional internal tracks used by motor carriers to haul cargo, reinforced by structural cables that hold the cell’s shape.',
  },
  'The semipermeable phospholipid bilayer separating cytosol from the extracellular environment. Transmembrane receptors sense external ligands and relay biochemical signals inward.': {
    simple: 'The flexible outer skin that wraps around the cell. Built-in antennas sense messages from outside and pass alerts indoors.',
    process: 'The selective outer boundary separating the cell from its surroundings, studded with receptors that relay external signals inside.',
  },

  // Tools
  'Scanner': { simple: 'Look Closer', process: 'Process Inspector' },
  'Recruit / Bind': { simple: 'Connect', process: 'Assemble / Link' },
  'Catalyze / Modify': { simple: 'Activate / Change', process: 'Trigger Step' },
  'Fold / Chaperone': { simple: 'Shape Helper', process: 'Guide Folding' },
  'Transport / Dock': { simple: 'Move / Deliver', process: 'Route / Deliver' },
  'Degrade / Recycle': { simple: 'Clean & Recycle', process: 'Break Down & Recycle' },

  // Tool roles
  'Inspect identity, state & signals': {
    simple: 'See what something is and what it needs',
    process: 'Check status, role & routing cues',
  },
  'Assemble complexes & bind partners': {
    simple: 'Snap matching helpers together',
    process: 'Bring working parts together',
  },
  'Remodel, splice, glycosylate, phosphorylate': {
    simple: 'Unlock, edit, tag, or switch things on',
    process: 'Modify, process & activate steps',
  },
  'Guide native 3D protein folding': {
    simple: 'Help new parts fold into their right 3D shape',
    process: 'Guide proteins into working 3D shapes',
  },
  'Export pores, translocons & vesicles': {
    simple: 'Move deliveries across doors and tunnels',
    process: 'Carry cargo through gates & carriers',
  },
  'Clear misfolded proteins & relieve stress': {
    simple: 'Clear jammed parts so the cell stays healthy',
    process: 'Remove damaged units & restore balance',
  },

  // Reserves & HUD metrics
  'ATP': { simple: 'Energy Fuel', process: 'Cell Energy' },
  'ATP Energy': { simple: 'Energy Fuel', process: 'Cell Energy' },
  'Raw Materials': { simple: 'Building Blocks', process: 'Raw Supplies' },
  'Materials': { simple: 'Blocks', process: 'Supplies' },
  'Substrates': { simple: 'Building Blocks', process: 'Raw Supplies' },
  'Folding Cap.': { simple: 'Shaping Help', process: 'Folding Space' },
  'Folding Capacity': { simple: 'Shaping Helpers', process: 'Folding Capacity' },
  'Membrane': { simple: 'Outer Skin', process: 'Boundary' },
  'Membrane Lipids': { simple: 'Skin Patches', process: 'Boundary Lipids' },
  'Signaling': { simple: 'Messages', process: 'Signal Flow' },
  'ER Stress': { simple: 'Backlog', process: 'Work Stress' },
  'Redox & Stress': { simple: 'Calm & Balance', process: 'Stress Balance' },

  // Core UI headers & prompts
  'Molecular Atlas': { simple: 'Cell Field Guide', process: 'Process Directory' },
  'Molecular Scanner': { simple: 'Close-Up Viewer', process: 'Process Inspector' },
  'Molecular Inventory': { simple: 'Collected Keepsakes', process: 'Collected Process Tokens' },
  'Inventory & Concept Trove': { simple: 'Keepsakes & Big Ideas', process: 'Tokens & Process Guide' },
  'Concept Trove': { simple: 'Big Ideas', process: 'Process Principles' },
  'Enter Molecular Labyrinth': { simple: 'Start Adventure', process: 'Enter Process Pathway' },
  'Biological Mechanism': { simple: 'How It Works', process: 'Process Logic' },
  'Mechanism Precision': { simple: 'Accuracy', process: 'Process Accuracy' },
  'Molecules Cataloged': { simple: 'Parts Discovered', process: 'Units Logged' },
  'Targeting Signal': { simple: 'Delivery Label', process: 'Routing Tag' },
  'Interaction Partners': { simple: 'Team Helpers', process: 'Working Partners' },
  'Biological Role': { simple: 'Its Job', process: 'Process Role' },
  'Your Protein Guide': { simple: 'Your Cell Guide', process: 'Your Process Guide' },
  'Trigger Cell Division (Mitosis)': { simple: 'Start Cell Division', process: 'Start Cell Division' },
  'Guide to Organelle': { simple: 'Guide to Cell Room', process: 'Guide to Compartment' },
  'Navigate to Organelle': { simple: 'Swim to Cell Room', process: 'Navigate to Compartment' },
  'Drag to rotate 3D cell map · Click an organelle to inspect or set guidance': {
    simple: 'Drag to rotate the 3D cell map · Click a cell room to inspect or set a guide',
    process: 'Drag to rotate the 3D cell map · Click a compartment to inspect or set guidance',
  },
  'Explore the organelles in first person. Approach the Nucleus or open the Map [M] to enter "From Gene to Signal".': {
    simple: 'Explore the cell rooms in first person. Swim up to the Control Center or open the Map [M] to start "From Gene to Signal".',
    process: 'Explore the cell compartments in first person. Approach the Gene Control Center or open the Map [M] to enter "From Gene to Signal".',
  },
  'Approach the Nucleus ahead (or open Cell Map [M]) and press [E] to launch "From Gene to Signal".': {
    simple: 'Swim up to the Control Center ahead (or open Cell Map [M]) and press [E] to start "From Gene to Signal".',
    process: 'Approach the Gene Control Center ahead (or open Cell Map [M]) and press [E] to launch "From Gene to Signal".',
  },
  'Integrated 13-stage campaign: Chromatin → Transcription → mRNA Export → SRP/ER Translation → Folding → Golgi → Secretion → Signaling Cascade → Transcriptional Feedback': {
    simple: '13-step journey: Unlock DNA → Copy & Edit Message → Build & Fold Sensor → Pack & Ship → Place on Outer Skin → Send Signal Back',
    process: '13-stage workflow: Open DNA → Copy Message → Export → Workshop Assembly → Folding → Packaging → Delivery → Signal Relay',
  },
  'Press [E] or click the button below to inspect this organelle and open its mission portal.': {
    simple: 'Press [E] or click the button below to inspect this cell room and open its mission.',
    process: 'Press [E] or click the button below to inspect this compartment and open its mission portal.',
  },
  'Magnifying to Molecular Scale (×100,000)...': {
    simple: 'Zooming deep inside the cell...',
    process: 'Zooming into the active process...',
  },
  'Returning to Cellular Scale...': {
    simple: 'Zooming back out to the whole cell...',
    process: 'Returning to the whole-cell overview...',
  },
  'You traced the complete central dogma and secretory pathway in living 3D space: chromatin remodeling unlocked a silent receptor gene, transcription and RNA processing created an export-competent mRNA, SRP recognized its nascent ER signal peptide to dock translation onto the rough ER, chaperones folded the transmembrane protein, the Golgi glycosylated and sorted it into secretory vesicles, and plasma membrane insertion finally let the cell detect an extracellular ligand—triggering a kinase cascade that returned to the nucleus to regulate new downstream genes.': {
    simple: 'You followed the whole journey inside a living 3D cell: you unpacked a locked gene, copied and edited its instructions, moved the recipe to the Protein Workshop, helped fold the new sensor, packed it with sugar shipping labels, and placed it on the outer skin so the cell could catch an outside signal and send a reply back to the Control Center.',
    process: 'You completed the entire gene-to-signal workflow in 3D: opening a silenced gene, copying and editing its genetic message, routing protein assembly to the workshop, folding and labeling the sensor in the sorting center, and installing it on the cell boundary to relay an external signal back to the Control Center.',
  },

  // Cell Division 5 phases (EN)
  'Prophase — Packing DNA & Building the Spindle': {
    simple: 'Step 1 — Packing DNA & Setting Up the Pullers',
    process: 'Phase 1 — Packing DNA & Building the Transport Spindle',
  },
  'Every chromosome condenses into paired sister chromatids as two centrosomes move to opposite poles and weave the mitotic spindle.': {
    simple: 'Every DNA bundle packs up into matching twin copies while two pulling anchors slide to opposite sides and spin tiny guide ropes.',
    process: 'Every DNA copy packs tightly into matching pairs while two anchor poles move to opposite sides and extend guiding tracks.',
  },
  'Metaphase — Perfect Alignment at the Center': {
    simple: 'Step 2 — Lining Up All Copies in the Middle',
    process: 'Phase 2 — Aligning Every Copy Along the Center Line',
  },
  'Microtubule spindle fibers lock onto every chromosome pair and align them neatly along the metaphase plate before the split.': {
    simple: 'The guide ropes grab every twin DNA pair and line them all up neatly down the middle before the big split.',
    process: 'The spindle tracks attach to every paired DNA copy and line them evenly along the center plane before separation.',
  },
  'Anaphase — Pulling Sister Copies Apart': {
    simple: 'Step 3 — Pulling the Twin Copies Apart',
    process: 'Phase 3 — Separating Identical Copies to Both Ends',
  },
  'The checkpoint clears! Spindle fibers shorten and pull identical chromosome sets smoothly toward opposite ends of the lengthening cell.': {
    simple: 'All clear! The guide ropes reel in and pull two identical sets of DNA smoothly toward opposite ends of the stretching cell.',
    process: 'Safety check passed! The spindle tracks shorten and pull identical sets of genetic instructions toward opposite poles.',
  },
  'Telophase & Cytokinesis — Pinching Into Two Cells': {
    simple: 'Step 4 — Pinching Cleanly Into Two Cells',
    process: 'Phase 4 — Rebuilding Control Centers & Splitting the Cell',
  },
  'Two new nuclear envelopes form around the separated DNA while an actomyosin contractile ring pinches the plasma membrane right down the middle.': {
    simple: 'Two new Control Center walls wrap around each DNA set while a golden tightening belt pinches the outer cell skin right down the middle.',
    process: 'Two new control-center boundaries form around the separated DNA while a tightening ring pinches the outer cell boundary in two.',
  },
  'Two Living Daughter Cells Born!': {
    simple: 'Two Living Cells Are Born!',
    process: 'Two Thriving Daughter Cells Born!',
  },
  'All 13 cellular pathways and artifacts converged in harmony: one mastered cell has successfully divided into two thriving, genetically complete daughter cells.': {
    simple: 'All 13 cell jobs and keepsakes worked together in harmony: your cell has split into two healthy, complete new cells!',
    process: 'All 13 cellular workflows and tokens came together in balance: one complete cell has divided into two thriving daughter cells.',
  },
};

const EXACT_OVERRIDES_ES: Record<string, { simple: string; process: string }> = {
  // Orgánulos (títulos cortos y completos en estilo español natural)
  'Núcleo': { simple: 'Centro de control', process: 'Centro de control genético' },
  'Núcleo y poros nucleares': { simple: 'Centro de control y compuertas', process: 'Centro genético y compuertas' },
  'RE rugoso': { simple: 'Taller de proteínas', process: 'Taller de ensamblaje proteico' },
  'Retículo endoplasmático rugoso': { simple: 'Taller de proteínas', process: 'Red de ensamblaje proteico' },
  'RE liso': { simple: 'Fábrica de lípidos', process: 'Red de síntesis de lípidos' },
  'Retículo endoplasmático liso': { simple: 'Fábrica de lípidos', process: 'Red de síntesis de lípidos' },
  'Aparato de Golgi': { simple: 'Centro de envíos', process: 'Centro de empaque y clasificación' },
  'Ribosomas': { simple: 'Constructores de proteínas', process: 'Unidades de ensamblaje' },
  'Ribosomas citosólicos': { simple: 'Constructores de proteínas', process: 'Unidades de ensamblaje' },
  'Mitocondrias': { simple: 'Centrales de energía', process: 'Generadores de energía' },
  'Mitocondria': { simple: 'Central de energía', process: 'Generador de energía' },
  'Lisosomas': { simple: 'Centro de reciclaje', process: 'Cámaras de reciclaje' },
  'Proteasomas': { simple: 'Trituradoras de proteínas', process: 'Unidades de desmontaje' },
  'Endosomas': { simple: 'Estación de clasificación', process: 'Estaciones de clasificación' },
  'Endosomas y vesículas de transporte': { simple: 'Estación postal y vesículas', process: 'Estaciones de clasificación y envíos' },
  'Citoesqueleto': { simple: 'Red de vías internas', process: 'Rutas de transporte interno' },
  'Autopistas del citoesqueleto': { simple: 'Autopistas internas', process: 'Rutas de transporte interno' },
  'Membrana plasmática': { simple: 'Envoltura exterior', process: 'Frontera celular' },
  'Membrana plasmática y receptores': { simple: 'Envoltura exterior y antenas', process: 'Frontera celular y receptores' },

  // Descripciones de orgánulos (español 100 % natural, sin tecnicismos)
  'Rodeado por una doble envoltura nuclear perforada por complejos de poro nuclear octagonales. Protege la cromatina donde comienzan la activación génica, la transcripción y la maduración del ARN.': {
    simple: 'Rodeado por una doble pared llena de compuertas muy activas. Guarda el archivo de recetas del ADN, donde se abren y se copian las instrucciones de la célula.',
    process: 'Protegido por una doble frontera con compuertas reguladas. Resguarda el ADN, donde comienzan el acceso a los genes, su copia y la edición del mensaje.',
  },
  'Cisternas membranosas plegadas conectadas a la envoltura nuclear y tapizadas de ribosomas. Las proteínas secretoras y de membrana entran por canales Sec61 para plegarse con ayuda de chaperonas.': {
    simple: 'Un laberinto de pasillos plegados cubiertos de constructores de proteínas. Las proteínas nuevas entran aquí para que varias asistentes les den su forma 3D correcta.',
    process: 'Pasillos de membrana cubiertos de unidades de ensamblaje. Las proteínas recién fabricadas entran por canales de paso para plegarse con ayuda guiada.',
  },
  'Red de túbulos membranosos sin ribosomas. Fabrica fosfolípidos y esteroides, neutraliza compuestos lipofílicos y almacena iones Ca²⁺ en el interior celular.': {
    simple: 'Una red de tubos lisos sin constructores de proteínas. Fabrica parches nuevos para la envoltura exterior, limpia sustancias dañinas y guarda calcio de reserva.',
    process: 'Canales tubulares que fabrican lípidos para la frontera celular, eliminan toxinas y almacenan señales rápidas de calcio.',
  },
  'Complejos ribonucleoproteicos formados por una subunidad mayor (60S) y una menor (40S) que leen los codones del ARNm para ensamblar cadenas polipeptídicas antes de su envío al RE.': {
    simple: 'Pequeños constructores de dos piezas que leen cintas de instrucciones y unen bloques uno por uno para fabricar proteínas nuevas.',
    process: 'Unidades de ensamblaje de dos piezas que leen mensajes genéticos paso a paso y unen aminoácidos en cadenas proteicas.',
  },
  'Pilas ordenadas de cisternas aplanadas (cis, medial y trans) que remodelan los oligosacáridos N-ligados iniciados en el RE, añaden glicanos O-ligados y empaquetan las proteínas en vesículas con destino asignado.': {
    simple: 'Pilas de bandejas planas que colocan etiquetas de azúcar a las proteínas terminadas y las empaquetan en burbujas listas para su entrega.',
    process: 'Cámaras de clasificación en capas que completan las etiquetas de superficie y empaquetan proteínas en envíos con destino.',
  },
  'Orgánulos bioenergéticos de doble membrana cuyas crestas internas albergan la cadena respiratoria y las ATP sintasas rotatorias que suministran energía a toda la célula.': {
    simple: 'Centrales de energía de doble pared con pliegues internos donde unas turbinas giratorias producen el combustible que mantiene viva toda la célula.',
    process: 'Generadores de energía de doble pared cuyos pliegues internos operan la cadena energética y las turbinas que recargan la célula.',
  },
  'Orgánulos ácidos rodeados de membrana (pH ~4,5–5,0) llenos de hidrolasas que desmontan orgánulos deteriorados por autofagia y reciclan macromoléculas en materiales reutilizables.': {
    simple: 'Cámaras ácidas seguras llenas de ayudantes de limpieza que desmontan piezas gastadas y convierten los restos en materiales nuevos para reutilizar.',
    process: 'Cámaras ácidas de reciclaje que desmontan componentes dañados y transforman materiales entrantes en suministros reutilizables.',
  },
  'Complejos proteásicos con forma de barril que, usando ATP, reconocen cadenas de poliubiquitina en proteínas dañadas u obsoletas y las fragmentan en péptidos cortos.': {
    simple: 'Trituradoras con forma de barril impulsadas por combustible que detectan proteínas dañadas marcadas para reciclar y las cortan en piezas reutilizables.',
    process: 'Barriles de desmontaje impulsados por energía que reconocen etiquetas de desecho en proteínas dañadas y las descomponen en fragmentos útiles.',
  },
  'Compartimentos de clasificación que reciben receptores retirados de la membrana plasmática y deciden si devolverlos a la superficie o enviarlos al lisosoma.': {
    simple: 'Estaciones de clasificación que reciben antenas usadas desde la envoltura exterior y deciden si las reparan para devolverlas o las envían al reciclaje.',
    process: 'Estaciones de clasificación que reciben receptores retirados de la frontera celular y los devuelven a la superficie o los envían a reciclaje.',
  },
  'Los microtúbulos y filamentos de actina actúan como rieles direccionales para los motores quinesina, dineína y miosina, mientras que los filamentos intermedios aportan resistencia mecánica.': {
    simple: 'Una red de autopistas y cables de soporte que da firmeza a la célula y sirve de camino para los transportadores que llevan paquetes.',
    process: 'Rutas direccionales por las que avanzan transportadores con carga, reforzadas por cables estructurales que sostienen la célula.',
  },
  'La bicapa fosfolipídica semipermeable que separa el interior celular del exterior. Sus receptores transmembrana detectan ligandos externos y transmiten la señal hacia dentro.': {
    simple: 'La envoltura flexible que rodea y protege a la célula. Sus antenas captan mensajes del exterior y pasan avisos hacia el interior.',
    process: 'La frontera selectiva que separa el interior celular del exterior, equipada con receptores que detectan señales externas y las transmiten adentro.',
  },

  // Herramientas
  'Escáner': { simple: 'Ver de cerca', process: 'Inspector de proceso' },
  'Reclutar / Unir': { simple: 'Conectar', process: 'Ensamblar / unir' },
  'Catalizar / Modificar': { simple: 'Activar / cambiar', process: 'Ejecutar paso' },
  'Plegar / Chaperona': { simple: 'Dar forma', process: 'Guiar plegado' },
  'Transportar / Acoplar': { simple: 'Mover / entregar', process: 'Transportar carga' },
  'Degradar / Reciclar': { simple: 'Limpiar y reciclar', process: 'Desmontar y reciclar' },

  // Roles de herramientas
  'Inspecciona identidad, estado y señales': {
    simple: 'Mira qué es cada pieza y qué necesita',
    process: 'Revisa el estado, función y ruta',
  },
  'Ensambla complejos y acopla moléculas': {
    simple: 'Une piezas que trabajan juntas',
    process: 'Reúne las partes del proceso',
  },
  'Remodela, empalma, glicosila o fosforila': {
    simple: 'Desbloquea, edita, etiqueta o enciende',
    process: 'Modifica, procesa y activa etapas',
  },
  'Guía el plegamiento correcto en 3D': {
    simple: 'Ayuda a doblar piezas en su forma 3D correcta',
    process: 'Guía el plegado funcional en 3D',
  },
  'Mueve cargas por poros, canales y vesículas': {
    simple: 'Lleva entregas por puertas, túneles y burbujas',
    process: 'Traslada cargas por compuertas y paquetes',
  },
  'Elimina proteínas dañadas y alivia el estrés': {
    simple: 'Limpia piezas atascadas para devolver la calma',
    process: 'Retira piezas dañadas y restaura el equilibrio',
  },

  // Reservas y métricas del HUD
  'ATP': { simple: 'Combustible', process: 'Energía celular' },
  'Energía ATP': { simple: 'Combustible', process: 'Energía celular' },
  'Materiales': { simple: 'Bloques', process: 'Suministros' },
  'Sustratos': { simple: 'Bloques base', process: 'Suministros base' },
  'Plegado': { simple: 'Plegado', process: 'Plegado' },
  'Membrana': { simple: 'Envoltura', process: 'Frontera' },
  'Lípidos de membrana': { simple: 'Parches de envoltura', process: 'Lípidos de frontera' },
  'Señalización': { simple: 'Mensajes', process: 'Flujo de señal' },
  'Estrés RE': { simple: 'Atasco', process: 'Sobrecarga' },
  'Redox y estrés': { simple: 'Calma', process: 'Equilibrio' },

  // Textos clave de la interfaz
  'Atlas molecular': { simple: 'Guía de la célula', process: 'Directorio de procesos' },
  'Escáner molecular': { simple: 'Visor cercano', process: 'Inspector de proceso' },
  'Colección molecular': { simple: 'Objetos reunidos', process: 'Fichas de proceso' },
  'Colección y conceptos': { simple: 'Objetos e ideas clave', process: 'Fichas y principios' },
  'Conceptos clave': { simple: 'Ideas clave', process: 'Principios de proceso' },
  'Iniciar misión': { simple: 'Comenzar aventura', process: 'Iniciar proceso' },
  'Mecanismo biológico': { simple: 'Cómo funciona', process: 'Lógica del proceso' },
  'Mecanismo molecular': { simple: 'Cómo funciona', process: 'Lógica del proceso' },
  'Precisión biológica': { simple: 'Precisión', process: 'Precisión del proceso' },
  'Moléculas descubiertas': { simple: 'Piezas descubiertas', process: 'Unidades registradas' },
  'Señal de destino': { simple: 'Etiqueta de envío', process: 'Etiqueta de ruta' },
  'Interactúa con': { simple: 'Trabaja con', process: 'Componentes asociados' },
  'Función biológica': { simple: 'Su trabajo', process: 'Rol en el proceso' },
  'Tu proteína guía': { simple: 'Tu guía celular', process: 'Tu guía de proceso' },
  'Iniciar división celular (mitosis)': { simple: 'Iniciar división celular', process: 'Iniciar división celular' },
  'Arrastra para girar el mapa 3D · Haz clic en un orgánulo para verlo o marcar la ruta': {
    simple: 'Arrastra para girar el mapa 3D · Haz clic en una zona de la célula para verla o marcar la ruta',
    process: 'Arrastra para girar el mapa 3D · Haz clic en un compartimento para verlo o marcar la ruta',
  },
  'Explora los orgánulos en primera persona. Acércate al núcleo o abre el mapa [M] para iniciar «Del gen a la señal».': {
    simple: 'Explora las zonas de la célula en primera persona. Acércate al centro de control o abre el mapa [M] para iniciar «Del gen a la señal».',
    process: 'Explora los compartimentos celulares en primera persona. Acércate al centro de control genético o abre el mapa [M] para iniciar «Del gen a la señal».',
  },
  'Acércate al núcleo que tienes delante (o abre el mapa [M]) y pulsa [E] para empezar «Del gen a la señal».': {
    simple: 'Acércate al centro de control que tienes delante (o abre el mapa [M]) y pulsa [E] para empezar «Del gen a la señal».',
    process: 'Acércate al centro de control genético que tienes delante (o abre el mapa [M]) y pulsa [E] para empezar «Del gen a la señal».',
  },
  'Campaña completa de 13 etapas: cromatina → transcripción → exportación del ARNm → traducción en el RE → plegamiento → Golgi → secreción → cascada de señalización → respuesta transcripcional': {
    simple: 'Recorrido de 13 pasos: abrir el ADN → copiar y editar el mensaje → fabricar y doblar el sensor → empaquetarlo en el centro de envíos → instalarlo en la envoltura exterior → enviar la señal de vuelta',
    process: 'Campaña de 13 etapas: apertura del ADN → copia del mensaje → salida del núcleo → ensamblaje → plegado → empaque → secreción → relevo de señal',
  },
  'Pulsa [E] o el botón de abajo para inspeccionar este orgánulo y ver sus misiones.': {
    simple: 'Pulsa [E] o el botón de abajo para ver esta zona de la célula y sus misiones.',
    process: 'Pulsa [E] o el botón de abajo para ver este compartimento y sus misiones.',
  },
  'Acercándonos a escala molecular (×100.000)...': {
    simple: 'Acercándonos al interior profundo de la célula...',
    process: 'Acercándonos al proceso activo...',
  },
  'Volviendo a escala celular...': {
    simple: 'Volviendo a la vista general de la célula...',
    process: 'Volviendo a la vista general de la célula...',
  },
  'Recorriste en 3D todo el dogma central y la vía secretora: al remodelar la cromatina activaste un gen receptor silencioso; la transcripción y la maduración del ARN generaron un ARNm listo para salir del núcleo; la SRP reconoció su péptido señal para acoplar la traducción al RE rugoso; las chaperonas plegaron la proteína transmembrana; el aparato de Golgi la glicosiló y la empaquetó en vesículas secretoras; y al insertarse en la membrana plasmática permitió detectar un ligando externo, desencadenando una cascada de quinasas que regresó al núcleo para regular nuevos genes.': {
    simple: 'Completaste todo el recorrido dentro de la célula viva en 3D: abriste un gen guardado, copiaste y editaste sus instrucciones, llevaste la receta al taller de proteínas, ayudaste a plegar el nuevo sensor, le pusiste etiquetas en el centro de envíos y lo instalaste en la envoltura exterior para captar un mensaje externo y avisar de vuelta al centro de control.',
    process: 'Completaste todo el flujo del gen a la señal en 3D: abriste un gen inactivo, copiaste y editaste su mensaje genético, guiaste el ensamblaje en el taller, plegaste y etiquetaste el sensor en el centro de empaque, y lo instalaste en la frontera celular para enviar una señal externa de vuelta al centro de control.',
  },

  // Proteínas guía de bienvenida (concordancia natural sin calcos)
  'ARN polimerasa II': { simple: 'Copiadora de genes', process: 'Complejo copiador de genes' },
  'Lectora del código del ADN': { simple: 'Lectora de recetas del ADN', process: 'Lectora del código del ADN' },
  'HAT (acetiltransferasa de histonas)': { simple: 'Desempaquetadora del ADN', process: 'Enzima de apertura genética' },
  'Encargada de abrir el ADN': { simple: 'Encargada de abrir el ADN', process: 'Encargada de abrir el ADN' },
  'Chaperona BiP': { simple: 'Asistente de plegado', process: 'Guía de plegado' },
  'Aminoacil-ARNt sintetasa': { simple: 'Clasificadora de bloques', process: 'Cargadora de aminoácidos' },
  'Ubiquitina': { simple: 'Etiqueta de reciclaje', process: 'Etiqueta de desecho' },
  'ATP sintasa': { simple: 'Turbina de energía', process: 'Turbina de energía celular' },
  '¡Hola! Soy la ARN polimerasa II. Mi trabajo es leer las recetas guardadas en el ADN y copiarlas en instrucciones listas para usarse.': {
    simple: '¡Hola! Soy la copiadora de genes. Mi trabajo es leer las recetas guardadas en el ADN y copiarlas en instrucciones listas para usarse.',
    process: '¡Hola! Soy el complejo copiador de genes. Mi trabajo es leer las instrucciones guardadas en el ADN y copiarlas para activar el proceso.',
  },
  '¡Hola! Soy HAT, una de las encargadas de abrir el ADN. Aflojo los carretes donde el ADN está guardado a presión para que los genes ocultos puedan leerse.': {
    simple: '¡Hola! Soy la desempaquetadora del ADN. Aflojo los carretes donde el ADN está guardado a presión para que los genes ocultos puedan leerse.',
    process: '¡Hola! Soy la enzima de apertura genética. Aflojo el empaquetado del ADN para que los genes inactivos puedan copiarse.',
  },
  '¡Bienvenido al taller! Soy una aminoacil-ARNt sintetasa: me encargo de emparejar cada aminoácido con el transportador correcto antes de iniciar el montaje.': {
    simple: '¡Bienvenido al taller! Soy la clasificadora de bloques: me encargo de emparejar cada bloque de proteína con su transportador correcto antes de empezar el montaje.',
    process: '¡Bienvenido al taller! Soy la cargadora de aminoácidos: me aseguro de que cada aminoácido se una al transportador exacto antes de iniciar el montaje.',
  },
  '¡Menos mal que llegaste! Soy BiP, una asistente del taller de proteínas: evito que las proteínas recién hechas se enreden formando grumos pegajosos.': {
    simple: '¡Menos mal que llegaste! Soy una asistente del taller de proteínas: evito que las proteínas nuevas se enreden formando grumos pegajosos.',
    process: '¡Menos mal que llegaste! Soy una guía de plegado del taller: evito que las proteínas recién hechas se enreden o se atasquen.',
  },
  '¡Rápido, entra! Soy la ATP sintasa, una turbina molecular giratoria que recarga las baterías de ATP de toda la célula.': {
    simple: '¡Rápido, entra! Soy la turbina de energía, una turbina giratoria que recarga el combustible de toda la célula.',
    process: '¡Rápido, entra! Soy la turbina de energía, una turbina giratoria que recarga las reservas de energía de toda la célula.',
  },
  '¡Bienvenido al equipo de limpieza! Soy Ubiquitina: una pequeña proteína que se adhiere a las piezas estropeadas para marcarlas y enviarlas a reciclaje.': {
    simple: '¡Bienvenido al equipo de limpieza! Soy la etiqueta de reciclaje: una pequeña pieza que se pega a las proteínas estropeadas para marcarlas y enviarlas a reciclaje.',
    process: '¡Bienvenido al equipo de limpieza! Soy la etiqueta de desecho que marca las proteínas dañadas para enviarlas al reciclaje.',
  },

  // Reliquias e ideas clave de la colección
  'Llave acetil-histona': { simple: 'Llave de apertura del ADN', process: 'Llave de apertura genética' },
  'Cámara chaperona BiP': { simple: 'Cámara de plegado', process: 'Cámara de plegado proteico' },
  'Plegamiento asistido por chaperonas y respuesta UPR': { simple: 'Asistentes de plegado y alarma de sobrecarga', process: 'Plegado guiado y respuesta al estrés' },
  'Baliza de fusión SNARE': { simple: 'Baliza de entrega celular', process: 'Baliza de fusión de envíos' },
  'Formación de vesículas y secreción mediada por SNARE': { simple: 'Empaque y envío al exterior', process: 'Empaquetado y secreción celular' },
  'Jaula de clatrina': { simple: 'Canasta de entrada celular', process: 'Cubierta de captura celular' },
  'Emblema del proteasoma ubiquitina-K48': { simple: 'Emblema de reciclaje celular', process: 'Emblema de control de calidad' },
  'Sistema ubiquitina-proteasoma y autofagia selectiva': { simple: 'Reciclaje de proteínas y limpieza interna', process: 'Sistema de desmontaje y reciclaje selectivo' },
  'Corona rotatoria de ATP F₀F₁': { simple: 'Corona de la turbina de energía', process: 'Corona rotatoria de energía' },
  'Acoplamiento quimiosmótico y fosforilación oxidativa': { simple: 'Producción de energía en la central celular', process: 'Generación de energía con oxígeno' },
  'Reparación de la membrana activada por calcio': { simple: 'Reparación de la envoltura activada por calcio', process: 'Reparación de la frontera celular por calcio' },
  'Circuito exterior: equilibrio de reservas': { simple: 'Circuito exterior: equilibrio de reservas', process: 'Circuito exterior: equilibrio de reservas' },

  // 5 fases de la división celular (ES)
  'Profase — Compactación del ADN y formación del huso': {
    simple: 'Paso 1 — Empaquetar el ADN y preparar las cuerdas',
    process: 'Fase 1 — Compactación del ADN y armado de las rutas de reparto',
  },
  'Cada cromosoma se compacta en cromátidas hermanas mientras dos centrosomas se desplazan a polos opuestos y tienden el huso mitótico.': {
    simple: 'Cada paquete de ADN se enrolla en dos copias gemelas mientras dos anclas se mueven a lados opuestos y tienden finas cuerdas guía.',
    process: 'Cada copia de ADN se compacta en pares gemelos mientras dos polos opuestos extienden las vías que dirigirán el reparto.',
  },
  'Metafase — Alineación precisa en el centro': {
    simple: 'Paso 2 — Alinear todas las copias en el centro',
    process: 'Fase 2 — Alineación de todas las copias en la línea central',
  },
  'Las fibras del huso se sujetan a cada par de cromosomas y los alinean con precisión en el plano ecuatorial antes de separarlos.': {
    simple: 'Las cuerdas guía sujetan cada par de copias de ADN y las forman en una fila perfecta justo en el centro antes de dividirlas.',
    process: 'Las vías de separación sujetan cada par de copias genéticas y las alinean con precisión en el centro de la célula.',
  },
  'Anafase — Separación de las copias hermanas': {
    simple: 'Paso 3 — Separar las copias gemelas',
    process: 'Fase 3 — Reparto de copias idénticas hacia cada extremo',
  },
  '¡Se supera el punto de control! Las fibras del huso se acortan y llevan juegos idénticos de cromosomas hacia cada extremo de la célula.': {
    simple: '¡Todo listo! Las cuerdas se acortan y llevan dos juegos idénticos de ADN hacia los extremos opuestos de la célula.',
    process: '¡Control superado! Las vías se acortan y llevan juegos idénticos de información genética hacia ambos extremos.',
  },
  'Telofase y citocinesis — División en dos células': {
    simple: 'Paso 4 — Separación en dos células',
    process: 'Fase 4 — Reconstrucción nuclear y separación en dos células',
  },
  'Dos nuevas envolturas nucleares rodean el ADN ya separado mientras un anillo contráctil de actomiosina estrecha la membrana plasmática por la mitad.': {
    simple: 'Dos nuevas paredes del centro de control envuelven cada juego de ADN mientras un cinturón dorado estrecha la envoltura exterior justo por la mitad.',
    process: 'Dos nuevas fronteras nucleares rodean cada copia del ADN mientras un anillo contráctil cierra la frontera exterior por la mitad.',
  },
  '¡Nacen dos nuevas células hijas!': {
    simple: '¡Nacen dos células vivas!',
    process: '¡Nacen dos nuevas células hijas!',
  },
  'Los 13 procesos celulares y sus artefactos trabajaron en perfecta armonía: la célula ha completado su ciclo y se ha dividido con éxito en dos células hijas sanas y completas.': {
    simple: 'Los 13 procesos y objetos de la célula trabajaron en armonía: ¡tu célula ha completado su ciclo y se ha dividido en dos células sanas y completas!',
    process: 'Los 13 procesos y fichas trabajaron en equilibrio: la célula ha completado su ciclo y se ha dividido en dos células hijas sanas y completas.',
  },
};

type ReplacementRule = [RegExp, string];

/**
 * Carefully ordered longest-first, plural-before-singular rules for Simple English mode.
 */
const SIMPLE_EN_RULES: ReplacementRule[] = [
  // Toolbar tool references inside mission objectives, hints & live guidance callouts
  [/\bFold\s*\/\s*Chaperone(\s*\[4\])?/gi, 'Shape Helper$1'],
  [/\bRecruit\s*\/\s*Bind(\s*\[2\])?/gi, 'Connect$1'],
  [/\bCatalyze\s*\/\s*Modify(\s*\[3\])?/gi, 'Activate / Change$1'],
  [/\bCatalyze\s*\[3\]/gi, 'Activate / Change [3]'],
  [/\bTransport\s*\/\s*Dock(\s*\[5\])?/gi, 'Move / Deliver$1'],
  [/\bTransport\s*\[5\]/gi, 'Move / Deliver [5]'],
  [/\bDegrade\s*\/\s*Recycle(\s*\[6\])?/gi, 'Clean & Recycle$1'],
  [/\bExecute\s+Molecular\s+Action\b/gi, 'Perform Action'],

  // Compound gene & complex phrases first (preventing partial leaks or collisions)
  [/\bHAT\s*\(Histone Acetyltransferase\)/gi, 'DNA unpacker'],
  [/\bHistone\s+lysine\s+demethylases?\s*\(?KDMs?\)?/gi, 'DNA lock removers'],
  [/\bJmjC\s+histone\s+demethylases?\b/gi, 'DNA lock removers'],
  [/\bH3K9\s+trimethylation\b|\bH3K9me3\b|\bH3K27ac\b|\bH3K9\b/gi, 'DNA lock tag'],
  [/\bHP1\b/gi, 'DNA lock clamp'],
  [/\bKDMs?\b/gi, 'lock remover'],
  [/\bSWI\/SNF\b/gi, 'DNA spool slider'],
  [/\bFACT\s+histone\s+chaperones?\b|\bFACT\b/gi, 'DNA spool guide'],
  [/\bCitrate\s*→\s*Acetyl-CoA\b/gi, 'fuel-to-unlock-tag'],
  [/\bAcetyl-CoA\b/gi, 'unlocking tag'],
  [/\bACLY\b/gi, 'unlock-tag maker'],
  [/\bHDAC\b/gi, 'DNA-locking enzyme'],
  [/\bMediator\s+complex\b|\bMediator\b/gi, 'bridge linker'],
  [/\bCohesin\b/gi, 'DNA ring clip'],
  [/\bTATA-binding\s+protein\s*\(?TBP\)?|\bTFIID\s*\(?TBP\)?|\bTFIID\b|\bTBP\b|\bTFIIB\b/gi, 'start-page finder'],
  [/\bTFIIH\s+(?:kinase|helicase)?\b|\bTFIIH\b/gi, 'copier release switch'],
  [/\bTATA\b/gi, 'start-page'],
  [/\bCTD\s+Ser5\b|\bSer5\b|\bCTD\b/gi, 'copier tail switch'],
  [/\b5['’]?\s*(?:7-)?methylguanosine\s+cap\b|\b5['’]?\s*m7G\s+cap\b|\bm7G\b/gi, 'front safety cap'],
  [/\bCap-Binding\s+Complex\s*\(?CBC\)?|\bCBC\b/gi, 'cap holder'],
  [/\bU1\/U2\/U6\s+snRNPs?\b|\bU1–U6\s+snRNPs?\b|\bU4\/U6·U5\s+tri-snRNPs?\b|\bU1\s*(?:and|&)\s*U2\s+snRNPs?\b|\bU1\/U2\s+snRNPs?\b|\bU1\s*(?:and|&|\/)\s*U2\b|\bU2\/U6\s+snRNA\b|\bU2\/U6\b|\bU1\s+snRNP\b|\bU2\s+snRNP\b|\btri-snRNPs?\b|\bsnRNPs?\b|\bsnRNA\b/gi, 'message cutter'],
  [/\bSR\s+Splicing\s+Factors?\b/gi, 'editing guides'],
  [/\bExon\s+Junction\s+Complex(?:es)?\b|\bEJC\b/gi, 'edited-spot stamp'],
  [/\bAAUAAA\b/gi, 'end-of-message'],
  [/\bCPSF\b/gi, 'tail cutter'],
  [/\bPoly-A\s+Binding\s+Proteins?\s*\(?PABP\)?|\bPABP\b/gi, 'tail protector'],
  [/\bTREX\s+complex\b|\bTREX\b/gi, 'export loader'],
  [/\bNXF1\s*\/\s*NXT1\b|\bNXF1\b|\bNXT1\b/gi, 'exit-pass carrier'],
  [/\bDEAD-box\s+RNA\s+helicases?\s*\(?Dbp5\)?|\bDbp5\b/gi, 'exit puller'],
  [/\bS-adenosylmethionine\s*\(?SAM\)?|\bSAM\b/gi, 'protective-cap tag'],
  [/\bmRNPs?\b/gi, 'packaged message'],
  [/\bFG-repeat\s+nucleoporins?\b|\bFG-nucleoporins?\b|\bFG-repeats?\b|\bFG-Mesh\b/gi, 'doorway filter mesh'],
  [/\bAminoacyl-tRNA\s+Synthetases?\b|\baaRS\b/gi, 'block matchmaker'],
  [/\baminoacyl-tRNAs?\b/gi, 'loaded block carrier'],
  [/\bpeptidyl-tRNAs?\b/gi, 'chain-holding carrier'],
  [/\beIF2·GTP·Met-tRNA[ᵢi]?\b|\bMet-tRNA[ᵢi]?\b/gi, 'starter block carrier'],
  [/\b43S\s+pre-initiation\s+complex\b|\b43S\s+complex\b|\b43S\b/gi, 'starter scanner'],
  [/\b40S\s+and\s+60S\s+ribosomal\s+subunits\b|\b40S\s*\+\s*60S\b/gi, 'two halves of the protein builder'],
  [/\b40S\s+small\s+(?:ribosomal\s+)?subunit\b|\b40S\b/gi, 'small builder half'],
  [/\b60S\s+large\s+(?:ribosomal\s+)?subunit\b|\b60S\b/gi, 'large builder half'],
  [/\b80S\s+ribosomes\b|\b70S\s+ribosomes\b|\bribosomes\b/gi, 'protein builders'],
  [/\b80S\s+ribosome\b|\b80S\b|\bribosome\b/gi, 'protein builder'],
  [/\b28S\s+rRNA\b|\brRNA\b/gi, 'builder core'],
  [/\bAUG\s+start\s+codon\b|\bAUG\b/gi, 'start mark'],
  [/\bUGA\s+stop\s+codon\b|\bUGA\b/gi, 'stop mark'],
  [/\b5['’]?\s*UTR\b/gi, 'front leader strip'],
  [/\beIF5B(?:-GTP)?\b|\beIF2α\b|\beIF2\b|\bEF1α\b|\beEF2(?:·GTP)?\b/gi, 'builder helper'],
  [/\beRF1\b/gi, 'finish helper'],
  [/\bLAT1\b/gi, 'building-block doorway'],
  [/\bTRPM7\b/gi, 'mineral doorway'],
  [/\bTRiC\b|\bHsp40\b|\bmtHsp70\b|\bHsc70\/auxilin\b|\bGrp170\b/gi, 'folding helper'],
  [/\bBiP\s+Chaperone\b|\bChaperone\s+BiP\b/gi, 'folding helper'],
  [/\b(?:BiP|Hsp70)\s+chaperones\b|\bchaperones\s+(?:BiP|Hsp70)\b/gi, 'folding helpers'],
  [/\bCalnexin\b|\bCalreticulin\b/gi, 'folding helper'],
  [/\bProtein\s+Disulfide\s+Isomerase\s*\(?PDI\)?|\bPDI\b|\bEro1\b/gi, 'shape-lock helper'],
  [/\bIRE1\b|\bPERK\b/gi, 'overload sensor'],
  [/\bXBP1s?\b|\bATF4\b/gi, 'backup-helper signal'],
  [/\bSer51\b|\bSer133\b|\bSer15\/Ser20\b/gi, 'control switch'],
  [/\bHrd1\b/gi, 'exit-to-shredder doorway'],
  [/\bSERCA\b/gi, 'calcium pump'],
  [/\bAXER\/MAM\b|\bMAMs?\b/gi, 'power-bridge'],
  [/\bNuclear\s+Localization\s+Signal\s*\(?NLS\)?|\bNLS\b/gi, 'control-center address tag'],
  [/\bImportin-α\/β\b|\bImportin-[αβ]\b|\bImportins?\b/gi, 'control-center mail carrier'],
  [/\bRan-GEF\b|\bRan-GTP\b/gi, 'one-way delivery guide'],
  [/\bMitochondrial\s+Targeting\s+Sequences?\s*\(?MTS\)?|\bMTS\b/gi, 'powerhouse address tag'],
  [/\bTOM\s*\/\s*TIM23\b|\bTOM\s*\/\s*TIM\b|\bTOM20\b|\bTIM23\b|\bTOM\b|\bTIM\b/gi, 'powerhouse entry gate'],
  [/\bKDEL\b/gi, 'return-to-workshop tag'],
  [/\bSar1(?:-GTP)?\b|\bSec23\/24-Sec13\/31\b|\bSec23-24\/Sec13-31\b|\bSec23\/24\b|\bSec13\/31\b/gi, 'export bubble coat'],
  [/\bArf1(?:-COPI|\/COPI|-GTP)?\b/gi, 'return bubble coat'],
  [/\bUDP-GlcNAc\b|\bUDP-sugars\b|\bUDP\b/gi, 'sugar-tag supply'],
  [/\bKinesin-1\b|\bKinesin\b|\bDynein\b|\bMyosin\b/gi, 'cargo walker'],
  [/\bα\/β-tubulin\b|\btubulin\b/gi, 'highway track'],
  [/\bv-SNARE\s*(?:and|\/|&)\s*t-SNAREs?\b|\bsynaptobrevin\b|\bsyntaxin\/SNAP-25\b|\bsyntaxin\b|\bSNAP-25\b|\bv-SNARE\b|\bt-SNARE\b|\bv\/t-SNAREs?\b|\btrans-SNARE\b/gi, 'matching docking latches'],
  [/\bSynaptotagmin\s+VII\b|\bSynaptotagmin\b/gi, 'calcium fusion trigger'],
  [/\bG-Protein\s+Coupled\s+Receptor\s*\(?GPCR\)?|\b7-TM\b|\bGPCRs?\b|\bRTKs?\b|\bEGFR\b/gi, 'surface antenna'],
  [/\bGαsβγ\b|\bGαs-GTP\b|\bGαs\b|\bGβγ\b|\bG-protein\b/gi, 'signal relay runner'],
  [/\bguanine\s+nucleotide\s+exchange\s+factors?\s*\(?GEFs?\)?|\bRas-GEF\b|\bGEFs?\b/gi, 'switch flipper'],
  [/\bAdenylyl\s+Cyclase\b/gi, 'fast-alert maker'],
  [/\bProtein\s+Kinase\s+A\s*\(?PKA\)?|\bPKA\b/gi, 'fast signal activator'],
  [/\bR₂C₂\b/gi, 'four-part'],
  [/\bPDE\b/gi, 'alert clearer'],
  [/\bGrb2\s*\/\s*SOS\b|\bGrb2-SOS\b|\bGrb2\b|\bSOS\b|\bSH2\b/gi, 'signal linker'],
  [/\bRaf(?:\s*→\s*|[–\/-])MEK(?:\s*→\s*|[–\/-])ERK\b|\bRas-MAPK\b|\bMAPK\/ERK\b|\bMAPK\/CREB\b|\bphospho-ERK\b|\bRaf\b|\bMEK\b|\bERK\b|\bRas\b/gi, 'signal relay chain'],
  [/\bCREB\b|\bElk-1\b|\bCBP\/p300\b/gi, 'gene switch'],
  [/β-Arrestin\b|\bArrestin\b/gi, 'antenna rest-tagger'],
  [/\bGRK\b/gi, 'tired-antenna marker'],
  [/\bAP2\b/gi, 'basket linker'],
  [/\bPI\(4,5\)P[₂2]\b|\bPIP2\b/gi, 'surface anchor'],
  [/\bDynamin(?:\s+GTPase)?\b/gi, 'bubble pincher'],
  [/\bRab5(?:-GTP)?\b|\bEEA1\b/gi, 'incoming sorting guide'],
  [/\bRab11(?:-GTP)?\b/gi, 'return-to-surface guide'],
  [/\bE1→E2→E3\b|\bE3\s+Ubiquitin\s+Ligase\b|\bE3\s+ligase\b/gi, 'recycle tagger'],
  [/\b19S\b|\b20S\b|\b26S\b/gi, 'shredder'],
  [/\bPINK1\s*(?:and|\/)\s*Parkin\b|\bPINK1\b|\bParkin\b/gi, 'damaged-powerhouse flag'],
  [/\bLC3-II\b/gi, 'cleanup-bubble seal'],
  [/\bMitochondrial\s+Pyruvate\s+Carrier\s*\(?MPC\)?|\bMPC\b/gi, 'fuel doorway'],
  [/\bPDH\b/gi, 'fuel prepper'],
  [/\bComplexes\s+I,\s*III,?\s*and\s*IV\b|\bComplexes\s+I[–-]IV\b|\bComplex\s+(?:I|III|IV)\b|\bETC\b/gi, 'energy conveyor station'],
  [/\bFe-S\b|\bCoQ\b|\bubiquinol\s*\(QH[2₂]\)|\bQH[2₂]|\bubiquinol\b|\bubiquinone\b|\bcytochrome\s+bc[1₁]|\bCytochrome\s+c\s+oxidase\b|\bCytochrome\s+c\b/gi, 'energy carrier'],
  [/\bF₀F₁\b|\bF₀\b|\bF₁\b/gi, 'spinning'],
  [/\bAdenine\s+Nucleotide\s+Translocase\b|\bANT\b/gi, 'fuel export door'],
  [/\bATP\s+energy\b|\bGTP\/ATP\b|\bATP⁴⁻\b|\bADP³⁻\b|\bADP\b|\bGTP\b|\bGDP\b/gi, 'energy fuel'],
  [/\bΔp\b|\bΔψ\b/gi, 'power pressure'],
  [/\bAnnexin\s+A1\/A2\b|\bAnnexins?\b|\bDysferlin\b/gi, 'emergency patch responder'],
  [/\bALG-2\b|\bESCRT-III\b|\bESCRT\b|\bVPS4\b/gi, 'edge-trimming crew'],
  [/\bMRN\s*(?:and|\/)\s*ATM(?:\/ATR)?\b|\bMRN\b|\bATM\/ATR\b|\bATM\b|\bATR\b|\bChk2\b/gi, 'DNA damage alarm'],
  [/\bTP53\b|\bp53\b/gi, 'DNA Safety Guard'],
  [/\bp21\b|\bCyclin\s+E-CDK2\b|\bG1\/S-CDK\b|\bCDKs?\b|\bRb\b/gi, 'division brake'],
  [/\bG1\/S\b|\bS\/G2\b/gi, 'pre-copying'],
  [/\bNon-Homologous\s+End\s+Joining\s*\(?NHEJ\)?|\bNHEJ\b|\bKu70\/80\b|\bDNA-PKcs\b|\bXRCC4[–-]DNA\s+Ligase\s+IV\b|\bLigase\s+IV\b/gi, 'DNA mending crew'],
  [/\bMDM2\b/gi, 'brake-resetter'],
  [/\bPuma\/Bax\b/gi, 'emergency self-shutdown'],
  [/\bAPC\/C\b|\bsecurin\b|\bseparase\b/gi, 'division release signal'],
  [/\bCFTR\b/gi, 'salt channel'],

  [/\bK48(?:-linked)?[\s-]+poly-?ubiquitin(?:ated|ation)?\b|\bK48-?ubiquitinated\b/gi, 'recycle-tagged'],
  [/\bK48-?ubiquitination\b|\bK48-?Ubiquitin\b/gi, 'recycle tag'],
  [/\bOxidative\s+Phosphorylation\b/gi, 'Oxygen-Powered Energy Making'],
  [/\bhistone acetyltransferases\b/gi, 'DNA unpackers'],
  [/\bhistone acetyltransferase\b|\bHAT\b/gi, 'DNA unpacker'],
  [/\bchromatin remodeling\b/gi, 'unpacking DNA'],
  [/\bheterochromatin\b/gi, 'tightly locked DNA'],
  [/\beuchromatin\b/gi, 'open DNA'],
  [/\bchromatin\b/gi, 'packed DNA'],
  [/\bhistones\b/gi, 'DNA spools'],
  [/\bhistone\b/gi, 'DNA spool'],
  [/\bacetylation\b/gi, 'unlocking'],
  [/\bacetylated\b/gi, 'unlocked'],
  [/\bacetylate\b/gi, 'unlock'],
  [/\bmethylation\b/gi, 'locking tag'],
  [/\bmethylated\b/gi, 'locked'],
  [/\bRNA Polymerase II\b|\bRNA Pol II\b|\bPol II\b/gi, 'Gene Copier'],
  [/\bpre-mRNA\b/gi, 'draft message'],
  [/\bmRNA\b/gi, 'message ribbon'],
  [/\btRNA\b/gi, 'block carrier'],
  [/\bspliceosome\b/gi, 'message editor'],
  [/\bsplicing\b/gi, 'message editing'],
  [/\bintrons\b/gi, 'extra fillers'],
  [/\bintron\b/gi, 'extra filler'],
  [/\bexons\b/gi, 'kept instructions'],
  [/\bexon\b/gi, 'kept instruction'],
  [/\b5['’]? cap\b/gi, 'front safety cap'],
  [/\bpoly-?A tail\b/gi, 'tail shield'],
  [/\bnuclear pore complexes\b|\bnuclear pores\b/gi, 'control-center doorways'],
  [/\bnuclear pore complex\b|\bnuclear pore\b|\bNPC\b/gi, 'control-center doorway'],
  [/\bnuclear envelopes\b/gi, 'control-center walls'],
  [/\bnuclear envelope\b/gi, 'control-center wall'],
  [/\btranslocation\b/gi, 'passage across'],
  [/\btranscriptional\b|\btranscription\b/gi, 'gene copying'],
  [/\btranslation\b/gi, 'protein building'],
  [/\bpolypeptides\b/gi, 'new protein chains'],
  [/\bpolypeptide\b/gi, 'new protein chain'],
  [/\bamino acids\b/gi, 'protein building blocks'],
  [/\bamino acid\b/gi, 'protein building block'],
  [/\bnucleotides\b|\bdNTPs\b|\bNTPs\b/gi, 'code letters'],
  [/\bnucleotide\b|\bdNTP\b|\bNTP\b/gi, 'code letter'],
  [/\bsignal recognition particle\b|\bSRP\b/gi, 'address reader'],
  [/\bSec61 translocons\b|\btranslocons\b/gi, 'workshop doorways'],
  [/\bSec61 translocon\b|\bSec61\b|\btranslocon\b/gi, 'workshop doorway'],
  [/\bsignal peptides\b/gi, 'delivery address tags'],
  [/\bsignal peptide\b/gi, 'delivery address tag'],
  [/\bRough Endoplasmic Reticulum\b|\bRough ER\b/gi, 'Protein Workshop'],
  [/\bSmooth Endoplasmic Reticulum\b|\bSmooth ER\b/gi, 'Supply Factory'],
  [/\bendoplasmic reticulum\b|\bER lumen\b/gi, 'Protein Workshop'],
  [/\bchaperones\b/gi, 'folding helpers'],
  [/\bchaperone\b|\bBiP\b|\bHsp70\b/gi, 'folding helper'],
  [/\bglycosylates\b/gi, 'adds sugar labels to'],
  [/\bglycosylated\b/gi, 'sugar-labeled'],
  [/\bglycosylation\b/gi, 'sugar labeling'],
  [/\bglycans\b/gi, 'sugar labels'],
  [/\bglycan\b/gi, 'sugar label'],
  [/\bGolgi apparatus\b|\bGolgi stack\b|\bGolgi cisternae\b|\bGolgi\b/gi, 'Packing & Shipping Hub'],
  [/\bCOPII\b|\bCOPI\b/gi, 'delivery wrapper'],
  [/\bSNAREs\b/gi, 'docking latches'],
  [/\bSNARE\b/gi, 'docking latch'],
  [/\bsecretory vesicles\b|\bvesicles\b/gi, 'delivery bubbles'],
  [/\bsecretory vesicle\b|\bvesicle\b/gi, 'delivery bubble'],
  [/\bmicrotubules\b/gi, 'cell highways'],
  [/\bmicrotubule\b/gi, 'cell highway'],
  [/\bplasma membrane\b/gi, 'outer cell skin'],
  [/\bphospholipids\b/gi, 'skin-layer lipids'],
  [/\bphospholipid\b|\blipid bilayer\b/gi, 'outer skin layer'],
  [/\blipid rafts\b/gi, 'docking platforms'],
  [/\blipid raft\b/gi, 'docking platform'],
  [/\bcholesterol\b/gi, 'stabilizer'],
  [/\bextracellular ligands\b|\bligands\b/gi, 'outside signals'],
  [/\bextracellular ligand\b|\bligand\b/gi, 'outside signal'],
  [/\btransmembrane receptors\b/gi, 'surface antennas'],
  [/\btransmembrane receptor\b/gi, 'surface antenna'],
  [/\bkinase cascade\b|\bMAPK\b/gi, 'signal relay chain'],
  [/\bphosphorylates\b/gi, 'switches on'],
  [/\bphosphorylated\b/gi, 'switched on'],
  [/\bphosphorylate\b/gi, 'switch on'],
  [/\bphosphorylation\b/gi, 'switch-on activation'],
  [/\bcAMP\b/gi, 'fast alert signal'],
  [/\bclathrin\b/gi, 'pickup basket'],
  [/\bendocytosis\b/gi, 'pulling inside'],
  [/\bendosomes\b/gi, 'incoming mailrooms'],
  [/\bendosome\b/gi, 'incoming mailroom'],
  [/\bV-ATPase\b/gi, 'acid pump'],
  [/\blysosomes\b/gi, 'recycling centers'],
  [/\blysosome\b|\bautolysosome\b/gi, 'recycling center'],
  [/\bautophagosomes\b/gi, 'cleanup bubbles'],
  [/\bautophagosome\b|\bautophagy\b/gi, 'cleanup bubble'],
  [/\bmitophagy\b/gi, 'old powerhouse cleanup'],
  [/\bproteasomes\b/gi, 'waste shredders'],
  [/\bproteasome\b/gi, 'waste shredder'],
  [/\bpoly-?ubiquitin\b|\bubiquitination\b|\bubiquitinated\b|\bubiquitin\b|\bK48\b/gi, 'recycle tag'],
  [/\bERAD\b/gi, 'workshop cleanup'],
  [/\bUPR\b|\bunfolded protein response\b/gi, 'overload alarm'],
  [/\bGLUT transporter\b|\bGLUT\b/gi, 'sugar doorway'],
  [/\bglycolysis\b/gi, 'sugar breakdown'],
  [/\bpyruvate\b/gi, 'fuel packet'],
  [/\bTCA cycle\b|\bKrebs cycle\b/gi, 'fuel furnace'],
  [/\belectron transport chain\b/gi, 'energy conveyor'],
  [/\bproton-?motive force\b|\bproton gradient\b/gi, 'stored power pressure'],
  [/\bchemiosmotic\b/gi, 'power-driven'],
  [/\bATP Synthases\b/gi, 'energy turbines'],
  [/\bATP Synthase\b/gi, 'Energy Turbine'],
  [/\bATP\b/gi, 'energy fuel'],
  [/\bNADH\b|\bFADH[₂2]\b|\bNAD\+\b|\bNAD⁺\b|\bFAD\b/gi, 'charged battery'],
  [/\bmitochondria\b/gi, 'powerhouses'],
  [/\bmitochondrion\b/gi, 'powerhouse'],
  [/\bmitochondrial\b/gi, 'powerhouse'],
  [/\bcristae\b/gi, 'inner folds'],
  [/\bcytokinesis\b/gi, 'splitting into two cells'],
  [/\bmitosis\b/gi, 'cell division'],
  [/\bcentrosomes\b/gi, 'pulling anchors'],
  [/\bcentrosome\b/gi, 'pulling anchor'],
  [/\bchromatids\b|\bchromosomes\b/gi, 'DNA bundles'],
  [/\bchromatid\b|\bchromosome\b/gi, 'DNA bundle'],
  [/\bliving eukaryotic\b/gi, 'living'],
  [/\beukaryotic\b/gi, 'living'],
  [/\bcytosol(?:ic)?\b|\bcytoplasm(?:ic)?\b/gi, 'cell fluid'],
  [/\bmolecular\b/gi, 'tiny'],
  [/\borganelles\b/gi, 'cell rooms'],
  [/\borganelle\b/gi, 'cell room'],
  [/\bhomeostasis\b/gi, 'healthy balance'],
  [/\bglutathione\b|\bGSH\/GSSG\b|\bGSH:GSSG\b|\bGSH\b|\bROS\b/gi, 'stress cleaner'],
];

/**
 * Process Flow English mode: names biological processes and causal flow WITHOUT naming
 * specific genes, protein complexes, or biochemical acronyms.
 */
const PROCESS_EN_RULES: ReplacementRule[] = [
  [/\bHAT\s*\(Histone Acetyltransferase\)/gi, 'chromatin-opening enzyme'],
  [/\bHistone\s+lysine\s+demethylases?\s*\(?KDMs?\)?/gi, 'chromatin-unlocking enzymes'],
  [/\bJmjC\s+histone\s+demethylases?\b/gi, 'chromatin-unlocking enzymes'],
  [/\bH3K9\s+trimethylation\b|\bH3K9me3\b|\bH3K27ac\b|\bH3K9\b/gi, 'silencing chromatin mark'],
  [/\bHP1\b/gi, 'chromatin-compacting factor'],
  [/\bKDMs?\b/gi, 'chromatin-unlocking enzyme'],
  [/\bSWI\/SNF\b/gi, 'chromatin-remodeling unit'],
  [/\bFACT\s+histone\s+chaperones?\b|\bFACT\b/gi, 'chromatin-handling helper'],
  [/\bAcetyl-CoA\b/gi, 'opening chemical tag'],
  [/\bACLY\b/gi, 'opening-tag generator'],
  [/\bHDAC\b/gi, 'chromatin-closing enzyme'],
  [/\bMediator\s+complex\b|\bMediator\b/gi, 'regulatory bridge'],
  [/\bCohesin\b/gi, 'DNA-looping ring'],
  [/\bTATA-binding\s+protein\s*\(?TBP\)?|\bTFIID\s*\(?TBP\)?|\bTFIID\b|\bTBP\b|\bTFIIB\b/gi, 'start-site assembly factor'],
  [/\bTFIIH\s+(?:kinase|helicase)?\b|\bTFIIH\b/gi, 'transcription-release switch'],
  [/\bTATA\b/gi, 'promoter start'],
  [/\bCTD\s+Ser5\b|\bSer5\b|\bCTD\b/gi, 'release tail switch'],
  [/\b5['’]?\s*(?:7-)?methylguanosine\s+cap\b|\b5['’]?\s*m7G\s+cap\b|\bm7G\b/gi, 'leading protective cap'],
  [/\bCap-Binding\s+Complex\s*\(?CBC\)?|\bCBC\b/gi, 'cap-binding unit'],
  [/\bU1\/U2\/U6\s+snRNPs?\b|\bU1–U6\s+snRNPs?\b|\bU4\/U6·U5\s+tri-snRNPs?\b|\bU1\s*(?:and|&)\s*U2\s+snRNPs?\b|\bU1\/U2\s+snRNPs?\b|\bU1\s*(?:and|&|\/)\s*U2\b|\bU2\/U6\s+snRNA\b|\bU2\/U6\b|\bU1\s+snRNP\b|\bU2\s+snRNP\b|\btri-snRNPs?\b|\bsnRNPs?\b|\bsnRNA\b/gi, 'splicing recognition unit'],
  [/\bSR\s+Splicing\s+Factors?\b/gi, 'splicing guides'],
  [/\bExon\s+Junction\s+Complex(?:es)?\b|\bEJC\b/gi, 'spliced-junction mark'],
  [/\bAAUAAA\b/gi, 'tail-cleavage signal'],
  [/\bCPSF\b/gi, 'tail-processing unit'],
  [/\bPoly-A\s+Binding\s+Proteins?\s*\(?PABP\)?|\bPABP\b/gi, 'tail-stabilizing factor'],
  [/\bTREX\s+complex\b|\bTREX\b/gi, 'export-loading unit'],
  [/\bNXF1\s*\/\s*NXT1\b|\bNXF1\b|\bNXT1\b/gi, 'nuclear export carrier'],
  [/\bDEAD-box\s+RNA\s+helicases?\s*\(?Dbp5\)?|\bDbp5\b/gi, 'export-release motor'],
  [/\bS-adenosylmethionine\s*\(?SAM\)?|\bSAM\b/gi, 'cap-protection donor'],
  [/\bmRNPs?\b/gi, 'mature genetic message'],
  [/\bFG-repeat\s+nucleoporins?\b|\bFG-nucleoporins?\b|\bFG-repeats?\b|\bFG-Mesh\b/gi, 'selective pore barrier'],
  [/\bAminoacyl-tRNA\s+Synthetases?\b|\baaRS\b/gi, 'amino-acid matching enzyme'],
  [/\baminoacyl-tRNAs?\b/gi, 'loaded amino-acid carrier'],
  [/\bpeptidyl-tRNAs?\b/gi, 'growing-chain carrier'],
  [/\beIF2·GTP·Met-tRNA[ᵢi]?\b|\bMet-tRNA[ᵢi]?\b/gi, 'initiator amino-acid carrier'],
  [/\b43S\s+pre-initiation\s+complex\b|\b43S\s+complex\b|\b43S\b/gi, 'start-scanning assembly'],
  [/\b40S\s+and\s+60S\s+ribosomal\s+subunits\b|\b40S\s*\+\s*60S\b/gi, 'small and large assembly subunits'],
  [/\b40S\s+small\s+(?:ribosomal\s+)?subunit\b|\b40S\b/gi, 'small assembly subunit'],
  [/\b60S\s+large\s+(?:ribosomal\s+)?subunit\b|\b60S\b/gi, 'large assembly subunit'],
  [/\b80S\s+ribosomes\b|\b70S\s+ribosomes\b/gi, 'protein-assembly units'],
  [/\b80S\s+ribosome\b|\b80S\b/gi, 'protein-assembly unit'],
  [/\b28S\s+rRNA\b|\brRNA\b/gi, 'catalytic assembly core'],
  [/\bAUG\s+start\s+codon\b|\bAUG\b/gi, 'translation start point'],
  [/\bUGA\s+stop\s+codon\b|\bUGA\b/gi, 'translation stop signal'],
  [/\b5['’]?\s*UTR\b/gi, 'leading untranslated stretch'],
  [/\beIF5B(?:-GTP)?\b|\beIF2α\b|\beIF2\b|\bEF1α\b|\beEF2(?:·GTP)?\b/gi, 'translation-control factor'],
  [/\beRF1\b/gi, 'translation release factor'],
  [/\bLAT1\b/gi, 'amino-acid intake channel'],
  [/\bTRPM7\b/gi, 'magnesium intake channel'],
  [/\bTRiC\b|\bHsp40\b|\bmtHsp70\b|\bHsc70\/auxilin\b|\bGrp170\b|\bBiP\b|\bHsp70\b|\bCalnexin\b|\bCalreticulin\b/gi, 'folding guide'],
  [/\bProtein\s+Disulfide\s+Isomerase\s*\(?PDI\)?|\bPDI\b|\bEro1\b/gi, 'bond-stabilizing enzyme'],
  [/\bIRE1\b|\bPERK\b/gi, 'folding-stress sensor'],
  [/\bXBP1s?\b|\bATF4\b/gi, 'folding-capacity signal'],
  [/\bSer51\b|\bSer133\b|\bSer15\/Ser20\b/gi, 'regulatory site'],
  [/\bHrd1\b/gi, 'quality-control exit channel'],
  [/\bSERCA\b/gi, 'compartment calcium pump'],
  [/\bAXER\/MAM\b|\bMAMs?\b/gi, 'inter-organelle energy bridge'],
  [/\bNuclear\s+Localization\s+Signal\s*\(?NLS\)?|\bNLS\b/gi, 'nuclear destination tag'],
  [/\bImportin-α\/β\b|\bImportin-[αβ]\b|\bImportins?\b/gi, 'nuclear import carrier'],
  [/\bRan-GEF\b|\bRan-GTP\b/gi, 'directional nuclear gradient'],
  [/\bMitochondrial\s+Targeting\s+Sequences?\s*\(?MTS\)?|\bMTS\b/gi, 'energy-organelle destination tag'],
  [/\bTOM\s*\/\s*TIM23\b|\bTOM\s*\/\s*TIM\b|\bTOM20\b|\bTIM23\b|\bTOM\b|\bTIM\b/gi, 'mitochondrial import channel'],
  [/\bKDEL\b/gi, 'compartment-return tag'],
  [/\bSar1(?:-GTP)?\b|\bSec23\/24-Sec13\/31\b|\bSec23-24\/Sec13-31\b|\bSec23\/24\b|\bSec13\/31\b/gi, 'forward vesicle coat'],
  [/\bArf1(?:-COPI|\/COPI|-GTP)?\b/gi, 'return vesicle coat'],
  [/\bUDP-GlcNAc\b|\bUDP-sugars\b|\bUDP\b/gi, 'surface-tag sugar donor'],
  [/\bKinesin-1\b|\bKinesin\b|\bDynein\b|\bMyosin\b/gi, 'cytoskeletal transport motor'],
  [/\bα\/β-tubulin\b|\btubulin\b/gi, 'microtubule rail'],
  [/\bv-SNARE\s*(?:and|\/|&)\s*t-SNAREs?\b|\bsynaptobrevin\b|\bsyntaxin\/SNAP-25\b|\bsyntaxin\b|\bSNAP-25\b|\bv-SNARE\b|\bt-SNARE\b|\bv\/t-SNAREs?\b|\btrans-SNARE\b/gi, 'complementary membrane-docking locks'],
  [/\bSynaptotagmin\s+VII\b|\bSynaptotagmin\b/gi, 'calcium-triggered fusion sensor'],
  [/\bG-Protein\s+Coupled\s+Receptor\s*\(?GPCR\)?|\b7-TM\b|\bGPCRs?\b|\bRTKs?\b|\bEGFR\b/gi, 'surface signal receptor'],
  [/\bGαsβγ\b|\bGαs-GTP\b|\bGαs\b|\bGβγ\b|\bG-protein\b/gi, 'signal-relay partner'],
  [/\bguanine\s+nucleotide\s+exchange\s+factors?\s*\(?GEFs?\)?|\bRas-GEF\b|\bGEFs?\b/gi, 'signal-switching activator'],
  [/\bAdenylyl\s+Cyclase\b/gi, 'internal-messenger generator'],
  [/\bProtein\s+Kinase\s+A\s*\(?PKA\)?|\bPKA\b/gi, 'primary signal-relay enzyme'],
  [/\bR₂C₂\b/gi, 'four-subunit'],
  [/\bPDE\b/gi, 'signal-resetting enzyme'],
  [/\bGrb2\s*\/\s*SOS\b|\bGrb2-SOS\b|\bGrb2\b|\bSOS\b|\bSH2\b/gi, 'pathway-coupling adaptor'],
  [/\bRaf(?:\s*→\s*|[–\/-])MEK(?:\s*→\s*|[–\/-])ERK\b|\bRas-MAPK\b|\bMAPK\/ERK\b|\bMAPK\/CREB\b|\bphospho-ERK\b|\bRaf\b|\bMEK\b|\bERK\b|\bRas\b/gi, 'signal-relay cascade'],
  [/\bCREB\b|\bElk-1\b|\bCBP\/p300\b/gi, 'nuclear gene-response switch'],
  [/β-Arrestin\b|\bArrestin\b/gi, 'receptor-silencing adaptor'],
  [/\bGRK\b/gi, 'overstimulation-tagging enzyme'],
  [/\bAP2\b/gi, 'intake-coat adaptor'],
  [/\bclathrin-coated\s+pit\b/gi, 'coated uptake pocket'],
  [/\bclathrin\b/gi, 'uptake coat lattice'],
  [/\bPI\(4,5\)P[₂2]\b|\bPIP2\b/gi, 'membrane anchor lipid'],
  [/\bDynamin(?:\s+GTPase)?\b/gi, 'vesicle-scission ring'],
  [/\bRab5(?:-GTP)?\b|\bEEA1\b/gi, 'early-endosome sorting tag'],
  [/\bRab11(?:-GTP)?\b/gi, 'surface-recycling tag'],
  [/\bE1→E2→E3\b|\bE3\s+Ubiquitin\s+Ligase\b|\bE3\s+ligase\b/gi, 'disposal-tagging unit'],
  [/\b19S\b|\b20S\b|\b26S\b/gi, 'breakdown'],
  [/\bPINK1\s*(?:and|\/)\s*Parkin\b|\bPINK1\b|\bParkin\b/gi, 'organelle-damage sensor'],
  [/\bLC3-II\b/gi, 'autophagy-sealing coat'],
  [/\bMitochondrial\s+Pyruvate\s+Carrier\s*\(?MPC\)?|\bMPC\b/gi, 'fuel-import channel'],
  [/\bPDH\b/gi, 'fuel-preparation enzyme'],
  [/\bComplexes\s+I,\s*III,?\s*and\s*IV\b|\bComplexes\s+I[–-]IV\b|\bComplex\s+(?:I|III|IV)\b|\bETC\b/gi, 'respiratory-chain station'],
  [/\bFe-S\b|\bCoQ\b|\bubiquinol\s*\(QH[2₂]\)|\bQH[2₂]|\bubiquinol\b|\bubiquinone\b|\bcytochrome\s+bc[1₁]|\bCytochrome\s+c\s+oxidase\b|\bCytochrome\s+c\b/gi, 'electron-transfer carrier'],
  [/\bF₀F₁\b|\bF₀\b|\bF₁\b/gi, 'rotary'],
  [/\bAdenine\s+Nucleotide\s+Translocase\b|\bANT\b/gi, 'energy-export channel'],
  [/\bATP⁴⁻\b|\bADP³⁻\b/gi, 'cell energy'],
  [/\bΔp\b|\bΔψ\b/gi, 'membrane energy gradient'],
  [/\bAnnexin\s+A1\/A2\b|\bAnnexins?\b|\bDysferlin\b/gi, 'calcium breach responder'],
  [/\bALG-2\b|\bESCRT-III\b|\bESCRT\b|\bVPS4\b/gi, 'membrane-trimming complex'],
  [/\bMRN\s*(?:and|\/)\s*ATM(?:\/ATR)?\b|\bMRN\b|\bATM\/ATR\b|\bATM\b|\bATR\b|\bChk2\b/gi, 'DNA-damage sensor'],
  [/\bTP53\b|\bp53\b/gi, 'checkpoint guardian'],
  [/\bp21\b|\bCyclin\s+E-CDK2\b|\bG1\/S-CDK\b|\bCDKs?\b|\bRb\b/gi, 'cycle-pause regulator'],
  [/\bG1\/S\b|\bS\/G2\b/gi, 'pre-replication'],
  [/\bNon-Homologous\s+End\s+Joining\s*\(?NHEJ\)?|\bNHEJ\b|\bKu70\/80\b|\bDNA-PKcs\b|\bXRCC4[–-]DNA\s+Ligase\s+IV\b|\bLigase\s+IV\b/gi, 'DNA-break repair pathway'],
  [/\bMDM2\b/gi, 'checkpoint-reset regulator'],
  [/\bPuma\/Bax\b/gi, 'programmed cell-death trigger'],
  [/\bAPC\/C\b|\bsecurin\b|\bseparase\b/gi, 'chromosome-separation trigger'],
  [/\bCFTR\b/gi, 'ion-transport channel'],

  [/\bhistone acetyltransferases\b/gi, 'chromatin-opening enzymes'],
  [/\bhistone acetyltransferase\b|\bHAT\b/gi, 'chromatin-opening enzyme'],
  [/\bheterochromatin\b/gi, 'silenced DNA region'],
  [/\beuchromatin\b/gi, 'accessible DNA region'],
  [/\bRNA Polymerase II\b|\bRNA Pol II\b|\bPol II\b/gi, 'gene-copying complex'],
  [/\bpre-mRNA\b/gi, 'unprocessed gene copy'],
  [/\bmRNA\b/gi, 'genetic message'],
  [/\btRNA\b/gi, 'amino-acid carrier'],
  [/\bspliceosome\b/gi, 'message-editing complex'],
  [/\b5['’]? cap\b/gi, 'leading protective cap'],
  [/\bpoly-?A tail\b/gi, 'stabilizing tail'],
  [/\bNPC\b/gi, 'nuclear transport gate'],
  [/\bSRP\b/gi, 'destination-tag reader'],
  [/\bSec61 translocons\b|\btranslocons\b/gi, 'membrane entry channels'],
  [/\bSec61 translocon\b|\bSec61\b|\btranslocon\b/gi, 'membrane entry channel'],
  [/\bglycosylation\b/gi, 'surface-tag attachment'],
  [/\bglycosylated\b/gi, 'surface-tagged'],
  [/\bCOPII\b|\bCOPI\b/gi, 'transport vesicle coat'],
  [/\bSNAREs\b/gi, 'membrane-docking locks'],
  [/\bSNARE\b/gi, 'membrane-docking lock'],
  [/\bMAPK\b/gi, 'signal-relay cascade'],
  [/\bphosphorylation\b/gi, 'signal-switch activation'],
  [/\bphosphorylated\b/gi, 'activated'],
  [/\bcAMP\b/gi, 'internal messenger'],
  [/\bclathrin\b/gi, 'intake coat'],
  [/\bV-ATPase\b/gi, 'acidifying proton pump'],
  [/\bK48(?:-linked)? poly-?ubiquitin\b|\bpoly-?ubiquitin\b|\bK48\b/gi, 'disposal tag chain'],
  [/\bERAD\b/gi, 'quality-control export'],
  [/\bUPR\b/gi, 'folding-stress response'],
  [/\bGLUT\b/gi, 'glucose intake channel'],
  [/\bNADH\b|\bFADH[₂2]\b|\bNAD\+\b|\bNAD⁺\b|\bFAD\b/gi, 'energy carrier'],
  [/\bATP\b/gi, 'cell energy'],
  [/\bdNTPs?\b|\bNTPs?\b/gi, 'DNA/RNA building units'],
  [/\bGSH\/GSSG\b|\bGSH:GSSG\b|\bGSH\b|\bROS\b/gi, 'oxidative stress'],
];

/**
 * Plural-aware, gender-aware, and part-of-speech-aware rules for Simple Spanish mode.
 * Zero gene names, zero protein-complex names, zero biochemical jargon.
 */
const SIMPLE_ES_RULES: ReplacementRule[] = [
  // Referencias de herramientas dentro de objetivos, pistas y avisos de guía en vivo
  [/\bPlegar\s*\/\s*Chaperona(\s*\[4\])?/gi, 'Dar forma$1'],
  [/\bReclutar\s*\/\s*Unir(\s*\[2\])?/gi, 'Conectar$1'],
  [/\bCatalizar\s*\/\s*Modificar(\s*\[3\])?/gi, 'Activar / cambiar$1'],
  [/\bCatalizar\s*\[3\]/gi, 'Activar / cambiar [3]'],
  [/\bTransportar\s*\/\s*Acoplar(\s*\[5\])?/gi, 'Mover / entregar$1'],
  [/\bTransportar\s*\[5\]/gi, 'Mover / entregar [5]'],
  [/\bDegradar\s*\/\s*Reciclar(\s*\[6\])?/gi, 'Limpiar y reciclar$1'],
  [/\bEjecutar\s+Acción\s+Molecular\b/gi, 'Usar herramienta'],

  // Compuestos largos de genes y complejos primero (cero fugas de siglas ni nombres técnicos)
  [/\bHAT\s*\(Acetiltransferasa de Histonas\)/gi, 'desempaquetadora del ADN'],
  [/\blas\s+HAT\b/gi, 'las desempaquetadoras del ADN'],
  [/\bHATs\b/gi, 'desempaquetadoras del ADN'],
  [/\bhistona\s+desmetilasas?\s*\(?KDMs?\)?/gi, 'quitacandados del ADN'],
  [/\btrimetilación\s+H3K9\b|\bH3K9me3\b|\bH3K27ac\b|\bH3K9\b/gi, 'candado químico'],
  [/\bHP1\b/gi, 'broche de cierre'],
  [/\bKDMs?\b/gi, 'quitacandados'],
  [/\bSWI\/SNF\b/gi, 'deslizador de bobinas'],
  [/\bFACT\b/gi, 'guía de bobinas'],
  [/\bAcetil-CoA\b/gi, 'etiqueta de apertura'],
  [/\bACLY\b/gi, 'fábrica de etiquetas de apertura'],
  [/\bHDAC\b/gi, 'enzima de cierre del ADN'],
  [/\bcomplejo\s+Mediador\b|\bMediador\b/gi, 'puente de refuerzo'],
  [/\bcohesina\b/gi, 'anillo sujetador del ADN'],
  [/\bproteína\s+de\s+unión\s+a\s+TATA\s*\(?TBP\)?|\bTBP\/TFIID\b|\bTFIID\s*\(?TBP\)?|\bTFIID\b|\bTBP\b|\bTFIIB\b/gi, 'buscador del punto de inicio'],
  [/\b(?:la\s+)?(?:quinasa|helicasa)\s+TFIIH\b|\bTFIIH\b/gi, 'interruptor de arranque'],
  [/\bTATA\b/gi, 'inicio'],
  [/\b(?:cola\s+)?CTD\s+Ser5\b|\bSer5\b|\bCTD\b/gi, 'cola de arranque'],
  [/\b(?:caperuza\s+)?5['’]?\s*(?:de\s+)?7-metilguanosina\b|\bcaperuza\s+5['’]?\s*m7G\b|\bm7G\b/gi, 'tapa protectora inicial'],
  [/\bcomplejo\s+CBC\b|\bCBC\b/gi, 'sujetador de tapa'],
  [/\btri-snRNPs?\s+U4\/U6·U5\b|\bsnRNPs?\s+U1[–\/]U[26]\b|\bU1\/U2\s+snRNPs?\b|\bU1\s*(?:y|&)\s*U2\s+snRNPs?\b|\bU1\s+snRNP\b|\bU2\s+snRNP\b|\bU1\s*(?:y|&|\/)\s*U2\b|\bU2\/U6\b|\bsnRNPs?\b|\bsnRNA\b/gi, 'recortadores de mensajes'],
  [/\bFactores\s+SR\b/gi, 'guías de recorte'],
  [/\bcomplejos?\s+EJC\b|\bEJC\b/gi, 'sello de edición'],
  [/\bAAUAAA\b/gi, 'marca final'],
  [/\bCPSF\b/gi, 'cortador final'],
  [/\bPABP\b/gi, 'escudo trasero'],
  [/\bcomplejo\s+TREX\b|\bTREX\b/gi, 'cargador de salida'],
  [/\bNXF1\s*\/\s*NXT1\b|\bNXF1\b|\bNXT1\b/gi, 'pase de salida'],
  [/\bhelicasas?\s+DEAD-box\s*\(?Dbp5\)?|\bhelicasa\s+Dbp5\b|\bDbp5\b/gi, 'jalador de salida'],
  [/\bS-adenosilmetionina\s*\(?SAM\)?|\bSAM\b/gi, 'material de tapa'],
  [/\bmRNPs?\b/gi, 'mensaje empacado'],
  [/\bnucleoporinas\s+FG\b|\brepeticiones\s+FG\b|\bbarrera\s+FG\b|\bmalla\s+FG\b/gi, 'filtro de la puerta'],
  [/\bAminoacil-ARNt\s+sintasas?\b|\bAminoacil-ARNt\s+sintetasas?\b|\baaRS\b/gi, 'clasificadora de bloques'],
  [/\baminoacil-ARNts?\b/gi, 'transportador cargado'],
  [/\bpeptidil-ARNts?\b/gi, 'transportador de cadena'],
  [/\beIF2·GTP·Met-ARNt[ᵢi]?\b|\bMet-ARNt[ᵢi]?\b/gi, 'transportador inicial'],
  [/\bcomplejo\s+(?:de\s+preiniciación\s+|de\s+iniciación\s+)?43S\b|\b43S\b/gi, 'buscador del inicio'],
  [/\bsubunidades\s+(?:ribosómicas\s+)?40S\s*(?:y|\+)\s*60S\b|\b40S\s*\+\s*60S\b/gi, 'las dos mitades del constructor'],
  [/\bsubunidad\s+menor\s+40S\b|\b40S\b/gi, 'mitad pequeña del constructor'],
  [/\bsubunidad\s+(?:mayor|catalítica)\s+60S\b|\b60S\b/gi, 'mitad grande del constructor'],
  [/\bribosomas\s+(?:80S|70S)\b|\bribosomas\b/gi, 'constructores de proteínas'],
  [/\bribosoma\s+(?:80S|70S)\b|\b80S\b|\b70S\b|\bribosoma\b/gi, 'constructor de proteínas'],
  [/\bARNr\s+28S\b|\b28S\b|\bARNr\b/gi, 'centro del constructor'],
  [/\bcodón\s+(?:de\s+inicio\s+)?AUG\b|\bAUG\b/gi, 'marca de inicio'],
  [/\bcodón\s+de\s+parada\s+UGA\b|\bUGA\b/gi, 'marca de final'],
  [/\bregión\s+5['’]?\s*UTR\b|\b5['’]?\s*UTR\b/gi, 'tramo inicial'],
  [/\beIF5B(?:-GTP)?\b|\beIF2α\b|\beIF2\b|\bEF1α\b|\beEF2(?:·GTP)?\b/gi, 'motor de avance'],
  [/\bfactor\s+eRF1\b|\beRF1\b/gi, 'asistente de cierre'],
  [/\bLAT1\b/gi, 'puerta de bloques'],
  [/\bTRPM7\b/gi, 'puerta de minerales'],
  [/\bHsp40\b|\bmtHsp70\b|\bGrp170\b|\bHsc70\/auxilin\b/gi, 'asistente de plegado'],
  [/\bBiP\s*\/\s*Calnexina\b|\bBiP\s+y\s+Calnexina\b/gi, 'las asistentes de plegado'],
  [/\bCalnexina\b|\bCalreticulina\b/gi, 'asistente de plegado'],
  [/\bproteína\s+disulfuro\s+isomerasa\s*\(?PDI\)?|\bPDI\b|\bEro1\b/gi, 'asistente de amarre'],
  [/\bIRE1\b|\bPERK\b/gi, 'sensor de sobrecarga'],
  [/\bXBP1s?\b|\bATF4\b/gi, 'señal de refuerzo'],
  [/\bSer51\b|\bSer133\b|\bSer15\/Ser20\b/gi, 'interruptor de control'],
  [/\bHrd1\b/gi, 'puerta al triturador'],
  [/\bSERCA\b/gi, 'bomba de calcio'],
  [/\bAXER\/MAM\b|\bMAMs?\b/gi, 'puente de energía'],
  [/\bseñal\s+(?:básica\s+)?de\s+localización\s+nuclear\s*\(?NLS\)?|\bNLS\b/gi, 'etiqueta del centro de control'],
  [/\bImportina-α\/β\b|\bImportina-[αβ]\b|\bImportinas?\b/gi, 'mensajera del centro de control'],
  [/\bRan-GEF\b|\bRan-GTP\b/gi, 'guía de dirección'],
  [/\bsecuencia\s+de\s+direccionamiento\s+mitocondrial\s*\(?MTS\)?|\bMTS\b/gi, 'etiqueta de la central de energía'],
  [/\bTOM\s*\/\s*TIM23\b|\bTOM\s*\/\s*TIM\b|\bTOM20\b|\bTIM23\b|\bTOM\b|\bTIM\b/gi, 'puerta de la central de energía'],
  [/\bKDEL\b/gi, 'etiqueta de regreso al taller'],
  [/\bSar1(?:-GTP)?\b|\bSec23\/24\b|\bSec23-24\b|\bSec13\/31\b|\bSec13-31\b/gi, 'cubierta de salida'],
  [/\bArf1(?:-COPI|\/COPI|-GTP)?\b/gi, 'cubierta de regreso'],
  [/\bUDP-GlcNAc\b|\bazúcares\s+UDP\b|\bUDP\b/gi, 'azúcares de etiqueta'],
  [/\bQuinesina-1\b|\bQuinesina\b|\bDineína\b|\bMiosina\b/gi, 'portador sobre rieles'],
  [/\bprotofilamentos\s+de\s+tubulina\b|\btubulina\b/gi, 'rieles internos'],
  [/\bv-SNARE\s*(?:y|\/|&)\s*t-SNAREs?\b|\bsinaptobrevina\b|\bsintaxina\/SNAP-25\b|\bsintaxina\b|\bSNAP-25\b|\bv-SNARE\b|\bt-SNARE\b|\bv\/t-SNAREs?\b/gi, 'cierres de entrega'],
  [/\bSinaptotagmina\s+VII\b|\bSinaptotagmina\b/gi, 'disparador de parche'],
  [/\bReceptor\s+Acoplado\s+a\s+Proteína\s+G\s*\(?GPCR\)?|\bGPCRs?\b|\bRTKs?\b|\bEGFR\b/gi, 'sensor de superficie'],
  [/\bGαsβγ\b|\bGαs-GTP\b|\bGαs\b|\bGβγ\b|\bproteína\s+G\b/gi, 'corredor de relevos'],
  [/\bAdenilil\s+Ciclasa\b/gi, 'fábrica de avisos rápidos'],
  [/\bProteína\s+Quinasa\s+A\s*\(?PKA\)?|\bPKA\b/gi, 'activador rápido'],
  [/\bR₂C₂\b/gi, 'de cuatro piezas'],
  [/\bPDE\b/gi, 'apagador de avisos'],
  [/\bGrb2\s*\/\s*SOS\b|\bGrb2-SOS\b|\bGrb2\b|\bSOS\b|\bSH2\b/gi, 'conector de señales'],
  [/\bRaf(?:\s*→\s*|[–\/-])MEK(?:\s*→\s*|[–\/-])ERK\b|\bRas-MAPK\b|\bMAPK\/ERK\b|\bMAPK\/CREB\b|\bfosfo-ERK\b|\bRaf\b|\bMEK\b|\bERK\b|\bRas\b/gi, 'cadena de relevo'],
  [/\bCREB\b|\bElk-1\b|\bCBP\/p300\b/gi, 'interruptor de genes'],
  [/β-Arrestina\b|\bArrestina\b/gi, 'etiqueta de descanso'],
  [/\bGRK\b/gi, 'marca de cansancio'],
  [/\bAP2\b/gi, 'conector de canasta'],
  [/\bPI\(4,5\)P[₂2]\b|\bPIP2\b/gi, 'anclaje de membrana'],
  [/\bDinamina\b/gi, 'pinza separadora'],
  [/\bRab5(?:-GTP)?\b|\bEEA1\b/gi, 'guía de clasificación'],
  [/\bRab11(?:-GTP)?\b/gi, 'guía de regreso'],
  [/\bE1→E2→E3\b|\bE3\s+Ubiquitina\s+Ligasa\b|\bE3\s+Ligasa\b|\bligasa\s+E3\b/gi, 'etiquetadora de reciclaje'],
  [/\b19S\b|\b20S\b|\b26S\b/gi, 'triturador'],
  [/\bPINK1\s*(?:y|\/)\s*Parkin\b|\bPINK1\b|\bParkin\b/gi, 'marca de avería'],
  [/\bLC3-II\b/gi, 'sello del globo de limpieza'],
  [/\bTransportador\s+Mitocondrial\s+de\s+Piruvato\s*\(?MPC\)?|\bMPC\b/gi, 'puerta de combustible'],
  [/\bPDH\b/gi, 'preparador de combustible'],
  [/\bComplejos\s+I,\s*III\s*y\s*IV\b|\bComplejos\s+I[–-]IV\b|\bComplejo\s+(?:I|III|IV)\b|\bComplejo\s+Respiratorio\s+I\b/gi, 'estación de energía'],
  [/\bFe-S\b|\bCoQ\b|\bubiquinol\s*\(QH[2₂]\)|\bQH[2₂]|\bubiquinol\b|\bubiquinona\b|\bCitocromo\s+c\s+oxidasa\b|\bCitocromo\s+c\b/gi, 'portador de energía'],
  [/\bF₀F₁\b|\bF₀\b|\bF₁\b/gi, 'giratoria'],
  [/\bTranslocasa\s+ANT\b|\bantiportador\s+ANT\b|\bANT\b/gi, 'puerta de salida de combustible'],
  [/\bΔp\b|\bΔψ\b/gi, 'presión de energía'],
  [/\bAnexinas?\b|\bDisferlina\b/gi, 'equipo de emergencia'],
  [/\bALG-2\b|\bESCRT-III\b|\bESCRT\b|\bVPS4\b/gi, 'equipo recortador'],
  [/\bMRN\s*(?:y|\/)\s*ATM(?:\/ATR)?\b|\bMRN\b|\bATM\/ATR\b|\bATM\b|\bATR\b|\bChk2\b/gi, 'alarma de rotura del ADN'],
  [/\bTP53\b|\bp53\b/gi, 'Guardián del ADN'],
  [/\bp21\b|\bCiclina\s+E-CDK2\b|\bG1\/S-CDK\b|\bCDKs?\b|\bRb\b/gi, 'freno de división'],
  [/\bG1\/S\b|\bS\/G2\b/gi, 'antes de copiarse'],
  [/\bNHEJ\b|\bKu70\/80\b|\bDNA-PKcs\b|\bXRCC4[–-]ADN\s+Ligasa\s+IV\b|\bLigasa\s+IV\b/gi, 'equipo reparador de ADN'],
  [/\bMDM2\b/gi, 'soltador del freno'],
  [/\bPuma\/Bax\b/gi, 'apagado de emergencia'],
  [/\bAPC\/C\b|\bsecurina\b|\bseparasa\b/gi, 'señal de separación'],
  [/\bCFTR\b/gi, 'canal de sales'],

  [/\babrir\s+la\s+eucromatina\b/gi, 'abrir el ADN'],
  [/\bsus\s+ARNt\b/gi, 'sus transportadores de bloques'],
  [/\bARNts\b/gi, 'transportadores de bloques'],
  [/\bchaperonas\s+BiP\b/gi, 'asistentes de plegado'],
  [/\bchaperona\s+BiP\b|\bBiP\s+chaperona\b/gi, 'asistente de plegado'],
  [/\bchaperonas\s+Hsp70\b/gi, 'asistentes de plegado'],
  [/\bdesplegasas\s+Hsp70\b/gi, 'asistentes de desenredo'],
  [/\bal\s+desprenderse\s+BiP\b/gi, 'al desprenderse la asistente de plegado'],
  [/\by\s+BiP\s+requiere\b/gi, 'y la asistente de plegado requiere'],
  [/\bEstación\s+Mitocondrial\s+de\s+ATP\b/gi, 'central de combustible'],
  [/\bATP\s+sintasas\b/gi, 'turbinas de energía'],
  [/\bATP\s+sintasa\b/gi, 'turbina de energía'],
  [/\benergía\s+GTP\s*\/\s*ATP\b|\benergía\s+(?:GTP|ATP)\b|\bGTP\s*\/\s*ATP\b|\bATP⁴⁻\b|\bADP³⁻\b|\bADP\b|\bGTP\b|\bGDP\b/gi, 'combustible celular'],
  [/\benergía\s+ATP\b/gi, 'combustible'],
  [/\boxígeno\s+molecular\b/gi, 'oxígeno'],
  [/\bARN\s+polimerasa\s+II\b|\bARN\s+Pol\s+II\b|\bPol\s+II\b/gi, 'copiadora de genes'],
  [/\bcomplejos\s+de\s+poro\s+nuclear\b/gi, 'compuertas del centro de control'],
  [/\bcomplejo\s+de\s+poro\s+nuclear\b/gi, 'compuerta del centro de control'],
  [/\bporos\s+nucleares\b/gi, 'compuertas del centro de control'],
  [/\bporo\s+nuclear\b|\bNPC\b/gi, 'compuerta del centro de control'],
  [/\benvolturas\s+nucleares\b/gi, 'paredes del centro de control'],
  [/\benvoltura\s+nuclear\b/gi, 'pared del centro de control'],
  [/\btranslocones\s+Sec61\b|\btranslocones\b/gi, 'túneles del taller'],
  [/\btranslocón\s+Sec61\b|\bSec61\b|\btranslocón\b/gi, 'túnel del taller'],
  [/\bretículo\s+endoplasmático\s+rugoso\b|\bRE\s+rugoso\b/gi, 'taller de proteínas'],
  [/\bretículo\s+endoplasmático\s+liso\b|\bRE\s+liso\b/gi, 'fábrica de lípidos'],
  [/\bdel\s+RE\b/g, 'del taller de proteínas'],
  [/\ben\s+el\s+RE\b/g, 'en el taller de proteínas'],
  [/\bal\s+RE\b/g, 'al taller de proteínas'],
  [/\bdesde\s+el\s+RE\b/g, 'desde el taller de proteínas'],
  [/\bRE,\s+Golgi\b/g, 'taller de proteínas, centro de envíos'],
  [/\bseñal\s+RE\b/g, 'señal del taller'],
  [/\bARNt\s+cargados\b/gi, 'transportadores cargados'],
  [/\bexportación\s+(?:del\s+)?ARNm\b/gi, 'salida del mensaje'],
  [/\btraducción\s+SRP\s*\/\s*RE\b/gi, 'montaje en el taller de proteínas'],
  [/\bcubiertas\s+COPII\b/gi, 'envolturas de salida'],
  [/\blípidos\s+COPII\b/gi, 'lípidos para burbujas de envío'],
  [/\bvesículas\s+retrógradas\s+COPI\b/gi, 'burbujas de regreso'],
  [/\bretorno\s+COPI\b/gi, 'viaje de regreso'],
  [/\bvía\s+COPI\b/gi, 'en viaje de regreso'],
  [/\bcis-Golgi\b/gi, 'la entrada del centro de envíos'],
  [/\bglicanos\s+(?:del\s+)?Golgi\b/gi, 'etiquetas del centro de envíos'],
  [/\baparato\s+de\s+Golgi\b|\bGolgi\b/gi, 'centro de envíos'],
  [/\bvesículas\s+de\s+parche\b/gi, 'burbujas de parche'],
  [/\bvesículas\s+de\s+transporte\b/gi, 'burbujas de transporte'],
  [/\bvesículas\s+secretoras\b/gi, 'burbujas de envío'],
  [/\bvesículas\s+lipídicas\b/gi, 'burbujas de lípidos'],
  [/\bfosa\s+recubierta\s+de\s+clatrina\b/gi, 'bolsillo de entrada'],
  [/\btrisqueliones\s+de\s+clatrina\b/gi, 'piezas de la canasta de entrada'],
  [/\bsoltar\s+ligando\b/gi, 'soltar el mensaje externo'],
  [/\bubiquitina\s+y\s+degrada\b/gi, 'marca para reciclar y desarma'],
  [/\betiquetar\s+con\s+poli-?ubiquitina\b/gi, 'marcar con etiqueta de reciclaje'],
  [/\bcadenas\s+de\s+poli-?ubiquitina\b/gi, 'cadenas de etiquetas de reciclaje'],
  [/\betiqueta\s+de\s+(?:poli-?)?ubiquitina(?:\s+K48)?\b/gi, 'etiqueta de reciclaje'],
  [/\bubiquitina\s+K48\b|\bK48-?ubiquitina\b|\bpoli-?ubiquitina\s+K48\b/gi, 'etiqueta de reciclaje'],
  [/\bsistema\s+ubiquitina-proteasoma\b/gi, 'sistema de etiquetado y trituración'],
  [/\bfosforilación\s+oxidativa\b/gi, 'producción de energía con oxígeno'],
  [/\bbloques\s+dNTPs?\b|\bnucleótidos\s+dNTPs?\b/gi, 'bloques de código'],
  [/\bazúcares-nucleótido\b/gi, 'azúcares especiales'],
  [/\bbono\s+de\s+homeostasis\b/gi, 'bonificación de equilibrio'],
  [/\bacetiltransferasas?\s+de\s+histonas\b|\bHAT\b/gi, 'desempaquetadora del ADN'],
  [/\bcromatina\s+activa\b/gi, 'ADN abierto y activo'],
  [/\bcromatina\s+silenciada\b/gi, 'ADN apagado'],
  [/\bcromatina\s+cerrada\b/gi, 'ADN cerrado'],
  [/\bheterocromatina\s+(?:compacta|compactada|condensada)\b/gi, 'ADN cerrado y compacto'],
  [/\bheterocromatina\b/gi, 'ADN cerrado'],
  [/\beucromatina\s+abierta\b/gi, 'ADN abierto'],
  [/\beucromatina\s+permisiva\b/gi, 'ADN abierto y accesible'],
  [/\beucromatina\s+expuesta\b/gi, 'ADN abierto y expuesto'],
  [/\beucromatina\b/gi, 'ADN abierto'],
  [/\bcromatina\s+condensada\b/gi, 'ADN muy compacto'],
  [/\bcromatina\b/gi, 'ADN empaquetado'],
  [/\bhistonas\b/gi, 'bobinas de ADN'],
  [/\bhistona\b/gi, 'bobina de ADN'],
  [/\bacetilación\b/gi, 'desbloqueo'],
  [/\bacetiladas\b/gi, 'desbloqueadas'],
  [/\bacetilados\b/gi, 'desbloqueados'],
  [/\bacetilada\b/gi, 'desbloqueada'],
  [/\bacetilado\b/gi, 'desbloqueado'],
  [/\bacetilar\b/gi, 'desbloquear'],
  [/\bacetila\b/gi, 'desbloquea'],
  [/\bpre-ARNm\b/gi, 'borrador del mensaje'],
  [/\bARNm\b/gi, 'mensaje copiado'],
  [/\bARNt\b/gi, 'transportador de bloques'],
  [/\bespliceosoma\b|\bspliceosoma\b/gi, 'editor de mensajes'],
  [/\bintrones\b/gi, 'rellenos sobrantes'],
  [/\bintrón\b/gi, 'relleno sobrante'],
  [/\bexones\b/gi, 'tramos útiles'],
  [/\bexón\b/gi, 'tramo útil'],
  [/\btranscripción\b/gi, 'copia del gen'],
  [/\btraducción\b/gi, 'fabricación de proteínas'],
  [/\bpolipéptidos\b/gi, 'cadenas nuevas de proteína'],
  [/\bpolipéptido\b/gi, 'cadena nueva de proteína'],
  [/\baminoácidos\b/gi, 'bloques de proteína'],
  [/\baminoácido\b/gi, 'bloque de proteína'],
  [/\bnucleótidos\b|\bdNTPs?\b|\bNTPs?\b/gi, 'bloques de código'],
  [/\bnucleótido\b/gi, 'bloque de código'],
  [/\bSRP\b/gi, 'lector de dirección'],
  [/\bpéptidos\s+señal\b/gi, 'códigos de envío'],
  [/\bpéptido\s+señal\b/gi, 'código de envío'],
  [/\bchaperonas\b/gi, 'asistentes de plegado'],
  [/\bchaperona\b|\bBiP\b|\bHsp70\b/gi, 'asistente de plegado'],
  [/\bglicosiló\b/gi, 'etiquetó con azúcares'],
  [/\bglicosiladas\b/gi, 'con etiqueta de azúcar'],
  [/\bglicosilados\b/gi, 'con etiqueta de azúcar'],
  [/\bglicosilada\b/gi, 'con etiqueta de azúcar'],
  [/\bglicosilado\b/gi, 'con etiqueta de azúcar'],
  [/\bglicosilación\b/gi, 'etiquetado con azúcar'],
  [/\bCOPII\b|\bCOPI\b/gi, 'envoltura de envío'],
  [/\bSNAREs\b/gi, 'cierres de entrega'],
  [/\bSNARE\b/gi, 'cierre de entrega'],
  [/\bvesículas\b/gi, 'burbujas de envío'],
  [/\bvesícula\b/gi, 'burbuja de envío'],
  [/\bmembrana\s+plasmática\b/gi, 'envoltura exterior'],
  [/\bfosfolípidos\b/gi, 'lípidos de la envoltura'],
  [/\bfosfolípido\b/gi, 'lípido de la envoltura'],
  [/\bbicapa\s+lipídica\b|\bbicapa\s+fosfolipídica\b/gi, 'capa doble de la envoltura'],
  [/\bbalsas\s+lipídicas\b/gi, 'plataformas de acople'],
  [/\bbalsa\s+lipídica\b/gi, 'plataforma de acople'],
  [/\bligandos\s+externos\b|\bligandos\s+extracelulares\b|\bligandos\b/gi, 'mensajes externos'],
  [/\bligando\s+externo\b|\bligando\s+extracelular\b|\bligando\b/gi, 'mensaje externo'],
  [/\bcascada\s+de\s+quinasas\b|\bMAPK\b/gi, 'cadena de relevo'],
  [/\bAMPc\b/gi, 'aviso rápido interno'],
  [/\bfosforiló\b/gi, 'encendió'],
  [/\bfosforiladas\b/gi, 'encendidas'],
  [/\bfosforilados\b/gi, 'encendidos'],
  [/\bfosforilada\b/gi, 'encendida'],
  [/\bfosforilado\b/gi, 'encendido'],
  [/\bfosforilar\b/gi, 'activar'],
  [/\bfosforila\b/gi, 'activa'],
  [/\bfosforilación\b/gi, 'activación por interruptor'],
  [/\bclatrina\b/gi, 'canasta de entrada'],
  [/\bendosomas\b/gi, 'estaciones postales'],
  [/\bendosoma\b/gi, 'estación postal'],
  [/\bV-ATPasa\b/gi, 'bomba ácida'],
  [/\blisosomas\b/gi, 'centros de reciclaje'],
  [/\blisosoma\b|\bautolisosoma\b/gi, 'centro de reciclaje'],
  [/\bautofagosomas\b/gi, 'globos de limpieza'],
  [/\bautofagosoma\b/gi, 'globo de limpieza'],
  [/\bautofagia\b/gi, 'limpieza interna'],
  [/\bproteasomas\b/gi, 'trituradores celulares'],
  [/\bproteasoma\b/gi, 'triturador celular'],
  [/\bpoli-?ubiquitina\b|\bubiquitinación\b|\bubiquitina\b|\bK48\b/gi, 'etiqueta de reciclaje'],
  [/\bERAD\b/gi, 'limpieza del taller'],
  [/\bUPR\b/gi, 'alarma de sobrecarga'],
  [/\bGLUT\b/gi, 'canal de azúcar'],
  [/\bglucólisis\b/gi, 'descomposición de azúcar'],
  [/\bpiruvato\b/gi, 'paquete de combustible'],
  [/\bNADH\b|\bFADH[₂2]\b|\bNAD\+\b|\bNAD⁺\b|\bFAD\b/gi, 'batería cargada'],
  [/\bATP\b/gi, 'combustible'],
  [/\bmitocondrias\b/gi, 'centrales de energía'],
  [/\bmitocondria\b/gi, 'central de energía'],
  [/\bmitocondriales\b/gi, 'de energía'],
  [/\bmitocondrial\b/gi, 'de energía'],
  [/\bcitocinesis\b/gi, 'división en dos células'],
  [/\bmitosis\b/gi, 'división celular'],
  [/\bcélula\s+eucariota\s+viva\b/gi, 'célula viva'],
  [/\beucariota\b/gi, 'viva'],
  [/\bcitosol\b|\bcitoplasma\b/gi, 'fluido celular'],
  [/\bGSH\/GSSG\b|\bGSH:GSSG\b|\bGSH\b|\bROS\b/gi, 'estrés oxidativo'],

  // Frases con "molecular" en español natural (evitando "diminuto/diminuta" y discordancias)
  [/\bacción\s+molecular\b/gi, 'acción'],
  [/\bacciones\s+moleculares\b/gi, 'acciones'],
  [/\bescala\s+molecular\b/gi, 'escala microscópica'],
  [/\batlas\s+molecular\b/gi, 'guía de la célula'],
  [/\bescáner\s+molecular\b/gi, 'visor cercano'],
  [/\bcolección\s+molecular\b/gi, 'colección de objetos'],
  [/\binsignia\s+de\s+exploración\s+molecular\b/gi, 'insignia de exploración celular'],
  [/\bcomplejos\s+moleculares\b/gi, 'equipos activos'],
  [/\bcomplejo\s+molecular\b/gi, 'equipo activo'],
  [/\b(maquinaria|turbina|vía|señal|puerta|red|capa|etiqueta|pieza|cinta|bomba|cadena|ruta|herramienta|interacción)\s+molecular\b/gi, '$1 interna'],
  [/\b(vías|señales|piezas|puertas|redes|etiquetas|máquinas|cadenas|rutas|herramientas|interacciones)\s+moleculares\b/gi, '$1 internas'],
  [/\bmoleculares\b/gi, 'celulares'],
  [/\bmolecular\b/gi, 'celular'],

  // Orgánulos → zonas celulares
  [/\borgánulos\s+completos\b/gi, 'zonas celulares completas'],
  [/\borgánulos\s+dañados\b/gi, 'zonas celulares dañadas'],
  [/\borgánulos\s+deteriorados\b/gi, 'zonas celulares deterioradas'],
  [/\borgánulos\s+ácidos\b/gi, 'zonas celulares ácidas'],
  [/\borgánulos\b/gi, 'zonas de la célula'],
  [/\borgánulo\b/gi, 'zona de la célula'],
  [/\bhomeostasis\b/gi, 'equilibrio'],
];

/**
 * Process Flow Spanish mode: names each biological process and its flow WITHOUT naming
 * specific genes, protein complexes, or biochemical acronyms.
 */
const PROCESS_ES_RULES: ReplacementRule[] = [
  [/\bHAT\s*\(Acetiltransferasa de Histonas\)/gi, 'enzima de apertura genética'],
  [/\bhistona\s+desmetilasas?\s*\(?KDMs?\)?/gi, 'enzimas de desbloqueo genético'],
  [/\btrimetilación\s+H3K9\b|\bH3K9me3\b|\bH3K27ac\b|\bH3K9\b/gi, 'marca de silenciamiento'],
  [/\bHP1\b/gi, 'factor de compactación'],
  [/\bKDMs?\b/gi, 'enzima de desbloqueo'],
  [/\bSWI\/SNF\b/gi, 'unidad remodeladora de cromatina'],
  [/\bFACT\b/gi, 'guía de cromatina'],
  [/\bAcetil-CoA\b/gi, 'donador de apertura'],
  [/\bACLY\b/gi, 'generador de donadores de apertura'],
  [/\bHDAC\b/gi, 'enzima de cierre genético'],
  [/\bcomplejo\s+Mediador\b|\bMediador\b/gi, 'puente regulador'],
  [/\bcohesina\b/gi, 'anillo de acoplamiento'],
  [/\bproteína\s+de\s+unión\s+a\s+TATA\s*\(?TBP\)?|\bTBP\/TFIID\b|\bTFIID\s*\(?TBP\)?|\bTFIID\b|\bTBP\b|\bTFIIB\b/gi, 'factor de inicio en el promotor'],
  [/\b(?:la\s+)?(?:quinasa|helicasa)\s+TFIIH\b|\bTFIIH\b/gi, 'interruptor de liberación de transcripción'],
  [/\bTATA\b/gi, 'promotor inicial'],
  [/\b(?:cola\s+)?CTD\s+Ser5\b|\bSer5\b|\bCTD\b/gi, 'cola reguladora de inicio'],
  [/\b(?:caperuza\s+)?5['’]?\s*(?:de\s+)?7-metilguanosina\b|\bcaperuza\s+5['’]?\s*m7G\b|\bm7G\b/gi, 'caperuza protectora inicial'],
  [/\bcomplejo\s+CBC\b|\bCBC\b/gi, 'unidad protectora inicial'],
  [/\btri-snRNPs?\s+U4\/U6·U5\b|\bsnRNPs?\s+U1[–\/]U[26]\b|\bU1\/U2\s+snRNPs?\b|\bU1\s*(?:y|&)\s*U2\s+snRNPs?\b|\bU1\s+snRNP\b|\bU2\s+snRNP\b|\bU1\s*(?:y|&|\/)\s*U2\b|\bU2\/U6\b|\bsnRNPs?\b|\bsnRNA\b/gi, 'unidad de corte y empalme'],
  [/\bFactores\s+SR\b/gi, 'guías de corte y empalme'],
  [/\bcomplejos?\s+EJC\b|\bEJC\b/gi, 'marca de empalme completado'],
  [/\bAAUAAA\b/gi, 'señal de cierre del mensaje'],
  [/\bCPSF\b/gi, 'unidad de corte final'],
  [/\bPABP\b/gi, 'protector de cola final'],
  [/\bcomplejo\s+TREX\b|\bTREX\b/gi, 'unidad de carga para exportación'],
  [/\bNXF1\s*\/\s*NXT1\b|\bNXF1\b|\bNXT1\b/gi, 'portador de exportación nuclear'],
  [/\bhelicasas?\s+DEAD-box\s*\(?Dbp5\)?|\bhelicasa\s+Dbp5\b|\bDbp5\b/gi, 'motor de salida al interior'],
  [/\bS-adenosilmetionina\s*\(?SAM\)?|\bSAM\b/gi, 'donador protector'],
  [/\bmRNPs?\b/gi, 'mensaje genético maduro'],
  [/\bnucleoporinas\s+FG\b|\brepeticiones\s+FG\b|\bbarrera\s+FG\b|\bmalla\s+FG\b/gi, 'barrera selectiva del poro'],
  [/\bAminoacil-ARNt\s+sintasas?\b|\bAminoacil-ARNt\s+sintetasas?\b|\baaRS\b/gi, 'enzima acopladora de aminoácidos'],
  [/\baminoacil-ARNts?\b/gi, 'transportador cargado de aminoácidos'],
  [/\bpeptidil-ARNts?\b/gi, 'portador de cadena en crecimiento'],
  [/\beIF2·GTP·Met-ARNt[ᵢi]?\b|\bMet-ARNt[ᵢi]?\b/gi, 'transportador de inicio'],
  [/\bcomplejo\s+(?:de\s+preiniciación\s+|de\s+iniciación\s+)?43S\b|\b43S\b/gi, 'unidad de búsqueda de inicio'],
  [/\bsubunidades\s+(?:ribosómicas\s+)?40S\s*(?:y|\+)\s*60S\b|\b40S\s*\+\s*60S\b/gi, 'subunidades menor y mayor'],
  [/\bsubunidad\s+menor\s+40S\b|\b40S\b/gi, 'subunidad menor'],
  [/\bsubunidad\s+(?:mayor|catalítica)\s+60S\b|\b60S\b/gi, 'subunidad mayor'],
  [/\bribosomas\s+(?:80S|70S)\b/gi, 'ribosomas completos'],
  [/\bribosoma\s+(?:80S|70S)\b|\b80S\b|\b70S\b/gi, 'ribosoma completo'],
  [/\bARNr\s+28S\b|\b28S\b|\bARNr\b/gi, 'centro catalítico del ribosoma'],
  [/\bcodón\s+(?:de\s+inicio\s+)?AUG\b|\bAUG\b/gi, 'punto de inicio de traducción'],
  [/\bcodón\s+de\s+parada\s+UGA\b|\bUGA\b/gi, 'señal de terminación'],
  [/\bregión\s+5['’]?\s*UTR\b|\b5['’]?\s*UTR\b/gi, 'tramo inicial no codificante'],
  [/\beIF5B(?:-GTP)?\b|\beIF2α\b|\beIF2\b|\bEF1α\b|\beEF2(?:·GTP)?\b/gi, 'factor de avance traduccional'],
  [/\bfactor\s+eRF1\b|\beRF1\b/gi, 'factor de liberación'],
  [/\bLAT1\b/gi, 'canal de entrada de aminoácidos'],
  [/\bTRPM7\b/gi, 'canal de magnesio'],
  [/\bHsp40\b|\bmtHsp70\b|\bGrp170\b|\bHsc70\/auxilin\b|\bCalnexina\b|\bCalreticulina\b/gi, 'guía de plegado'],
  [/\bchaperona\s+BiP\b|\bBiP\b|\bHsp70\b/gi, 'guía de plegado'],
  [/\bproteína\s+disulfuro\s+isomerasa\s*\(?PDI\)?|\bPDI\b|\bEro1\b/gi, 'enzima estabilizadora de puentes'],
  [/\bIRE1\b|\bPERK\b/gi, 'sensor de estrés de plegado'],
  [/\bXBP1s?\b|\bATF4\b/gi, 'activador de capacidad de plegado'],
  [/\bSer51\b|\bSer133\b|\bSer15\/Ser20\b/gi, 'sitio de regulación'],
  [/\bHrd1\b/gi, 'canal de salida para control de calidad'],
  [/\bSERCA\b/gi, 'bomba de calcio del retículo'],
  [/\bAXER\/MAM\b|\bMAMs?\b/gi, 'puente energético entre orgánulos'],
  [/\bseñal\s+(?:básica\s+)?de\s+localización\s+nuclear\s*\(?NLS\)?|\bNLS\b/gi, 'señal de destino nuclear'],
  [/\bImportina-α\/β\b|\bImportina-[αβ]\b|\bImportinas?\b/gi, 'portador de importación nuclear'],
  [/\bRan-GEF\b|\bRan-GTP\b/gi, 'gradiente direccional nuclear'],
  [/\bsecuencia\s+de\s+direccionamiento\s+mitocondrial\s*\(?MTS\)?|\bMTS\b/gi, 'señal de destino mitocondrial'],
  [/\bTOM\s*\/\s*TIM23\b|\bTOM\s*\/\s*TIM\b|\bTOM20\b|\bTIM23\b|\bTOM\b|\bTIM\b/gi, 'canal de importación mitocondrial'],
  [/\bKDEL\b/gi, 'señal de retorno al retículo'],
  [/\bSar1(?:-GTP)?\b|\bSec23\/24\b|\bSec23-24\b|\bSec13\/31\b|\bSec13-31\b/gi, 'cubierta de envío anterógrado'],
  [/\bArf1(?:-COPI|\/COPI|-GTP)?\b/gi, 'cubierta de retorno retrógrado'],
  [/\bUDP-GlcNAc\b|\bazúcares\s+UDP\b|\bUDP\b/gi, 'donador de azúcares de superficie'],
  [/\bQuinesina-1\b|\bQuinesina\b|\bDineína\b|\bMiosina\b/gi, 'motor de transporte celular'],
  [/\bprotofilamentos\s+de\s+tubulina\b|\btubulina\b/gi, 'rieles de microtúbulos'],
  [/\bv-SNARE\s*(?:y|\/|&)\s*t-SNAREs?\b|\bsinaptobrevina\b|\bsintaxina\/SNAP-25\b|\bsintaxina\b|\bSNAP-25\b|\bv-SNARE\b|\bt-SNARE\b|\bv\/t-SNAREs?\b/gi, 'anclajes de fusión complementarios'],
  [/\bSinaptotagmina\s+VII\b|\bSinaptotagmina\b/gi, 'sensor de fusión por calcio'],
  [/\bReceptor\s+Acoplado\s+a\s+Proteína\s+G\s*\(?GPCR\)?|\bGPCRs?\b|\bRTKs?\b|\bEGFR\b/gi, 'receptor de superficie'],
  [/\bGαsβγ\b|\bGαs-GTP\b|\bGαs\b|\bGβγ\b|\bproteína\s+G\b/gi, 'relevo interno de señal'],
  [/\bAdenilil\s+Ciclasa\b/gi, 'generador de mensajero interno'],
  [/\bProteína\s+Quinasa\s+A\s*\(?PKA\)?|\bPKA\b/gi, 'relevo enzimático principal'],
  [/\bR₂C₂\b/gi, 'tetramérico'],
  [/\bPDE\b/gi, 'enzima de reinicio de señal'],
  [/\bGrb2\s*\/\s*SOS\b|\bGrb2-SOS\b|\bGrb2\b|\bSOS\b|\bSH2\b/gi, 'adaptador de enlace de vía'],
  [/\bRaf(?:\s*→\s*|[–\/-])MEK(?:\s*→\s*|[–\/-])ERK\b|\bRas-MAPK\b|\bMAPK\/ERK\b|\bMAPK\/CREB\b|\bfosfo-ERK\b|\bRaf\b|\bMEK\b|\bERK\b|\bRas\b/gi, 'cascada de relevo de señales'],
  [/\bCREB\b|\bElk-1\b|\bCBP\/p300\b/gi, 'interruptor de respuesta nuclear'],
  [/β-Arrestina\b|\bArrestina\b/gi, 'adaptador de silenciamiento'],
  [/\bGRK\b/gi, 'enzima de marcaje por saturación'],
  [/\bAP2\b/gi, 'adaptador de endocitosis'],
  [/\bfosa\s+de\s+clatrina\b/gi, 'bolsa recubierta de entrada'],
  [/\bclatrina\b/gi, 'cubierta de captura vesicular'],
  [/\bPI\(4,5\)P[₂2]\b|\bPIP2\b/gi, 'lípido de anclaje en membrana'],
  [/\bDinamina\b/gi, 'anillo de escisión vesicular'],
  [/\bRab5(?:-GTP)?\b|\bEEA1\b/gi, 'guía de clasificación endosomal'],
  [/\bRab11(?:-GTP)?\b/gi, 'guía de reciclaje a membrana'],
  [/\bE1→E2→E3\b|\bE3\s+Ubiquitina\s+Ligasa\b|\bE3\s+Ligasa\b|\bligasa\s+E3\b/gi, 'unidad etiquetadora de degradación'],
  [/\b19S\b|\b20S\b|\b26S\b/gi, 'de degradación'],
  [/\bPINK1\s*(?:y|\/)\s*Parkin\b|\bPINK1\b|\bParkin\b/gi, 'sensor de daño mitocondrial'],
  [/\bLC3-II\b/gi, 'cubierta de sellado autofágico'],
  [/\bTransportador\s+Mitocondrial\s+de\s+Piruvato\s*\(?MPC\)?|\bMPC\b/gi, 'canal de importación de combustible'],
  [/\bPDH\b/gi, 'enzima de preparación de combustible'],
  [/\bComplejos\s+I,\s*III\s*y\s*IV\b|\bComplejos\s+I[–-]IV\b|\bComplejo\s+(?:I|III|IV)\b|\bComplejo\s+Respiratorio\s+I\b/gi, 'estación de la cadena respiratoria'],
  [/\bFe-S\b|\bCoQ\b|\bubiquinol\s*\(QH[2₂]\)|\bQH[2₂]|\bubiquinol\b|\bubiquinona\b|\bCitocromo\s+c\s+oxidasa\b|\bCitocromo\s+c\b/gi, 'portador de electrones'],
  [/\bF₀F₁\b|\bF₀\b|\bF₁\b/gi, 'rotatoria'],
  [/\bTranslocasa\s+ANT\b|\bantiportador\s+ANT\b|\bANT\b/gi, 'intercambiador de salida energética'],
  [/\bATP⁴⁻\b|\bADP³⁻\b/gi, 'energía celular'],
  [/\bΔp\b|\bΔψ\b/gi, 'gradiente energético de membrana'],
  [/\bAnexinas?\b|\bDisferlina\b/gi, 'sensor de reparación por calcio'],
  [/\bALG-2\b|\bESCRT-III\b|\bESCRT\b|\bVPS4\b/gi, 'equipo de recorte y sellado'],
  [/\bMRN\s*(?:y|\/)\s*ATM(?:\/ATR)?\b|\bMRN\b|\bATM\/ATR\b|\bATM\b|\bATR\b|\bChk2\b/gi, 'sensor de daño al ADN'],
  [/\bTP53\b|\bp53\b/gi, 'guardián del punto de control'],
  [/\bp21\b|\bCiclina\s+E-CDK2\b|\bG1\/S-CDK\b|\bCDKs?\b|\bRb\b/gi, 'freno del ciclo celular'],
  [/\bG1\/S\b|\bS\/G2\b/gi, 'previo a la replicación'],
  [/\bNHEJ\b|\bKu70\/80\b|\bDNA-PKcs\b|\bXRCC4[–-]ADN\s+Ligasa\s+IV\b|\bLigasa\s+IV\b/gi, 'vía de reparación de roturas del ADN'],
  [/\bMDM2\b/gi, 'regulador de reinicio del freno'],
  [/\bPuma\/Bax\b/gi, 'vía de muerte celular programada'],
  [/\bAPC\/C\b|\bsecurina\b|\bseparasa\b/gi, 'señal de separación cromosómica'],
  [/\bCFTR\b/gi, 'canal de transporte de iones'],

  [/\bHAT\b/gi, 'enzima de apertura genética'],
  [/\bheterocromatina\b/gi, 'región genética cerrada'],
  [/\beucromatina\b/gi, 'región genética abierta'],
  [/\bARN\s+polimerasa\s+II\b|\bARN\s+Pol\s+II\b|\bPol\s+II\b/gi, 'complejo copiador de genes'],
  [/\bpre-ARNm\b/gi, 'copia genética sin editar'],
  [/\bARNm\b/gi, 'mensaje genético'],
  [/\bARNt\b/gi, 'transportador de aminoácidos'],
  [/\bespliceosoma\b|\bspliceosoma\b/gi, 'complejo editor de mensajes'],
  [/\bNPC\b/gi, 'compuerta nuclear'],
  [/\bSRP\b/gi, 'lector de ruta'],
  [/\btranslocones\s+Sec61\b|\btranslocones\b/gi, 'canales de entrada de membrana'],
  [/\bSec61\b|\btranslocón\b/gi, 'canal de entrada de membrana'],
  [/\bglicosilación\b/gi, 'etiquetado de superficie'],
  [/\bCOPII\b|\bCOPI\b/gi, 'cubierta de envío'],
  [/\bSNAREs\b/gi, 'anclajes de fusión'],
  [/\bSNARE\b/gi, 'anclaje de fusión'],
  [/\bMAPK\b/gi, 'relevo de señales'],
  [/\bAMPc\b/gi, 'mensajero interno rápido'],
  [/\bfosforilación\b/gi, 'activación por interruptor'],
  [/\bV-ATPasa\b/gi, 'bomba de acidez'],
  [/\bK48\b/gi, 'etiqueta de desecho'],
  [/\bERAD\b/gi, 'control de calidad'],
  [/\bUPR\b/gi, 'respuesta al estrés'],
  [/\bGLUT\b/gi, 'canal de entrada de glucosa'],
  [/\bNADH\b|\bFADH[₂2]\b|\bNAD\+\b|\bNAD⁺\b|\bFAD\b/gi, 'portador de energía'],
  [/\bATP\b/gi, 'energía celular'],
  [/\bGSH\/GSSG\b|\bGSH:GSSG\b|\bGSH\b|\bROS\b/gi, 'estrés oxidativo'],
];

function shouldCapitalizeReplacement(
  match: string,
  offset: number,
  fullText: string,
  resolved: string
): boolean {
  if (!match) return false;
  // Sentence-start or after punctuation/separator: always capitalize if match starts uppercase
  const prefix = fullText.slice(0, offset);
  const atSentenceStart = offset === 0 || /(?:[.!?—:·«"(\[]\s*)$/.test(prefix);
  const first = match[0];
  const isFirstUpper = first === first.toUpperCase() && first !== first.toLowerCase();
  if (!isFirstUpper) return false;
  if (atSentenceStart) return true;

  // Never capitalize Spanish/English leading prepositions mid-sentence (e.g., "Crestas de energía")
  if (/^(?:de|del|al|a|en|con|por|para|of|to|in|for|on)\s/i.test(resolved)) {
    return false;
  }

  // Never force Title Case mid-sentence for acronyms/scientific abbreviations (e.g., ATP, ARNm, ARNt, SRP, HAT, NPC, V-ATPasa)
  const upperCount = (match.match(/[A-ZÁÉÍÓÚÜÑ]/g) ?? []).length;
  const isSingleWordAcronym = !/\s/.test(match.trim()) && upperCount >= 2;
  if (isSingleWordAcronym) return false;

  // Mixed Title Case word (e.g., "Mitocondrias", "Ribosomas"): preserve leading capital
  return true;
}

function applyRules(input: string, rules: ReplacementRule[]): string {
  let out = input;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, (match, ...args) => {
      // args: [...captureGroups, offset, fullString]
      const fullString = args[args.length - 1] as string;
      const offset = args[args.length - 2] as number;
      // Support $1 capture group interpolation when present in replacement (empty string if optional group didn't match)
      let resolved = replacement;
      if (resolved.includes('$1')) {
        const cap1 = typeof args[0] === 'string' ? args[0] : '';
        resolved = resolved.replace(/\$1/g, cap1);
      }
      if (!resolved) return resolved;
      if (shouldCapitalizeReplacement(match, offset, fullString, resolved)) {
        return resolved[0].toUpperCase() + resolved.slice(1);
      }
      return resolved;
    });
  }
  return out;
}

function preserveCase(source: string, replacement: string): string {
  if (!source || !replacement) return replacement;
  const first = source[0];
  if (first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

/**
 * Post-substitution Spanish morphosyntactic agreement & cleanup pass.
 * Uses Unicode-safe letter boundaries (`(?<!\p{L})`/`(?!\p{L})`) so accented letters
 * (á, é, í, ó, ú, ü, ñ) never split words or drop prepositions like "energía a".
 * Fixes article gender, contractions (al/a la, del/de la), conjunctions (e/y),
 * demonstratives, redundant parentheticals, and adjacent duplicated words.
 */
function fixSpanishGrammar(input: string): string {
  let out = input;

  // 1. Remove redundant identical parentheticals: e.g. "División celular (División celular)"
  out = out.replace(/(?<!\p{L})([\p{L}0-9'’ -]{3,40})\s*\(\s*\1\s*\)/giu, '$1');

  // 2. Collapse duplicated adjacent phrases (including hyphenated pairs like "Etiqueta de reciclaje-Etiqueta de reciclaje")
  out = out.replace(/(?<!\p{L})([\p{L}]+(?:\s+[\p{L}]+){0,3})[\s-]+\1(?!\p{L})/giu, '$1');

  // 3. Fix Spanish conjunction "e" -> "y" when the following word no longer starts with /i/ (i-, í-, hi-, hí-)
  out = out.replace(/(?<!\p{L})(e)(\s+)(?!(?:i|í|hi|hí)\p{L})([\p{L}])/giu, (m, conj, sp, next) =>
    `${preserveCase(conj, 'y')}${sp}${next}`
  );

  // 4. Masculine replaced head nouns that might follow feminine articles ("la", "de la", "a la", "una")
  const mascSingular =
    '(?:ADN|combustible|taller|centro|borrador|constructor|montaje|lector|editor|fluido|carrete|paquete|cierre|equilibrio|mensaje|portal|túnel|código|sensor|globo|triturador|canal|bloque|relleno|tramo|bolsillo|transportador|portador|desbloqueo|etiquetado|equipo|buscador|interruptor|corredor|activador|conector|freno|guardián|motor|anclaje|relevo|puente|sello|filtro|anillo|broche|candado|pase|escudo|jalador|cargador|cortador|quitacandados|deslizador|aviso|material|disparador|preparador|soltador|apagador|complejo|factor|gradiente|regulador|adaptador|generador|donador|intercambiador|sitio)';
  const mascPlural =
    '(?:carretes|constructores|centros|paquetes|cierres|lípidos|generadores|mensajes|portales|túneles|códigos|sensores|globos|trituradores|bloques|rellenos|tramos|bolsillos|transportadores|portadores|equipos|buscadores|interruptores|corredores|activadores|conectores|frenos|motores|anclajes|relevos|puentes|sellos|anillos|candados|recortadores|factores|adaptadores|donadores|canales|rieles)';

  out = out.replace(
    new RegExp(`(?<!\\p{L})(de la)\\s+(${mascSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'del')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(a la)\\s+(${mascSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'al')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(la)\\s+(${mascSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'el')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(una)\\s+(${mascSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'un')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(esta)\\s+(${mascSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'este')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(las)\\s+(${mascPlural})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'los')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(unas)\\s+(${mascPlural})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'unos')} ${noun}`
  );

  // 5. Feminine replaced head nouns that might follow masculine articles ("el", "al", "del", "un", "los", "este")
  const femSingular =
    '(?:cinta|puerta|piel|zona|etiqueta|burbuja|señal|trituradora|oficina|estación|pared|antena|bomba|cadena|pieza|letra|parte|central|capa|turbina|envoltura|plataforma|canasta|fábrica|limpieza|división|copia|copiadora|desempaquetadora|fabricación|activación|descomposición|compuerta|cubierta|enzima|región|bobina|clasificadora|tapa|marca|pinza|alarma|vía|cola|unidad|barrera|mitad|presión|batería|mensajera|etiquetadora|cascada|respuesta)';
  const femPlural =
    '(?:cintas|puertas|zonas|etiquetas|burbujas|señales|trituradoras|oficinas|estaciones|paredes|antenas|bombas|cadenas|piezas|letras|partes|centrales|capas|turbinas|envolturas|plataformas|canastas|compuertas|cubiertas|bobinas|copiadoras|desempaquetadoras|tapas|marcas|pinzas|alarmas|vías|unidades|mitades|baterías|enzimas|subunidades)';

  out = out.replace(
    new RegExp(`(?<!\\p{L})(del)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'de la')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(al)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'a la')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(el)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'la')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(un)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'una')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(este)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'esta')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(ese)\\s+(${femSingular})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'esa')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(los)\\s+(${femPlural})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'las')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(unos)\\s+(${femPlural})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'unas')} ${noun}`
  );
  out = out.replace(
    new RegExp(`(?<!\\p{L})(estos)\\s+(${femPlural})(?!\\p{L})`, 'giu'),
    (m, art, noun) => `${preserveCase(art, 'estas')} ${noun}`
  );

  // 6. Fix common residual adjective gender mismatches & tautologies after noun replacement
  out = out.replace(/(?<!\p{L})abrir\s+el\s+ADN\s+abierto(?!\p{L})/giu, 'abrir el ADN');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+abierta(?!\p{L})/giu, 'ADN abierto');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+permisiva(?!\p{L})/giu, 'ADN abierto y accesible');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+expuesta(?!\p{L})/giu, 'ADN abierto y expuesto');
  out = out.replace(/(?<!\p{L})ADN\s+cerrado\s+(?:compacta|compactada|condensada)(?!\p{L})/giu, 'ADN cerrado y compacto');
  out = out.replace(/(?<!\p{L})señales\s+externas\s+externos(?!\p{L})/giu, 'señales externas');
  out = out.replace(/(?<!\p{L})señal\s+externa\s+externo(?!\p{L})/giu, 'señal externa');
  out = out.replace(/(?<!\p{L})zonas\s+de\s+la\s+célula\s+completos(?!\p{L})/giu, 'zonas celulares completas');
  out = out.replace(/(?<!\p{L})zonas\s+de\s+la\s+célula\s+dañados(?!\p{L})/giu, 'zonas celulares dañadas');
  out = out.replace(/(?<!\p{L})zonas\s+de\s+la\s+célula\s+ácidos(?!\p{L})/giu, 'zonas celulares ácidas');
  out = out.replace(/(?<!\p{L})zonas\s+de\s+la\s+célula\s+bioenergéticos(?!\p{L})/giu, 'zonas de energía');
  out = out.replace(/(?<!\p{L})una\s+zona\s+de\s+la\s+célula\s+equivocado(?!\p{L})/giu, 'una zona celular equivocada');
  out = out.replace(/(?<!\p{L})la\s+zona\s+de\s+la\s+célula\s+equivocado(?!\p{L})/giu, 'la zona celular equivocada');
  out = out.replace(/(?<!\p{L})zona\s+de\s+la\s+célula\s+completo(?!\p{L})/giu, 'zona celular completa');
  out = out.replace(/(?<!\p{L})zona\s+de\s+la\s+célula\s+dañado(?!\p{L})/giu, 'zona celular dañada');
  out = out.replace(/(?<!\p{L})asistentes\s+de\s+plegado\s+y\s+asistente\s+de\s+plegado(?!\p{L})/giu, 'asistentes de plegado');
  out = out.replace(/(?<!\p{L})del\s+energía(?!\p{L})/giu, 'de la energía');
  out = out.replace(/(?<!\p{L})al\s+energía(?!\p{L})/giu, 'a la energía');
  out = out.replace(/(?<!\p{L})el\s+energía(?!\p{L})/giu, 'la energía');
  out = out.replace(/(?<!\p{L})las\s+las\b/giu, 'las');
  out = out.replace(/(?<!\p{L})los\s+los\b/giu, 'los');
  out = out.replace(/(?<!\p{L})el\s+el\b/giu, 'el');
  out = out.replace(/(?<!\p{L})la\s+la\b/giu, 'la');

  // 7. Clean double spaces if any
  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Post-substitution English grammar & article agreement pass.
 */
function fixEnglishGrammar(input: string): string {
  let out = input;

  // Remove redundant identical parentheticals: e.g. "Cell Division (Cell division)"
  out = out.replace(/\b([A-Za-z0-9'’ -]{3,40})\s*\(\s*\1\s*\)/gi, '$1');

  // Collapse duplicated adjacent phrases (including hyphenated pairs)
  out = out.replace(/(?<!\p{L})([\p{L}]+(?:\s+[\p{L}]+){0,2})[\s-]+\1(?!\p{L})/giu, '$1');

  // Fix "an" before consonant-sound replaced words
  out = out.replace(
    /\b(an)\s+((?:cell|DNA|protein|delivery|folding|power|sugar|recycle|waste|signal|surface|docking|workshop|control|message|block|patch|cargo|fuel|stored|pickup|clean|kept|front|tail|gene|tiny|living|starter|small|large|backup|return|bridge|start|loaded|chain|building|mineral|fast|bubble|shredder|spinning|calcium|division|chromosome)\b)/gi,
    (m, art, next) => `${preserveCase(art, 'a')} ${next}`
  );

  // Fix "a" before vowel-sound replaced words
  out = out.replace(
    /\b(a)\s+((?:outside|energy|address|extra|incoming|open|acid|old|overload|outer|internal|unlocking|exit|export|emergency|edge|early|electron|amino)\b)/gi,
    (m, art, next) => `${preserveCase(art, 'an')} ${next}`
  );

  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Adapts any English or Spanish cell biology string to the chosen TerminologyMode:
 * - 'molecular': full authentic molecular cell biology language (unchanged)
 * - 'process': clear process-oriented language without heavy biochemical jargon
 * - 'simple': plain, everyday language for non-experts with proper grammar and agreement
 */
export function adaptTextForMode(
  text: string,
  mode: TerminologyMode,
  lang: Language
): string {
  if (mode === 'molecular' || !text) return text;
  const exactTable = lang === 'en' ? EXACT_OVERRIDES_EN : EXACT_OVERRIDES_ES;
  const trimmed = text.trim();
  const exact = exactTable[trimmed];
  if (exact) {
    return mode === 'simple' ? exact.simple : exact.process;
  }

  const rules =
    lang === 'en'
      ? mode === 'simple'
        ? SIMPLE_EN_RULES
        : PROCESS_EN_RULES
      : mode === 'simple'
        ? SIMPLE_ES_RULES
        : PROCESS_ES_RULES;

  const replaced = applyRules(text, rules);
  return lang === 'es' ? fixSpanishGrammar(replaced) : fixEnglishGrammar(replaced);
}
