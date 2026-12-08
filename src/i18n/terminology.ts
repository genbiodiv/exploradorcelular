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
    label: { en: 'Simple Explorer', es: 'Explorador Simple' },
    shortLabel: { en: 'Simple', es: 'Simple' },
    description: {
      en: 'Everyday plain language with no technical jargon — ideal for anyone curious about how a cell works.',
      es: 'Lenguaje cotidiano sin términos técnicos — ideal para cualquiera que quiera descubrir cómo funciona la célula.',
    },
    accentColor: '#34d399',
  },
  process: {
    id: 'process',
    label: { en: 'Process Flow', es: 'Flujo de Procesos' },
    shortLabel: { en: 'Process', es: 'Procesos' },
    description: {
      en: 'Describes each cellular job and step clearly without heavy molecular or biochemical terminology.',
      es: 'Describe cada proceso y etapa celular con claridad, sin tecnicismos moleculares pesados.',
    },
    accentColor: '#38bdf8',
  },
  molecular: {
    id: 'molecular',
    label: { en: 'Molecular Biology', es: 'Biología Molecular' },
    shortLabel: { en: 'Molecular', es: 'Molecular' },
    description: {
      en: 'Full molecular cell biology terminology, protein complexes, targeting signals, and biochemical pathways.',
      es: 'Terminología completa de biología celular molecular, complejos proteicos, señales y vías bioquímicas.',
    },
    accentColor: '#a78bfa',
  },
};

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
  // Orgánulos (títulos cortos y completos)
  'Núcleo': { simple: 'Centro de Control', process: 'Centro de Control Genético' },
  'Núcleo y Poros Nucleares': { simple: 'Centro de Control y Puertas', process: 'Centro Genético y Compuertas' },
  'RE Rugoso': { simple: 'Taller de Proteínas', process: 'Taller de Ensamblaje Proteico' },
  'Retículo Endoplasmático Rugoso': { simple: 'Taller de Proteínas', process: 'Red de Ensamblaje Proteico' },
  'RE Liso': { simple: 'Fábrica de Grasas', process: 'Red de Síntesis de Lípidos' },
  'Retículo Endoplasmático Liso': { simple: 'Fábrica de Grasas', process: 'Red de Síntesis de Lípidos' },
  'Aparato de Golgi': { simple: 'Centro de Envíos', process: 'Centro de Empaque y Clasificación' },
  'Ribosomas': { simple: 'Constructores de Proteínas', process: 'Unidades de Ensamblaje' },
  'Ribosomas Citosólicos': { simple: 'Constructores de Proteínas', process: 'Unidades de Ensamblaje' },
  'Mitocondrias': { simple: 'Centrales Eléctricas', process: 'Generadores de Energía' },
  'Mitocondria': { simple: 'Central Eléctrica', process: 'Generador de Energía' },
  'Lisosomas': { simple: 'Centro de Reciclaje', process: 'Cámara de Reciclaje' },
  'Proteasomas': { simple: 'Trituradoras', process: 'Unidades de Desmontaje' },
  'Endosomas': { simple: 'Oficina Postal', process: 'Estaciones de Clasificación' },
  'Endosomas y Vesículas de Transporte': { simple: 'Oficina Postal y Burbujas', process: 'Estaciones de Clasificación y Envíos' },
  'Citoesqueleto': { simple: 'Autopistas Internas', process: 'Rutas de Transporte Interno' },
  'Autopistas del Citoesqueleto': { simple: 'Autopistas Internas', process: 'Rutas de Transporte Interno' },
  'Membrana Plasmática': { simple: 'Piel Exterior', process: 'Frontera Celular' },
  'Membrana Plasmática y Receptores': { simple: 'Piel Exterior y Antenas', process: 'Frontera Celular y Receptores' },

  // Descripciones de orgánulos (español 100 % natural, sin tecnicismos y con concordancia impecable)
  'Rodeado por una doble envoltura nuclear perforada por Complejos de Poro Nuclear octagonales. Alberga la cromatina donde inician la accesibilidad génica, la transcripción y la maduración del ARN.': {
    simple: 'Rodeado por una pared doble con puertas muy activas. Guarda el libro de recetas del ADN, donde se desbloquean y copian las instrucciones de la célula.',
    process: 'Protegido por una doble frontera con compuertas reguladas. Resguarda el ADN donde comienzan el acceso a los genes, su copia y la edición del mensaje.',
  },
  'Cisternas membranosas plegadas continuas con la envoltura nuclear, tapizadas de ribosomas. Las proteínas secretoras y de membrana entran por translocones Sec61 para plegarse con chaperonas.': {
    simple: 'Un laberinto de pasillos plegados llenos de constructores de proteínas. Las proteínas nuevas entran aquí para que varios ayudantes les den su forma 3D correcta.',
    process: 'Pasillos de membrana cubiertos de unidades de ensamblaje. Las proteínas recién fabricadas entran por canales de paso para plegarse con ayuda guiada.',
  },
  'Membranas tubulares ramificadas sin ribosomas. Sintetiza fosfolípidos y esteroides, detoxifica compuestos lipofílicos y almacena iones Ca²⁺ intracelulares.': {
    simple: 'Tubos lisos y ramificados sin constructores de proteínas. Fabrica parches nuevos para la piel exterior, limpia sustancias dañinas y guarda calcio de reserva.',
    process: 'Canales tubulares que fabrican lípidos para la frontera celular, eliminan toxinas y almacenan señales rápidas de calcio.',
  },
  'Máquinas ribonucleoproteicas formadas por subunidades mayor (60S) y menor (40S) que decodifican codones de ARNm en cadenas polipeptídicas antes del direccionamiento por SRP.': {
    simple: 'Pequeños constructores de dos piezas que leen cintas de instrucciones y unen bloques uno por uno para armar proteínas nuevas.',
    process: 'Unidades de ensamblaje de dos piezas que leen mensajes genéticos paso a paso y unen aminoácidos en cadenas proteicas.',
  },
  'Pilas polarizadas de cisternas aplanadas (cis, medial, trans) que remodelan oligosacáridos N-ligados iniciados en el RE, añaden glicanos O-ligados y empaquetan proteínas en vesículas de transporte etiquetadas.': {
    simple: 'Pilas de bandejas planas que ponen etiquetas de azúcar a las proteínas terminadas y las empacan en burbujas listas para su entrega.',
    process: 'Cámaras de clasificación en capas que completan las etiquetas de superficie y empacan proteínas en paquetes listos para enviar.',
  },
  'Orgánulos bioenergéticos de doble membrana cuyas crestas internas plegadas albergan la cadena respiratoria y las ATP sintasas rotatorias que impulsan cada proceso celular.': {
    simple: 'Centrales eléctricas de doble pared con pliegues internos donde unas turbinas giratorias producen el combustible que mantiene viva toda la célula.',
    process: 'Generadores de energía de doble pared cuyos pliegues internos operan la cadena de energía y las turbinas que recargan la célula.',
  },
  'Orgánulos ácidos rodeados de membrana (pH ~4,5–5,0) repletos de hidrolasas ácidas que desmontan orgánulos dañados por autofagia y digieren macromoléculas endocitadas en sustratos reutilizables.': {
    simple: 'Burbujas ácidas seguras llenas de ayudantes de limpieza que desmontan piezas gastadas y convierten los restos en bloques nuevos para reutilizar.',
    process: 'Cámaras ácidas de reciclaje que desmontan componentes dañados y transforman materiales entrantes en suministros reutilizables.',
  },
  'Complejos proteásicos en forma de barril dependientes de ATP que reconocen cadenas de poli-ubiquitina en proteínas mal plegadas u obsoletas, degradándolas en péptidos cortos.': {
    simple: 'Trituradoras en forma de barril impulsadas por combustible que detectan proteínas dañadas marcadas para reciclar y las cortan en piezas reutilizables.',
    process: 'Barriles de desmontaje impulsados por energía que reconocen etiquetas de desecho en proteínas dañadas y las descomponen en fragmentos útiles.',
  },
  'Compartimentos de clasificación que reciben receptores internalizados de la membrana plasmática y los devuelven a la superficie o los envían hacia la degradación lisosomal.': {
    simple: 'Salas de correo que reciben antenas usadas desde la piel exterior y deciden si las reparan para devolverlas o las envían al reciclaje.',
    process: 'Estaciones de clasificación que reciben receptores recogidos de la frontera celular y los devuelven a la superficie o los envían a reciclaje.',
  },
  'Los microtúbulos y filamentos de actina polarizados sirven de vías direccionales para quinesina, dineína y miosina, mientras los filamentos intermedios apolares aportan resistencia mecánica.': {
    simple: 'Una red de autopistas y cables de soporte que le da firmeza a la célula y sirve de camino para los cargadores que llevan paquetes.',
    process: 'Rutas direccionales por las que avanzan transportadores con carga, reforzadas por cables estructurales que sostienen la célula.',
  },
  'La bicapa fosfolipídica semipermeable que separa el citosol del entorno extracelular. Los receptores transmembrana detectan ligandos externos y transmiten señales bioquímicas hacia el interior.': {
    simple: 'La piel exterior flexible que envuelve y protege a la célula. Sus antenas captan mensajes del exterior y pasan avisos hacia adentro.',
    process: 'La frontera selectiva que separa el interior celular del exterior, equipada con receptores que detectan señales externas y las transmiten adentro.',
  },

  // Herramientas
  'Escáner': { simple: 'Ver de Cerca', process: 'Inspector de Proceso' },
  'Reclutar / Unir': { simple: 'Conectar', process: 'Ensamblar / Unir' },
  'Catalizar / Modificar': { simple: 'Activar / Cambiar', process: 'Ejecutar Paso' },
  'Plegar / Chaperona': { simple: 'Dar Forma', process: 'Guiar Plegado' },
  'Transportar / Acoplar': { simple: 'Mover / Entregar', process: 'Transportar Carga' },
  'Degradar / Reciclar': { simple: 'Limpiar y Reciclar', process: 'Desmontar y Reciclar' },

  // Roles de herramientas
  'Inspecciona identidad, estado y señales': {
    simple: 'Mira qué es cada pieza y qué necesita',
    process: 'Revisa el estado, función y ruta',
  },
  'Ensambla complejos y une socios': {
    simple: 'Une piezas que trabajan juntas',
    process: 'Reúne las partes del proceso',
  },
  'Remodela, empalma, glicosila, fosforila': {
    simple: 'Desbloquea, edita, etiqueta o enciende',
    process: 'Modifica, procesa y activa etapas',
  },
  'Guía el plegamiento 3D proteico': {
    simple: 'Ayuda a doblar piezas en su forma 3D correcta',
    process: 'Guía el doblado funcional en 3D',
  },
  'Exportación nuclear, translocón y vesículas': {
    simple: 'Lleva entregas por puertas y túneles',
    process: 'Traslada cargas por compuertas y paquetes',
  },
  'Elimina proteínas mal plegadas y reduce estrés': {
    simple: 'Limpia piezas atascadas para mantener la calma',
    process: 'Retira piezas dañadas y restaura el equilibrio',
  },

  // Reservas y métricas del HUD
  'ATP': { simple: 'Combustible', process: 'Energía Celular' },
  'Energía ATP': { simple: 'Combustible', process: 'Energía Celular' },
  'Materiales': { simple: 'Piezas', process: 'Suministros' },
  'Sustratos': { simple: 'Piezas Base', process: 'Suministros Base' },
  'Cap. Plegado': { simple: 'Ayuda Forma', process: 'Cap. Doblado' },
  'Membrana': { simple: 'Piel Ext.', process: 'Frontera' },
  'Lípidos Membrana': { simple: 'Parches Piel', process: 'Lípidos Frontera' },
  'Señalización': { simple: 'Mensajes', process: 'Flujo Señal' },
  'Estrés RE': { simple: 'Atasco', process: 'Sobrecarga' },
  'Redox y Estrés': { simple: 'Calma', process: 'Equilibrio' },

  // Textos clave de la interfaz
  'Atlas Molecular': { simple: 'Guía de la Célula', process: 'Directorio de Procesos' },
  'Escáner Molecular': { simple: 'Visor Cercano', process: 'Inspector de Proceso' },
  'Inventario Molecular': { simple: 'Objetos Reunidos', process: 'Fichas de Proceso' },
  'Inventario y Tesoro Conceptual': { simple: 'Objetos e Ideas Clave', process: 'Fichas y Principios' },
  'Tesoro Conceptual': { simple: 'Ideas Clave', process: 'Principios de Proceso' },
  'Entrar al Laberinto Molecular': { simple: 'Comenzar Aventura', process: 'Entrar a la Ruta' },
  'Mecanismo Biológico': { simple: 'Cómo Funciona', process: 'Lógica del Proceso' },
  'Precisión Mecanística': { simple: 'Precisión', process: 'Precisión del Proceso' },
  'Moléculas Catalogadas': { simple: 'Piezas Descubiertas', process: 'Unidades Registradas' },
  'Señal de Destino': { simple: 'Etiqueta de Envío', process: 'Etiqueta de Ruta' },
  'Socios de Interacción': { simple: 'Ayudantes', process: 'Componentes Asociados' },
  'Función Biológica': { simple: 'Su Trabajo', process: 'Rol en el Proceso' },
  'Tu Proteína Guía': { simple: 'Tu Guía Celular', process: 'Tu Guía de Proceso' },
  'Iniciar División Celular (Mitosis)': { simple: 'Iniciar División Celular', process: 'Iniciar División Celular' },
  'Guiar al Orgánulo': { simple: 'Guiar a la Sala Celular', process: 'Guiar al Compartimento' },
  'Navegar al Orgánulo': { simple: 'Nadar a la Sala Celular', process: 'Navegar al Compartimento' },
  'Arrastra para girar el mapa celular 3D · Haz clic en un orgánulo para inspeccionar o guiar': {
    simple: 'Arrastra para girar el mapa celular 3D · Haz clic en una sala celular para inspeccionar o fijar una guía',
    process: 'Arrastra para girar el mapa celular 3D · Haz clic en un compartimento para inspeccionar o guiar',
  },
  'Explora los orgánulos en primera persona. Acércate al Núcleo o abre el Mapa [M] para entrar en "Del Gen a la Señal".': {
    simple: 'Explora las salas celulares en primera persona. Acércate al Centro de Control o abre el Mapa [M] para entrar en "Del Gen a la Señal".',
    process: 'Explora los compartimentos celulares en primera persona. Acércate al Centro de Control Genético o abre el Mapa [M] para entrar en "Del Gen a la Señal".',
  },
  'Acércate al Núcleo adelante (o abre el Mapa [M]) y pulsa [E] para iniciar "Del Gen a la Señal".': {
    simple: 'Acércate al Centro de Control que está adelante (o abre el Mapa [M]) y pulsa [E] para iniciar "Del Gen a la Señal".',
    process: 'Acércate al Centro de Control Genético adelante (o abre el Mapa [M]) y pulsa [E] para iniciar "Del Gen a la Señal".',
  },
  'Campaña integrada de 13 etapas: Cromatina → Transcripción → Exportación ARNm → Traducción SRP/RE → Plegamiento → Golgi → Secreción → Cascada de Señalización → Retroalimentación Transcripcional': {
    simple: 'Viaje de 13 pasos: Desbloquear el ADN → Copiar y editar el mensaje → Armar y doblar el sensor → Empacarlo en el Centro de Envíos → Llevarlo a la piel exterior → Enviar la señal de vuelta',
    process: 'Campaña de 13 etapas: Apertura del ADN → Copia del mensaje → Exportación → Ensamblaje → Plegado → Empaque → Secreción → Relevo de señal',
  },
  'Pulsa [E] o el botón inferior para inspeccionar este orgánulo y abrir su portal de misión.': {
    simple: 'Pulsa [E] o el botón inferior para inspeccionar esta sala celular y abrir su misión.',
    process: 'Pulsa [E] o el botón inferior para inspeccionar este compartimento y abrir su portal de misión.',
  },
  'Ampliando a Escala Molecular (×100.000)...': {
    simple: 'Acercándonos al interior profundo de la célula...',
    process: 'Acercándonos al proceso activo...',
  },
  'Regresando a Escala Celular...': {
    simple: 'Volviendo a la vista general de la célula...',
    process: 'Regresando a la vista general de la célula...',
  },
  'Trazaste el dogma central y la vía secretora completos en espacio 3D vivo: la remodelación de la cromatina desbloqueó un gen receptor silencioso, la transcripción y el procesamiento del ARN crearon un ARNm exportable, la SRP reconoció su péptido señal del RE para acoplar la traducción al RE rugoso, las chaperonas plegaron la proteína transmembrana, el Golgi la glicosiló y clasificó en vesículas secretoras, y su inserción en la membrana plasmática permitió detectar un ligando extracelular, activando una cascada de quinasas que regresó al núcleo para regular nuevos genes.': {
    simple: 'Recorriste todo el viaje dentro de la célula viva en 3D: desbloqueaste un gen guardado, copiaste y editaste sus instrucciones, llevaste la receta al Taller de Proteínas, ayudaste a doblar el nuevo sensor, le pusiste etiquetas de envío en el Centro de Envíos y lo colocaste en la piel exterior para captar un mensaje externo y avisar de vuelta al Centro de Control.',
    process: 'Completaste todo el flujo del gen a la señal en 3D: abriste un gen inactivo, copiaste y editaste su mensaje genético, guiaste el ensamblaje en el taller, plegaste y etiquetaste el sensor en el centro de empaque, y lo instalaste en la frontera celular para enviar una señal externa de vuelta al Centro de Control.',
  },

  // Proteínas guía de bienvenida (evita nombres duplicados o con género cruzado)
  'ARN Polimerasa II': { simple: 'Copiador de Genes', process: 'Complejo Copiador de Genes' },
  'Lectora de Planos del ADN': { simple: 'Lector de Planos del ADN', process: 'Lector de Planos del ADN' },
  'HAT (Acetiltransferasa de Histonas)': { simple: 'Desempaquetador del ADN', process: 'Enzima de Apertura Genética' },
  'Desempacadora de la Biblioteca del ADN': { simple: 'Desempaquetador de la Biblioteca del ADN', process: 'Apertura de la Biblioteca del ADN' },
  'Chaperona BiP': { simple: 'Ayudante BiP', process: 'Guía de Plegado BiP' },
  'Aminoacil-ARNt Sintetasa': { simple: 'Clasificadora de Piezas', process: 'Cargadora de Aminoácidos' },
  'Ubiquitina': { simple: 'Etiqueta de Reciclaje', process: 'Etiqueta de Desecho' },
  'ATP Sintasa': { simple: 'Turbina de Energía', process: 'Turbina de Energía Celular' },
  '¡Bienvenido! Soy la ARN Polimerasa II: mi trabajo es leer recetas guardadas en el ADN celular y copiarlas en instrucciones activas.': {
    simple: '¡Bienvenido! Soy el Copiador de Genes: mi trabajo es leer recetas guardadas en el ADN celular y copiarlas en instrucciones activas.',
    process: '¡Bienvenido! Soy el Complejo Copiador de Genes: mi trabajo es leer instrucciones guardadas en el ADN y copiarlas para activar el proceso.',
  },
  '¡Hola! Soy HAT, una de las desempacadoras del ADN. Aflojo los carretes apretados del ADN para que los genes ocultos puedan leerse.': {
    simple: '¡Hola! Soy el Desempaquetador del ADN. Aflojo los carretes apretados del ADN para que los genes ocultos puedan leerse.',
    process: '¡Hola! Soy la enzima de apertura genética. Aflojo el empaquetado del ADN para que los genes inactivos puedan copiarse.',
  },
  '¡Bienvenido al taller! Soy una ARNt Sintetasa: me aseguro de que cada aminoácido se acople al portador exacto antes de comenzar el ensamblaje.': {
    simple: '¡Bienvenido al taller! Soy la Clasificadora de Piezas: me aseguro de que cada pieza de proteína se una al portador correcto antes de empezar a construir.',
    process: '¡Bienvenido al taller! Soy la Cargadora de Aminoácidos: aseguro que cada aminoácido se una a su portador exacto antes de iniciar el ensamblaje.',
  },
  '¡Uff, menos mal que llegaste! Soy BiP, una chaperona del taller de proteínas: evito que las proteínas nuevas se enreden formando nudos pegajosos.': {
    simple: '¡Uff, menos mal que llegaste! Soy BiP, una ayudante del Taller de Proteínas: evito que las proteínas nuevas se enreden formando nudos pegajosos.',
    process: '¡Uff, qué bueno que llegaste! Soy BiP, guía de plegado del taller: evito que las proteínas recién hechas se enreden o se atasquen.',
  },
  '¡Rápido, entra! Soy la ATP Sintasa, una turbina molecular giratoria que recarga las baterías de ATP de toda la célula.': {
    simple: '¡Rápido, entra! Soy la Turbina de Energía, una pequeña turbina giratoria que recarga el combustible de toda la célula.',
    process: '¡Rápido, entra! Soy la Turbina de Energía, una turbina giratoria que recarga las reservas de energía de toda la célula.',
  },
  '¡Bienvenido al equipo de limpieza! Soy Ubiquitina: una pequeña proteína etiqueta que se pega a proteínas rotas para marcarlas para reciclaje.': {
    simple: '¡Bienvenido al equipo de limpieza! Soy la Etiqueta de Reciclaje: una pequeña pieza que se pega a las proteínas rotas para marcarlas y reciclarlas.',
    process: '¡Bienvenido al equipo de limpieza! Soy Ubiquitina, la etiqueta de desecho que marca las proteínas dañadas para enviarlas al reciclaje.',
  },

  // Reliquias e Ideas Clave del Tesoro (títulos naturales sin colisiones)
  'Llave Acetil-Histona': { simple: 'Llave de Desbloqueo del ADN', process: 'Llave de Apertura Genética' },
  'Jaula Chaperona': { simple: 'Jaula de Ayudantes de Forma', process: 'Jaula de Plegado Proteico' },
  'Plegamiento por Chaperonas y Respuesta UPR': { simple: 'Ayudantes de Forma y Alarma de Sobrecarga', process: 'Plegado Guiado y Respuesta al Estrés' },
  'Baliza de Fusión SNARE': { simple: 'Baliza de Entrega Celular', process: 'Baliza de Fusión de Envíos' },
  'Gemación por Cubiertas y Secreción Mediada por SNARE': { simple: 'Empaque y Envío al Exterior', process: 'Empaquetado y Secreción Celular' },
  'Jaula Triskelion de Clatrina': { simple: 'Canasta de Entrada Celular', process: 'Cubierta de Captura Celular' },
  'Blasón Proteasoma K48-Ubiquitina': { simple: 'Blasón de Reciclaje Celular', process: 'Blasón de Control de Calidad' },
  'Sistema Ubiquitina-Proteasoma y Autofagia Selectiva': { simple: 'Reciclaje de Proteínas y Limpieza Interna', process: 'Sistema de Desmontaje y Reciclaje Selectivo' },
  'Corona Rotatoria ATP F₀F₁': { simple: 'Corona de la Turbina de Energía', process: 'Corona Rotatoria de Energía' },
  'Acoplamiento Quimiosmótico y Fosforilación Oxidativa': { simple: 'Producción de Energía en la Central Eléctrica', process: 'Generación de Energía con Oxígeno' },
  'Reparación Membranosa por Calcio y Homeostasis': { simple: 'Reparación de la Piel Exterior y Equilibrio', process: 'Reparación de la Frontera Celular y Equilibrio' },
  'Círculo Exterior: Homeostasis de Reservas': { simple: 'Círculo Exterior: Equilibrio de Reservas', process: 'Círculo Exterior: Equilibrio de Reservas' },

  // 5 fases de la División Celular (ES)
  'Profase — Empaquetando el ADN y Armando el Huso': {
    simple: 'Paso 1 — Empaquetando el ADN y Preparando las Cuerdas',
    process: 'Fase 1 — Empaquetando el ADN y Armando las Rutas de Separación',
  },
  'Cada cromosoma se condensa en cromátidas hermanas mientras dos centrosomas migran a polos opuestos y tejen el huso mitótico.': {
    simple: 'Cada paquete de ADN se enrolla en dos copias gemelas mientras dos anclas se mueven a lados opuestos y tienden finas cuerdas guía.',
    process: 'Cada copia de ADN se compacta en pares gemelos mientras dos polos opuestos extienden las vías que dirigirán el reparto.',
  },
  'Metafase — Alineación Perfecta en el Centro': {
    simple: 'Paso 2 — Alineando Todas las Copias en el Centro',
    process: 'Fase 2 — Alineando Todas las Copias en la Línea Central',
  },
  'Las fibras de microtúbulos del huso se sujetan a cada par de cromosomas y los alinean exactamente en el plano ecuatorial.': {
    simple: 'Las cuerdas guía sujetan cada par de copias de ADN y las forman en una fila perfecta justo en el centro antes de dividir.',
    process: 'Las vías de separación sujetan cada par de copias genéticas y las alinean con precisión en el centro de la célula.',
  },
  'Anafase — Separando las Copias Hermanas': {
    simple: 'Paso 3 — Separando las Dos Copias Gemelas',
    process: 'Fase 3 — Llevando Copias Idénticas a Cada Extremo',
  },
  '¡El punto de control aprueba el paso! Las fibras del huso se acortan y arrastran juegos idénticos de cromosomas hacia polos opuestos.': {
    simple: '¡Todo listo! Las cuerdas se acortan y jalan dos juegos idénticos de ADN hacia los extremos opuestos de la célula que se alarga.',
    process: '¡Control superado! Las vías se acortan y arrastran juegos idénticos de información genética hacia ambos extremos.',
  },
  'Telofase y Citocinesis — Dividiéndose en Dos Células': {
    simple: 'Paso 4 — Dividiéndose Limpiamente en Dos Células',
    process: 'Fase 4 — Reconstruyendo Centros de Control y Separando la Célula',
  },
  'Dos nuevas envolturas nucleares rodean el ADN separado mientras un anillo contráctil de actomiosina estrangula la membrana plasmática por el centro.': {
    simple: 'Dos nuevas paredes del Centro de Control envuelven cada juego de ADN mientras un cinturón dorado aprieta la piel exterior justo por la mitad.',
    process: 'Dos nuevas fronteras nucleares rodean cada copia del ADN mientras un anillo contráctil cierra la frontera exterior por la mitad.',
  },
  '¡Nacen Dos Células Hijas Vivas!': {
    simple: '¡Nacen Dos Células Vivas!',
    process: '¡Nacen Dos Células Hijas Vivas!',
  },
  'Las 13 vías celulares y artefactos trabajaron en armonía: una célula dominada se ha dividido con éxito en dos células hijas completas y llenas de vida.': {
    simple: 'Los 13 trabajos y objetos de la célula funcionaron en armonía: ¡tu célula se ha dividido en dos células sanas, completas y llenas de vida!',
    process: 'Los 13 procesos y fichas trabajaron en equilibrio: una célula completa se ha dividido con éxito en dos células hijas llenas de vida.',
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
  [/\bHAT\s*\(Histone Acetyltransferase\)/gi, 'DNA unpacker'],
  [/\bBiP\s+Chaperone\b|\bChaperone\s+BiP\b/gi, 'folding helper'],
  [/\b(?:BiP|Hsp70)\s+chaperones\b|\bchaperones\s+(?:BiP|Hsp70)\b/gi, 'folding helpers'],
  [/\bATP\s+energy\b|\bGTP\/ATP\b/gi, 'energy fuel'],
  [/\bATP⁴⁻/gi, 'energy fuel'],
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
  [/\b80S ribosomes\b|\bribosomes\b/gi, 'protein builders'],
  [/\b80S ribosome\b|\bribosome\b/gi, 'protein builder'],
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
  [/\bkinesin\b|\bdynein\b/gi, 'cargo walker'],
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
  [/\bGPCR\b|\bRTK\b|\btransmembrane receptor\b/gi, 'surface antenna'],
  [/\bkinase cascade\b|\bMAPK\b|\bPKA\b/gi, 'signal relay chain'],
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
  [/\b26S proteasomes\b|\bproteasomes\b/gi, 'waste shredders'],
  [/\b26S proteasome\b|\bproteasome\b/gi, 'waste shredder'],
  [/\bpoly-?ubiquitin\b|\bubiquitination\b|\bubiquitinated\b|\bubiquitin\b|\bK48\b|\bE3 ligase\b/gi, 'recycle tag'],
  [/\bERAD\b/gi, 'workshop cleanup'],
  [/\bUPR\b|\bunfolded protein response\b/gi, 'overload alarm'],
  [/\bGLUT transporter\b|\bGLUT\b/gi, 'sugar doorway'],
  [/\bglycolysis\b/gi, 'sugar breakdown'],
  [/\bpyruvate\b/gi, 'fuel packet'],
  [/\bTCA cycle\b|\bKrebs cycle\b/gi, 'fuel furnace'],
  [/\belectron transport chain\b|\bETC\b/gi, 'energy conveyor'],
  [/\bproton-?motive force\b|\bproton gradient\b/gi, 'stored power pressure'],
  [/\bchemiosmotic\b/gi, 'power-driven'],
  [/\bATP Synthases\b/gi, 'energy turbines'],
  [/\bATP Synthase\b/gi, 'Energy Turbine'],
  [/\bATP\b/gi, 'energy fuel'],
  [/\bNADH\b|\bFADH2\b|\bNAD\+\b/gi, 'charged battery'],
  [/\bmitochondria\b/gi, 'powerhouses'],
  [/\bmitochondrion\b/gi, 'powerhouse'],
  [/\bmitochondrial\b/gi, 'powerhouse'],
  [/\bcristae\b/gi, 'inner folds'],
  [/\bESCRT\b|\bannexin\b/gi, 'patch crew'],
  [/\bp53\b/gi, 'Safety Guard'],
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
  [/\bglutathione\b|\bGSH\b|\bROS\b/gi, 'stress cleaner'],
];

/**
 * Process Flow English mode: clear functional process terms without dense molecular acronyms/jargon.
 */
const PROCESS_EN_RULES: ReplacementRule[] = [
  [/\bHAT\s*\(Histone Acetyltransferase\)/gi, 'chromatin-opening enzyme'],
  [/\bhistone acetyltransferases\b/gi, 'chromatin-opening enzymes'],
  [/\bhistone acetyltransferase\b|\bHAT\b/gi, 'chromatin-opening enzyme'],
  [/\bheterochromatin\b/gi, 'silenced DNA region'],
  [/\beuchromatin\b/gi, 'accessible DNA region'],
  [/\bH3K27ac\b|\bH3K9me3\b/gi, 'access mark'],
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
  [/\bBiP\b|\bHsp70\b/gi, 'folding guide'],
  [/\bglycosylation\b/gi, 'surface-tag attachment'],
  [/\bglycosylated\b/gi, 'surface-tagged'],
  [/\bCOPII\b|\bCOPI\b/gi, 'export carrier coat'],
  [/\bSNAREs\b/gi, 'membrane-docking locks'],
  [/\bSNARE\b/gi, 'membrane-docking lock'],
  [/\bGPCR\b|\bRTK\b/gi, 'surface signal receptor'],
  [/\bMAPK\b|\bPKA\b/gi, 'signal-relay kinase'],
  [/\bphosphorylation\b/gi, 'signal-switch activation'],
  [/\bphosphorylated\b/gi, 'activated'],
  [/\bcAMP\b/gi, 'internal messenger'],
  [/\bclathrin\b/gi, 'intake coat'],
  [/\bV-ATPase\b/gi, 'acidifying proton pump'],
  [/\bK48(?:-linked)? poly-?ubiquitin\b|\bpoly-?ubiquitin\b|\bK48\b/gi, 'disposal tag chain'],
  [/\bE3 ligase\b/gi, 'disposal-tagging unit'],
  [/\bERAD\b/gi, 'quality-control export'],
  [/\bUPR\b/gi, 'folding-stress response'],
  [/\bGLUT\b/gi, 'glucose intake channel'],
  [/\bETC\b/gi, 'energy-transfer chain'],
  [/\bNADH\b|\bFADH2\b|\bNAD\+\b/gi, 'energy carrier'],
  [/\bATP\b/gi, 'cell energy'],
  [/\bESCRT\b/gi, 'membrane-sealing complex'],
  [/\bPI\(4,5\)P2\b|\bPIP2\b/gi, 'membrane anchor lipid'],
  [/\bdNTPs?\b|\bNTPs?\b/gi, 'DNA/RNA building units'],
  [/\bGSH\/GSSG\b|\bROS\b/gi, 'oxidative stress'],
];

/**
 * Plural-aware, gender-aware, and part-of-speech-aware rules for Simple Spanish mode.
 */
const SIMPLE_ES_RULES: ReplacementRule[] = [
  // Referencias de herramientas dentro de objetivos, pistas y avisos de guía en vivo
  [/\bPlegar\s*\/\s*Chaperona(\s*\[4\])?/gi, 'Dar Forma$1'],
  [/\bReclutar\s*\/\s*Unir(\s*\[2\])?/gi, 'Conectar$1'],
  [/\bCatalizar\s*\/\s*Modificar(\s*\[3\])?/gi, 'Activar / Cambiar$1'],
  [/\bCatalizar\s*\[3\]/gi, 'Activar / Cambiar [3]'],
  [/\bTransportar\s*\/\s*Acoplar(\s*\[5\])?/gi, 'Mover / Entregar$1'],
  [/\bTransportar\s*\[5\]/gi, 'Mover / Entregar [5]'],
  [/\bDegradar\s*\/\s*Reciclar(\s*\[6\])?/gi, 'Limpiar y Reciclar$1'],
  [/\bEjecutar\s+Acción\s+Molecular\b/gi, 'Ejecutar Acción'],

  // Frases compuestas largas primero para evitar colisiones sintácticas
  [/\bHAT\s*\(Acetiltransferasa de Histonas\)/gi, 'desempaquetador del ADN'],
  [/\blas\s+HAT\b/gi, 'los desempaquetadores del ADN'],
  [/\bHATs\b/gi, 'desempaquetadores del ADN'],
  [/\babrir\s+la\s+eucromatina\b/gi, 'abrir el ADN'],
  [/\bsus\s+ARNt\b/gi, 'sus portadores de bloques'],
  [/\bAminoacil-ARNt\s+Sintetasa\b/gi, 'clasificadora de bloques'],
  [/\bMet-ARNt[ᵢi]?\b/gi, 'portador inicial de bloques'],
  [/\bARNts\b/gi, 'portadores de bloques'],
  [/\bChaperonas\s+BiP\b/gi, 'ayudantes de forma'],
  [/\bChaperona\s+BiP\b|\bBiP\s+chaperona\b/gi, 'ayudante de forma'],
  [/\bchaperonas\s+Hsp70\b/gi, 'ayudantes de forma'],
  [/\bdesplegasas\s+Hsp70\b/gi, 'ayudantes de desenredo'],
  [/\bal\s+desprenderse\s+BiP\b/gi, 'al desprenderse el ayudante de forma'],
  [/\by\s+BiP\s+requiere\b/gi, 'y el ayudante de forma requiere'],
  [/\bBiP\s*\/\s*Calnexina\b/gi, 'los ayudantes de forma y Calnexina'],
  [/\bEstación\s+Mitocondrial\s+de\s+ATP\b/gi, 'Central Eléctrica de Combustible'],
  [/\bATP\s+sintasas\b/gi, 'turbinas de energía'],
  [/\bATP\s+Sintasa\b/gi, 'turbina de energía'],
  [/\benergía\s+GTP\s*\/\s*ATP\b|\bGTP\s*\/\s*ATP\b/gi, 'combustible celular'],
  [/\benergía\s+ATP\b/gi, 'combustible'],
  [/\bATP⁴⁻/gi, 'combustible'],
  [/\boxígeno\s+molecular\b/gi, 'oxígeno'],
  [/\bARN\s+Polimerasa\s+II\b|\bARN\s+Pol\s+II\b|\bPol\s+II\b/gi, 'Copiador de Genes'],
  [/\bComplejos\s+de\s+Poro\s+Nuclear\b/gi, 'portales del centro de control'],
  [/\bComplejo\s+de\s+Poro\s+Nuclear\b/gi, 'portal del centro de control'],
  [/\bporos\s+nucleares\b/gi, 'portales del centro de control'],
  [/\bporo\s+nuclear\b|\bNPC\b/gi, 'portal del centro de control'],
  [/\benvolturas\s+nucleares\b/gi, 'paredes del centro de control'],
  [/\benvoltura\s+nuclear\b/gi, 'pared del centro de control'],
  [/\btranslocones\s+Sec61\b|\btranslocones\b/gi, 'túneles del taller'],
  [/\btranslocón\s+Sec61\b|\bSec61\b|\btranslocón\b/gi, 'túnel del taller'],
  [/\bRetículo\s+Endoplasmático\s+Rugoso\b|\bRE\s+Rugoso\b/gi, 'Taller de Proteínas'],
  [/\bRetículo\s+Endoplasmático\s+Liso\b|\bRE\s+Liso\b/gi, 'Fábrica de Suministros'],
  [/\bdel\s+RE\b/g, 'del Taller de Proteínas'],
  [/\ben\s+el\s+RE\b/g, 'en el Taller de Proteínas'],
  [/\bal\s+RE\b/g, 'al Taller de Proteínas'],
  [/\bdesde\s+el\s+RE\b/g, 'desde el Taller de Proteínas'],
  [/\bRE,\s+Golgi\b/g, 'Taller de Proteínas, Centro de Envíos'],
  [/\bseñal\s+RE\b/g, 'señal del Taller'],
  [/\bARNt\s+cargados\b/gi, 'portadores cargados'],
  [/\bExportación\s+ARNm\b/gi, 'salida del mensaje'],
  [/\bTraducción\s+SRP\s*\/\s*RE\b/gi, 'armado en el Taller de Proteínas'],
  [/\bcubiertas\s+COPII\b/gi, 'envolturas de salida'],
  [/\blípidos\s+COPII\b/gi, 'lípidos para burbujas de envío'],
  [/\bvesículas\s+retrógradas\s+COPI\b/gi, 'burbujas de regreso'],
  [/\bRetorno\s+COPI\b/gi, 'Viaje de Regreso'],
  [/\bvía\s+COPI\b/gi, 'en viaje de regreso'],
  [/\bcis-Golgi\b/gi, 'la entrada del Centro de Envíos'],
  [/\bGlicanos\s+Golgi\b/gi, 'Etiquetas del Centro de Envíos'],
  [/\bAparato\s+de\s+Golgi\b|\bGolgi\b/gi, 'Centro de Envíos'],
  [/\bvesículas\s+de\s+parche\b/gi, 'burbujas de parche'],
  [/\bvesículas\s+de\s+transporte\b/gi, 'burbujas de transporte'],
  [/\bvesículas\s+secretoras\b/gi, 'burbujas de envío'],
  [/\bvesículas\s+lipídicas\b/gi, 'burbujas de lípidos'],
  [/\bFosa\s+Recubierta\s+de\s+Clatrina\b/gi, 'bolsillo de entrada'],
  [/\btrisqueliones\s+de\s+clatrina\b/gi, 'piezas de la canasta de entrada'],
  [/\bsoltar\s+ligando\b/gi, 'soltar el mensaje externo'],
  [/\bUbiquitina\s+y\s+degrada\b/gi, 'Marca para reciclar y desarma'],
  [/\bEtiquetar\s+con\s+Poli-?Ubiquitina\b/gi, 'Marcar con Etiqueta de Reciclaje'],
  [/\bcadenas\s+de\s+poli-?ubiquitina\b/gi, 'cadenas de etiquetas de reciclaje'],
  [/\bK48-?Ubiquitina\b|\bpoli-?ubiquitina\s+K48\b/gi, 'etiqueta de reciclaje'],
  [/\bSistema\s+Ubiquitina-Proteasoma\b/gi, 'Sistema de Etiquetado y Trituración'],
  [/\bFosforilación\s+Oxidativa\b/gi, 'Producción de Energía con Oxígeno'],
  [/\bbloques\s+dNTPs?\b|\bnucleótidos\s+dNTPs?\b/gi, 'bloques de código'],
  [/\bazúcares-nucleótido\b/gi, 'azúcares especiales'],
  [/\bBono\s+de\s+Homeostasis\b/gi, 'Bono de Equilibrio'],
  [/\bacetiltransferasas?\s+de\s+histonas\b|\bHAT\b/gi, 'desempaquetador del ADN'],
  [/\bcromatina\s+activa\b/gi, 'ADN abierto y activo'],
  [/\bcromatina\s+silenciada\b/gi, 'ADN apagado'],
  [/\bcromatina\s+cerrada\b/gi, 'ADN cerrado'],
  [/\bheterocromatina\s+compacta\b/gi, 'ADN cerrado y compacto'],
  [/\bheterocromatina\s+condensada\b/gi, 'ADN cerrado y compacto'],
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
  [/\bARNt\b/gi, 'portador de bloques'],
  [/\bespliceosoma\b|\bspliceosoma\b/gi, 'editor de mensajes'],
  [/\bintrones\b/gi, 'rellenos sobrantes'],
  [/\bintrón\b/gi, 'relleno sobrante'],
  [/\bexones\b/gi, 'tramos útiles'],
  [/\bexón\b/gi, 'tramo útil'],
  [/\btranscripción\b/gi, 'copia del gen'],
  [/\btraducción\b/gi, 'fabricación de proteínas'],
  [/\bribosomas\s+80S\b|\bribosomas\b/gi, 'constructores de proteínas'],
  [/\bribosoma\s+80S\b|\bribosoma\b/gi, 'constructor de proteínas'],
  [/\bpolipéptidos\b/gi, 'cadenas nuevas de proteína'],
  [/\bpolipéptido\b/gi, 'cadena nueva de proteína'],
  [/\baminoácidos\b/gi, 'bloques de proteína'],
  [/\baminoácido\b/gi, 'bloque de proteína'],
  [/\bnucleótidos\b|\bdNTPs?\b|\bNTPs?\b/gi, 'bloques de código'],
  [/\bnucleótido\b/gi, 'bloque de código'],
  [/\bSRP\b/gi, 'lector de dirección'],
  [/\bpéptidos\s+señal\b/gi, 'códigos de envío'],
  [/\bpéptido\s+señal\b/gi, 'código de envío'],
  [/\bchaperonas\b/gi, 'ayudantes de forma'],
  [/\bchaperona\b|\bBiP\b|\bHsp70\b/gi, 'ayudante de forma'],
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
  [/\bmembrana\s+plasmática\b/gi, 'piel exterior'],
  [/\bfosfolípidos\b/gi, 'lípidos de la piel celular'],
  [/\bfosfolípido\b/gi, 'lípido de la piel celular'],
  [/\bbicapa\s+lipídica\b|\bbicapa\s+fosfolipídica\b/gi, 'capa doble de la piel celular'],
  [/\bbalsas\s+lipídicas\b/gi, 'plataformas de acople'],
  [/\bbalsa\s+lipídica\b/gi, 'plataforma de acople'],
  [/\bligandos\s+externos\b|\bligandos\s+extracelulares\b|\bligandos\b/gi, 'mensajes externos'],
  [/\bligando\s+externo\b|\bligando\s+extracelular\b|\bligando\b/gi, 'mensaje externo'],
  [/\bGPCR\b|\bRTK\b/gi, 'sensor de superficie'],
  [/\bcascada\s+de\s+quinasas\b|\bMAPK\b|\bPKA\b/gi, 'cadena de relevo'],
  [/\bfosforiló\b/gi, 'encendió'],
  [/\bfosforiladas\b/gi, 'encendidas'],
  [/\bfosforilados\b/gi, 'encendidos'],
  [/\bfosforilada\b/gi, 'encendida'],
  [/\bfosforilado\b/gi, 'encendido'],
  [/\bfosforilar\b/gi, 'activar'],
  [/\bfosforila\b/gi, 'activa'],
  [/\bfosforilación\b/gi, 'activación por interruptor'],
  [/\bclatrina\b/gi, 'canasta de entrada'],
  [/\bendosomas\b/gi, 'centros postales'],
  [/\bendosoma\b/gi, 'centro postal'],
  [/\bV-ATPasa\b/gi, 'bomba ácida'],
  [/\blisosomas\b/gi, 'centros de reciclaje'],
  [/\blisosoma\b|\bautolisosoma\b/gi, 'centro de reciclaje'],
  [/\bautofagosomas\b/gi, 'globos de limpieza'],
  [/\bautofagosoma\b/gi, 'globo de limpieza'],
  [/\bautofagia\b/gi, 'limpieza interna'],
  [/\bproteasomas\s+26S\b|\bproteasomas\b/gi, 'trituradores celulares'],
  [/\bproteasoma\s+26S\b|\bproteasoma\b/gi, 'triturador celular'],
  [/\bpoli-?ubiquitina\b|\bubiquitinación\b|\bubiquitina\b|\bK48\b/gi, 'etiqueta de reciclaje'],
  [/\bGLUT\b/gi, 'canal de azúcar'],
  [/\bglucólisis\b/gi, 'descomposición de azúcar'],
  [/\bpiruvato\b/gi, 'paquete de combustible'],
  [/\bATP\b/gi, 'combustible'],
  [/\bmitocondrias\b/gi, 'centrales eléctricas'],
  [/\bmitocondria\b/gi, 'central eléctrica'],
  [/\bmitocondriales\b/gi, 'de energía'],
  [/\bmitocondrial\b/gi, 'de energía'],
  [/\bcitocinesis\b/gi, 'división en dos células'],
  [/\bmitosis\b/gi, 'división celular'],
  [/\bcélula\s+eucariota\s+viva\b/gi, 'célula viva'],
  [/\beucariota\b/gi, 'viva'],
  [/\bcitosol\b|\bcitoplasma\b/gi, 'fluido celular'],
  // Feminine-noun + "molecular" pairs before generic masculine fallback
  [/\b(acción|maquinaria|turbina|escala|vía|señal|puerta|red|capa|etiqueta|pieza|cinta|bomba|cadena)\s+molecular\b/gi, '$1 diminuta'],
  [/\b(acciones|vías|señales|piezas|puertas|redes|etiquetas|máquinas|cadenas)\s+moleculares\b/gi, '$1 diminutas'],
  [/\bmoleculares\b/gi, 'diminutos'],
  [/\bmolecular\b/gi, 'diminuto'],
  [/\borgánulos\s+completos\b/gi, 'salas celulares completas'],
  [/\borgánulos\s+dañados\b/gi, 'salas celulares dañadas'],
  [/\borgánulos\s+ácidos\b/gi, 'salas celulares ácidas'],
  [/\borgánulos\b/gi, 'salas celulares'],
  [/\borgánulo\b/gi, 'sala celular'],
  [/\bhomeostasis\b/gi, 'equilibrio sano'],
];

const PROCESS_ES_RULES: ReplacementRule[] = [
  [/\bHAT\s*\(Acetiltransferasa de Histonas\)/gi, 'enzima de apertura genética'],
  [/\bHAT\b/gi, 'enzima de apertura genética'],
  [/\bheterocromatina\b/gi, 'región genética cerrada'],
  [/\beucromatina\b/gi, 'región genética abierta'],
  [/\bARN\s+Polimerasa\s+II\b|\bPol\s+II\b/gi, 'complejo copiador de genes'],
  [/\bpre-ARNm\b/gi, 'copia genética sin editar'],
  [/\bARNm\b/gi, 'mensaje genético'],
  [/\bARNt\b/gi, 'portador de aminoácidos'],
  [/\bespliceosoma\b|\bspliceosoma\b/gi, 'complejo editor de mensajes'],
  [/\bNPC\b/gi, 'compuerta nuclear'],
  [/\bSRP\b/gi, 'lector de ruta'],
  [/\btranslocones\s+Sec61\b|\btranslocones\b/gi, 'canales de entrada de membrana'],
  [/\bSec61\b|\btranslocón\b/gi, 'canal de entrada de membrana'],
  [/\bChaperona\s+BiP\b/gi, 'guía de plegado BiP'],
  [/\bBiP\b|\bHsp70\b/gi, 'guía de plegado'],
  [/\bglicosilación\b/gi, 'etiquetado de superficie'],
  [/\bCOPII\b|\bCOPI\b/gi, 'cubierta de envío'],
  [/\bSNAREs\b/gi, 'anclajes de fusión'],
  [/\bSNARE\b/gi, 'anclaje de fusión'],
  [/\bGPCR\b|\bRTK\b/gi, 'receptor de superficie'],
  [/\bMAPK\b|\bPKA\b/gi, 'relevo de señales'],
  [/\bfosforilación\b/gi, 'activación por interruptor'],
  [/\bV-ATPasa\b/gi, 'bomba de acidez'],
  [/\bK48\b/gi, 'etiqueta de desecho'],
  [/\bERAD\b/gi, 'control de calidad'],
  [/\bUPR\b/gi, 'respuesta al estrés'],
  [/\bGLUT\b/gi, 'canal de entrada de glucosa'],
  [/\bATP\b/gi, 'energía celular'],
  [/\bESCRT\b/gi, 'equipo de sellado'],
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
  out = out.replace(/(?<!\p{L})([\p{L}]+(?:\s+[\p{L}]+){0,2})[\s-]+\1(?!\p{L})/giu, '$1');

  // 3. Fix Spanish conjunction "e" -> "y" when the following word no longer starts with /i/ (i-, í-, hi-, hí-)
  out = out.replace(/(?<!\p{L})(e)(\s+)(?!(?:i|í|hi|hí)\p{L})([\p{L}])/giu, (m, conj, sp, next) =>
    `${preserveCase(conj, 'y')}${sp}${next}`
  );

  // 4. Masculine replaced head nouns that might follow feminine articles ("la", "de la", "a la", "una")
  const mascSingular =
    '(?:ADN|combustible|taller|centro|borrador|copiador|constructor|armado|lector|editor|fluido|desempaquetador|carrete|paquete|cierre|equilibrio|mensaje|portal|túnel|código|sensor|globo|triturador|canal|bloque|relleno|tramo|bolsillo|portador|desbloqueo|etiquetado)';
  const mascPlural =
    '(?:carretes|constructores|centros|paquetes|cierres|lípidos|generadores|mensajes|portales|túneles|códigos|sensores|globos|trituradores|bloques|rellenos|tramos|bolsillos|portadores|desempaquetadores)';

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
    '(?:cinta|puerta|piel|sala|etiqueta|burbuja|señal|trituradora|oficina|estación|pared|antena|bomba|cadena|pieza|letra|parte|central|capa|turbina|envoltura|plataforma|canasta|fábrica|limpieza|división|copia|fabricación|activación|descomposición|compuerta|cubierta|enzima|región|bobina|clasificadora)';
  const femPlural =
    '(?:cintas|puertas|salas|etiquetas|burbujas|señales|trituradoras|oficinas|estaciones|paredes|antenas|bombas|cadenas|piezas|letras|partes|centrales|capas|turbinas|envolturas|plataformas|canastas|compuertas|cubiertas|bobinas)';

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
  out = out.replace(/(?<!\p{L})Copiador\s+de\s+Genes\s+liberada(?!\p{L})/giu, 'Copiador de Genes liberado');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+abierta(?!\p{L})/giu, 'ADN abierto');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+permisiva(?!\p{L})/giu, 'ADN abierto y accesible');
  out = out.replace(/(?<!\p{L})ADN\s+abierto\s+expuesta(?!\p{L})/giu, 'ADN abierto y expuesto');
  out = out.replace(/(?<!\p{L})ADN\s+cerrado\s+(?:compacta|condensada)(?!\p{L})/giu, 'ADN cerrado y compacto');
  out = out.replace(/(?<!\p{L})señales\s+externas\s+externos(?!\p{L})/giu, 'señales externas');
  out = out.replace(/(?<!\p{L})señal\s+externa\s+externo(?!\p{L})/giu, 'señal externa');
  out = out.replace(/(?<!\p{L})salas\s+celulares\s+completos(?!\p{L})/giu, 'salas celulares completas');
  out = out.replace(/(?<!\p{L})salas\s+celulares\s+dañados(?!\p{L})/giu, 'salas celulares dañadas');
  out = out.replace(/(?<!\p{L})salas\s+celulares\s+ácidos(?!\p{L})/giu, 'salas celulares ácidas');
  out = out.replace(/(?<!\p{L})salas\s+celulares\s+bioenergéticos(?!\p{L})/giu, 'salas celulares de energía');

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
    /\b(an)\s+((?:cell|DNA|protein|delivery|folding|power|sugar|recycle|waste|signal|surface|docking|workshop|control|message|block|patch|cargo|fuel|stored|pickup|clean|kept|front|tail|gene|tiny|living)\b)/gi,
    (m, art, next) => `${preserveCase(art, 'a')} ${next}`
  );

  // Fix "a" before vowel-sound replaced words
  out = out.replace(
    /\b(a)\s+((?:outside|energy|address|extra|incoming|open|acid|old|overload|outer|internal)\b)/gi,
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
