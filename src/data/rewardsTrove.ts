import type { LocalizedText } from '../types/game';
import { TUTORIAL_MISSION_ID, TUTORIAL_REWARD } from './missionTutorial';
import { OXIDATION_RUN_MISSION_ID, OXIDATION_RUN_REWARD } from './missionOxidationRun';

export type RelicShapeKind = 'crystal' | 'helix' | 'ring' | 'prism' | 'cage' | 'crown';

export interface MissionRelic {
  id: string;
  missionId: string;
  name: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  biologicalPower: LocalizedText;
  accentColor: string;
  hexColor: number;
  shape: RelicShapeKind;
  symbol: string;
}

export interface ConceptTroveEntry {
  id: string;
  missionId: string;
  title: LocalizedText;
  corePrinciple: LocalizedText;
  keyMechanism: LocalizedText;
  realWorldConnection: LocalizedText;
  accentColor: string;
}

export interface MissionRewardBundle {
  missionId: string;
  relic: MissionRelic;
  concept: ConceptTroveEntry;
}

export const MISSION_REWARDS: MissionRewardBundle[] = [
  {
    missionId: 'from-gene-to-signal',
    relic: {
      id: 'relic_signal_loop_core',
      missionId: 'from-gene-to-signal',
      name: { en: 'Phospho-Relay Core', es: 'Núcleo fosforrelé' },
      category: { en: 'Central Dogma Artifact', es: 'Artefacto del dogma central' },
      description: {
        en: 'A luminous transmembrane receptor crystal fused with a nuclear phospho-relay ring, commemorating a complete gene-to-signal feedback circuit.',
        es: 'Un cristal luminoso de receptor transmembrana unido a un anillo fosforrelé nuclear, en recuerdo de un circuito completo del gen a la señal.',
      },
      biologicalPower: {
        en: 'Demonstrates closed-loop gene expression: one gene builds the receptor that reprograms downstream transcription.',
        es: 'Muestra la expresión génica en circuito cerrado: un gen produce el receptor que después reprograma nuevos genes.',
      },
      accentColor: '#5cd6c8',
      hexColor: 0x5cd6c8,
      shape: 'crystal',
      symbol: 'G→S',
    },
    concept: {
      id: 'concept_central_dogma_loop',
      missionId: 'from-gene-to-signal',
      title: { en: 'Closed-Loop Gene-to-Signal Architecture', es: 'Circuito cerrado del gen a la señal' },
      corePrinciple: {
        en: 'Genetic information flows through spatial checkpoints—chromatin, nuclear pore, SRP/ER, Golgi, and plasma membrane—before extracellular signals loop back to alter transcription.',
        es: 'La información genética atraviesa controles espaciales —cromatina, poro nuclear, SRP/RE, Golgi y membrana— antes de que las señales externas vuelvan al núcleo para cambiar la transcripción.',
      },
      keyMechanism: {
        en: 'Chromatin remodeling → RNA Pol II → mRNA export → SRP-guided Sec61 insertion → BiP folding → Golgi glycosylation → ligand-activated MAPK cascade → nuclear TF.',
        es: 'Remodelación de cromatina → ARN Pol II → exportación del ARNm → inserción en Sec61 vía SRP → plegamiento por BiP → glicosilación en el Golgi → cascada MAPK → factor de transcripción nuclear.',
      },
      realWorldConnection: {
        en: 'Growth factor receptor loops (such as EGFR/MAPK) control tissue renewal and are primary targets of precision oncology therapies.',
        es: 'Los circuitos de receptores de factores de crecimiento (como EGFR/MAPK) regulan la renovación de tejidos y son dianas clave en oncología de precisión.',
      },
      accentColor: '#5cd6c8',
    },
  },
  {
    missionId: 'the-silent-gene',
    relic: {
      id: 'relic_acetyl_histone_key',
      missionId: 'the-silent-gene',
      name: { en: 'Acetyl-Histone Key', es: 'Llave acetil-histona' },
      category: { en: 'Epigenetic Artifact', es: 'Artefacto epigenético' },
      description: {
        en: 'An indigo-violet chromatin helix studded with golden H3K27ac acetyl crests that unlock tightly coiled heterochromatin.',
        es: 'Hélice de cromatina violeta con marcas acetilo H3K27ac doradas que abren la heterocromatina compactada.',
      },
      biologicalPower: {
        en: 'Neutralizes positive lysine charges on histone tails so DNA loosens for Mediator and RNA Polymerase II.',
        es: 'Neutraliza las cargas positivas de las lisinas en las colas de histonas para aflojar el ADN ante el complejo Mediador y la ARN polimerasa II.',
      },
      accentColor: '#a78bfa',
      hexColor: 0xa78bfa,
      shape: 'helix',
      symbol: 'AcK',
    },
    concept: {
      id: 'concept_epigenetic_chromatin',
      missionId: 'the-silent-gene',
      title: { en: 'Epigenetic Chromatin Accessibility & Enhancer Looping', es: 'Accesibilidad epigenética y bucles potenciadores' },
      corePrinciple: {
        en: 'Identical DNA sequences produce different cell types because histone modifications and enhancer-promoter looping determine which loci RNA Polymerase II can access.',
        es: 'Un mismo ADN da lugar a tipos celulares distintos porque las marcas epigenéticas y los bucles potenciador-promotor deciden qué genes puede leer la ARN polimerasa II.',
      },
      keyMechanism: {
        en: 'H3K9me3 erasure → HAT histone acetylation → Mediator enhancer looping → Pre-Initiation Complex → CTD phosphorylation & promoter escape.',
        es: 'Eliminación de H3K9me3 → acetilación por HAT → bucle potenciador con Mediador → complejo de preiniciación → fosforilación CTD y arranque de la transcripción.',
      },
      realWorldConnection: {
        en: 'Histone deacetylase (HDAC) inhibitors and epigenetic drugs reactivate silenced tumor-suppressor genes in hematologic malignancies.',
        es: 'Los inhibidores de HDAC y otros fármacos epigenéticos reactivan genes supresores silenciados en cánceres hematológicos.',
      },
      accentColor: '#a78bfa',
    },
  },
  {
    missionId: 'the-unfinished-message',
    relic: {
      id: 'relic_mrnp_export_seal',
      missionId: 'the-unfinished-message',
      name: { en: 'm7G Cap & Export Seal', es: 'Sello de caperuza m7G y exportación' },
      category: { en: 'RNA Maturation Artifact', es: 'Artefacto de maduración del ARN' },
      description: {
        en: 'A sculpted nuclear pore passport ring bearing a 5′ methylated guanosine cap and poly(A) tail clasp.',
        es: 'Anillo pasaporte del poro nuclear con caperuza 5′ de guanosina metilada y cierre de cola poli(A).',
      },
      biologicalPower: {
        en: 'Certifies spliced, capped, and polyadenylated mRNA for licensed passage through the Nuclear Pore Complex.',
        es: 'Acredita que el ARNm está empalmado, protegido con caperuza 5′ y poliadenilado para cruzar el poro nuclear.',
      },
      accentColor: '#818cf8',
      hexColor: 0x818cf8,
      shape: 'ring',
      symbol: 'm7G',
    },
    concept: {
      id: 'concept_rna_processing',
      missionId: 'the-unfinished-message',
      title: { en: 'Co-Transcriptional RNA Processing & Export Quality Control', es: 'Procesamiento del ARN y control de exportación' },
      corePrinciple: {
        en: 'Eukaryotic pre-mRNAs are never exported raw; 5′ capping, intron splicing, and 3′ polyadenylation recruit export receptors that license nuclear exit.',
        es: 'El pre-ARNm eucariota nunca sale del núcleo sin madurar: la caperuza 5′, el corte y empalme y la cola poli(A) reclutan los receptores que autorizan su salida.',
      },
      keyMechanism: {
        en: '5′ m7G cap → Spliceosome snRNP docking → Intron excision & exon ligation → 3′ cleavage & poly(A) tail → NXF1/NXT1 nuclear pore export.',
        es: 'Caperuza 5′ m7G → acoplamiento del espliceosoma → eliminación de intrones → corte 3′ y cola poli(A) → salida por el poro nuclear vía NXF1/NXT1.',
      },
      realWorldConnection: {
        en: 'Antisense oligonucleotides (such as nusinersen for spinal muscular atrophy) rescue disease by correcting splice-site selection.',
        es: 'Los oligonucleótidos antisentido (como nusinersen para la atrofia muscular espinal) tratan enfermedades corrigiendo errores de corte y empalme.',
      },
      accentColor: '#818cf8',
    },
  },
  {
    missionId: 'build-the-machine',
    relic: {
      id: 'relic_80s_peptidyl_forge',
      missionId: 'build-the-machine',
      name: { en: '80S Peptidyl Forge', es: 'Forja peptidílica 80S' },
      category: { en: 'Translation Artifact', es: 'Artefacto de traducción' },
      description: {
        en: 'An interlocking teal ribonucleoprotein prism representing the catalytic peptidyl-transferase center of the eukaryotic ribosome.',
        es: 'Prisma ribonucleoproteico turquesa que representa el centro catalítico peptidil-transferasa del ribosoma eucariota.',
      },
      biologicalPower: {
        en: 'Decodes triplet mRNA codons into precisely ordered polypeptide chains via aminoacyl-tRNA proofreading.',
        es: 'Traduce los codones del ARNm en cadenas polipeptídicas exactas verificando cada aminoacil-ARNt.',
      },
      accentColor: '#2dd4bf',
      hexColor: 0x2dd4bf,
      shape: 'prism',
      symbol: '80S',
    },
    concept: {
      id: 'concept_translation_fidelity',
      missionId: 'build-the-machine',
      title: { en: 'Ribosomal Decoding & Two-Step Translation Fidelity', es: 'Decodificación ribosómica y precisión en la traducción' },
      corePrinciple: {
        en: 'Translation fidelity relies on two independent molecular checks: aminoacyl-tRNA synthetases charging the right amino acid, and the ribosome verifying codon-anticodon geometry.',
        es: 'La precisión al fabricar proteínas depende de dos controles: cargar el aminoácido correcto en cada ARNt y comprobar el emparejamiento codón-anticodón en el ribosoma.',
      },
      keyMechanism: {
        en: 'tRNA aminoacylation → 43S AUG start-codon scan → 60S joining (80S) → A/P/E site elongation → Release factor termination.',
        es: 'Carga del ARNt → búsqueda del codón de inicio AUG (43S) → unión de 60S (80S) → elongación en los sitios A/P/E → terminación por factor de liberación.',
      },
      realWorldConnection: {
        en: 'Many clinical antibiotics selectively target bacterial 70S ribosomes without halting human cytoplasmic 80S translation.',
        es: 'Muchos antibióticos bloquean de forma selectiva los ribosomas bacterianos 70S sin detener la traducción en nuestros ribosomas 80S.',
      },
      accentColor: '#2dd4bf',
    },
  },
  {
    missionId: 'the-protein-that-got-lost',
    relic: {
      id: 'relic_zipcode_compass',
      missionId: 'the-protein-that-got-lost',
      name: { en: 'Signal Zip-Code Astrolabe', es: 'Brújula de señales de destino' },
      category: { en: 'Localization Artifact', es: 'Artefacto de localización' },
      description: {
        en: 'A tri-axis molecular astrolabe engraved with NLS, MTS, and hydrophobic ER signal-peptide vectors.',
        es: 'Brújula molecular de tres ejes grabada con las señales de destino NLS, MTS y del retículo endoplasmático.',
      },
      biologicalPower: {
        en: 'Routes newly translated polypeptides to their exact organelle address through dedicated import receptors.',
        es: 'Dirige las proteínas recién formadas a su orgánulo exacto mediante receptores de entrada específicos.',
      },
      accentColor: '#fb923c',
      hexColor: 0xfb923c,
      shape: 'ring',
      symbol: 'ZIP',
    },
    concept: {
      id: 'concept_protein_sorting',
      missionId: 'the-protein-that-got-lost',
      title: { en: 'Targeting Signals & Organellar Zip Codes', es: 'Señales de destino y códigos postales celulares' },
      corePrinciple: {
        en: 'Proteins do not wander randomly to their compartments; short amino-acid signal peptides act as molecular zip codes recognized by cytosolic sorting receptors.',
        es: 'Las proteínas no llegan al azar a su destino: llevan secuencias cortas que funcionan como códigos postales reconocidos por receptores del citosol.',
      },
      keyMechanism: {
        en: 'Basic NLS → Importin → Nuclear Pore; Amphipathic N-terminal MTS → TOM/TIM → Mitochondrial Matrix; Hydrophobic ER signal → SRP/Sec61 & KDEL COPI retrieval.',
        es: 'Señal NLS → importina → poro nuclear; secuencia MTS → TOM/TIM → matriz mitocondrial; señal del RE → SRP/Sec61 y retorno KDEL por COPI.',
      },
      realWorldConnection: {
        en: 'Mislocalized proteins cause human disorders such as primary hyperoxaluria (peroxisomal enzyme mistargeted to mitochondria).',
        es: 'Cuando una proteína llega al compartimento equivocado pueden surgir enfermedades como la hiperoxaluria primaria, donde una enzima peroxisomal acaba en la mitocondria.',
      },
      accentColor: '#fb923c',
    },
  },
  {
    missionId: 'folding-under-pressure',
    relic: {
      id: 'relic_bip_chaperone_cage',
      missionId: 'folding-under-pressure',
      name: { en: 'BiP Chaperone Cage', es: 'Cámara chaperona BiP' },
      category: { en: 'Proteostasis Artifact', es: 'Artefacto de control de calidad' },
      description: {
        en: 'An amber-violet geodesic folding chamber that shields exposed hydrophobic patches until native 3D structure stabilizes.',
        es: 'Cámara de plegamiento que protege las zonas hidrofóbicas expuestas hasta que la proteína adopta su forma 3D correcta.',
      },
      biologicalPower: {
        en: 'Balances translational throughput against ER folding capacity via the Unfolded Protein Response (UPR).',
        es: 'Equilibra el ritmo de producción de proteínas con la capacidad de plegado del RE mediante la respuesta UPR.',
      },
      accentColor: '#f59e0b',
      hexColor: 0xf59e0b,
      shape: 'cage',
      symbol: 'UPR',
    },
    concept: {
      id: 'concept_upr_chaperones',
      missionId: 'folding-under-pressure',
      title: { en: 'Chaperone-Assisted Folding & the Unfolded Protein Response', es: 'Plegamiento asistido por chaperonas y respuesta UPR' },
      corePrinciple: {
        en: 'When nascent protein load exceeds chaperone capacity, ER stress sensors simultaneously slow translation and expand chaperone synthesis to prevent toxic aggregation.',
        es: 'Cuando llegan más proteínas nuevas de las que el RE puede plegar, sus sensores frenan la traducción y producen más chaperonas para evitar agregados tóxicos.',
      },
      keyMechanism: {
        en: 'IRE1/PERK stress sensing → XBP1 chaperone upregulation → eIF2α translation attenuation → BiP (ER Hsp70)/Calnexin ATP-driven refolding → PDI disulfide stabilization.',
        es: 'Detección por IRE1/PERK → inducción de chaperonas vía XBP1 → freno traduccional por eIF2α → replegado por BiP/calnexina → puentes disulfuro por PDI.',
      },
      realWorldConnection: {
        en: 'Chronic ER folding stress contributes to neurodegenerative aggregation diseases, cystic fibrosis (CFTR), and pancreatic β-cell failure.',
        es: 'El estrés crónico del RE participa en enfermedades neurodegenerativas por agregación, la fibrosis quística (CFTR) y el fallo de las células β pancreáticas.',
      },
      accentColor: '#f59e0b',
    },
  },
  {
    missionId: 'package-outside-world',
    relic: {
      id: 'relic_snare_fusion_beacon',
      missionId: 'package-outside-world',
      name: { en: 'SNARE Fusion Beacon', es: 'Baliza de fusión SNARE' },
      category: { en: 'Secretory Traffic Artifact', es: 'Artefacto de tráfico secretor' },
      description: {
        en: 'An emerald coiled-coil vesicle beacon symbolizing the interlocking v-SNARE and t-SNARE helices that drive membrane fusion.',
        es: 'Baliza vesicular que representa el encaje entre las hélices v-SNARE y t-SNARE encargadas de fusionar membranas.',
      },
      biologicalPower: {
        en: 'Directs directional cargo flow from COPII ER exit sites across Golgi cisternae to regulated exocytosis.',
        es: 'Coordina el envío de carga desde el RE en vesículas COPII, pasando por el Golgi hasta la exocitosis regulada.',
      },
      accentColor: '#34d399',
      hexColor: 0x34d399,
      shape: 'cage',
      symbol: 'EXO',
    },
    concept: {
      id: 'concept_vesicular_secretion',
      missionId: 'package-outside-world',
      title: { en: 'Coat-Driven Budding & SNARE-Mediated Secretion', es: 'Formación de vesículas y secreción mediada por SNARE' },
      corePrinciple: {
        en: 'Vesicular transport preserves compartment identity through opposing coat systems (anterograde COPII vs. retrograde COPI) and lock-and-key SNARE fusion.',
        es: 'El transporte vesicular preserva la identidad de cada compartimento mediante cubiertas opuestas (COPII anterógrado frente a COPI retrógrado) y fusión SNARE.',
      },
      keyMechanism: {
        en: 'COPII budding → COPI KDEL retrieval → Trans-Golgi sorting → Kinesin microtubule haul → v-SNARE / t-SNARE zippering & exocytosis.',
        es: 'Gemación COPII → recuperación COPI KDEL → clasificación trans-Golgi → transporte por quinesina → cremallera SNARE y exocitosis.',
      },
      realWorldConnection: {
        en: 'Insulin secretion, neurotransmitter release at synapses, and antibody export all rely on SNARE-zippered exocytosis.',
        es: 'La secreción de insulina, la liberación de neurotransmisores sinápticos y la exportación de anticuerpos dependen de la exocitosis SNARE.',
      },
      accentColor: '#34d399',
    },
  },
  {
    missionId: 'the-message-from-outside',
    relic: {
      id: 'relic_camp_amplifier_vial',
      missionId: 'the-message-from-outside',
      name: { en: 'cAMP Amplifier Vial', es: 'Vial amplificador de AMPc' },
      category: { en: 'Signal Transduction Artifact', es: 'Artefacto de transducción de señales' },
      description: {
        en: 'A sapphire-gold signaling crystal encapsulating a second-messenger cascade where one ligand triggers thousands of intracellular events.',
        es: 'Cristal de señalización que representa una cascada de segundos mensajeros donde un solo ligando desencadena miles de respuestas dentro de la célula.',
      },
      biologicalPower: {
        en: 'Integrates fast GPCR cAMP amplification with RTK phosphorylation crosstalk and phosphodiesterase termination.',
        es: 'Coordina la rápida amplificación GPCR-AMPc con la vía RTK y su apagado controlado mediante fosfodiesterasa.',
      },
      accentColor: '#38bdf8',
      hexColor: 0x38bdf8,
      shape: 'crystal',
      symbol: 'cAMP',
    },
    concept: {
      id: 'concept_signal_amplification',
      missionId: 'the-message-from-outside',
      title: { en: 'Second-Messenger Amplification & Pathway Crosstalk', es: 'Amplificación por segundos mensajeros y señalización cruzada' },
      corePrinciple: {
        en: 'Cell-surface receptors convert tiny extracellular hormone concentrations into robust intracellular responses via enzymatic cascades, then reset rapidly via negative feedback.',
        es: 'Los receptores de membrana convierten señales hormonales diminutas en respuestas potentes mediante cascadas enzimáticas y se reinician enseguida por retroalimentación negativa.',
      },
      keyMechanism: {
        en: 'GPCR Gαs-GTP → Adenylyl cyclase → cAMP → PKA catalytic release + RTK/Grb2/SOS → MAPK/ERK crosstalk → Nuclear PKA/ERK import & CREB activation (reset by PDE).',
        es: 'GPCR Gαs-GTP → adenilil ciclasa → AMPc → activación de PKA + RTK/Grb2/SOS → cruce MAPK/ERK → entrada nuclear y activación de CREB (apagado por PDE).',
      },
      realWorldConnection: {
        en: 'Over one-third of all FDA-approved pharmaceuticals modulate GPCR signaling, while caffeine acts by inhibiting cAMP phosphodiesterases.',
        es: 'Más de un tercio de los medicamentos aprobados actúan sobre receptores GPCR, mientras que la cafeína funciona inhibiendo las fosfodiesterasas de AMPc.',
      },
      accentColor: '#38bdf8',
    },
  },
  {
    missionId: 'the-disappearing-receptor',
    relic: {
      id: 'relic_clathrin_lattice',
      missionId: 'the-disappearing-receptor',
      name: { en: 'Clathrin Triskelion Cage', es: 'Jaula de clatrina' },
      category: { en: 'Endocytosis Artifact', es: 'Artefacto de endocitosis' },
      description: {
        en: 'A geometric blue-violet geodesic clathrin polyhedron representing receptor-mediated endocytosis and endosomal sorting.',
        es: 'Poliedro geométrico de clatrina que simboliza la endocitosis mediada por receptor y la clasificación en endosomas.',
      },
      biologicalPower: {
        en: 'Tunes receptor sensitivity by pulling overstimulated receptors inside and recycling refreshed receptors back to the surface.',
        es: 'Ajusta la sensibilidad celular retirando receptores saturados y devolviendo receptores renovados a la superficie.',
      },
      accentColor: '#60a5fa',
      hexColor: 0x60a5fa,
      shape: 'cage',
      symbol: 'ENDO',
    },
    concept: {
      id: 'concept_endocytosis_recycling',
      missionId: 'the-disappearing-receptor',
      title: { en: 'Receptor-Mediated Endocytosis & Endosomal Sorting', es: 'Endocitosis mediada por receptor y clasificación endosomal' },
      corePrinciple: {
        en: 'The plasma membrane is constantly remodeled: β-arrestin, clathrin, and dynamin internalize active receptors into early endosomes where pH decides recycling vs. degradation.',
        es: 'La membrana plasmática se renueva sin cesar: β-arrestina, clatrina y dinamina introducen receptores en endosomas donde el pH decide si reciclarlos o degradarlos.',
      },
      keyMechanism: {
        en: 'β-Arrestin tagging → Clathrin pit assembly → Dynamin GTP scission → Early endosome pH sorting → Rab11 recycling back to plasma membrane.',
        es: 'Marcaje por β-arrestina → fosa de clatrina → corte por dinamina-GTP → clasificación por pH en el endosoma → retorno por Rab11 a la membrana.',
      },
      realWorldConnection: {
        en: 'LDL cholesterol clearance depends on clathrin-mediated endocytosis; mutations in LDL receptor internalization cause familial hypercholesterolemia.',
        es: 'La captación de colesterol LDL depende de la endocitosis por clatrina; los fallos en este paso causan hipercolesterolemia familiar.',
      },
      accentColor: '#60a5fa',
    },
  },
  {
    missionId: 'take-out-the-garbage',
    relic: {
      id: 'relic_proteasome_seal',
      missionId: 'take-out-the-garbage',
      name: { en: 'K48-Ubiquitin Proteasome Crest', es: 'Emblema del proteasoma ubiquitina-K48' },
      category: { en: 'Cellular Recycling Artifact', es: 'Artefacto de reciclaje celular' },
      description: {
        en: 'A rose-amber barrel crest encircled by a four-link K48 polyubiquitin chain and acidic lysosomal hydrolase core.',
        es: 'Emblema con forma de barril rodeado por una cadena de poliubiquitina K48 y un núcleo lisosomal ácido.',
      },
      biologicalPower: {
        en: 'Unites precision single-protein proteasomal clearance with bulk mitophagy recycling to keep the cytosol stress-free.',
        es: 'Combina la eliminación precisa de proteínas en el proteasoma con el reciclaje de mitocondrias dañadas para mantener sana la célula.',
      },
      accentColor: '#f472b6',
      hexColor: 0xf472b6,
      shape: 'ring',
      symbol: 'Ub4',
    },
    concept: {
      id: 'concept_proteostasis_autophagy',
      missionId: 'take-out-the-garbage',
      title: { en: 'Ubiquitin-Proteasome System & Selective Autophagy', es: 'Sistema ubiquitina-proteasoma y autofagia selectiva' },
      corePrinciple: {
        en: 'Cells rely on two complementary recycling systems: the 26S proteasome shreds individual K48-ubiquitinated proteins, while autolysosomes dismantle whole damaged organelles.',
        es: 'La célula usa dos sistemas de limpieza complementarios: el proteasoma 26S desmonta proteínas marcadas con ubiquitina K48, y el autolisosoma recicla orgánulos enteros.',
      },
      keyMechanism: {
        en: 'ERAD retrotranslocation → E3 K48-ubiquitin chain → 26S proteasome cleavage + PINK1/Parkin mitophagy → autophagosome + V-ATPase lysosome fusion.',
        es: 'Extracción ERAD → cadena K48 por E3 → proteasoma 26S + mitofagia PINK1/Parkin → autofagosoma + fusión con lisosoma acidificado.',
      },
      realWorldConnection: {
        en: 'Mutations in PINK1 and Parkin impair mitochondrial quality control and cause early-onset hereditary Parkinson’s disease.',
        es: 'Las mutaciones en PINK1 y Parkin alteran el reciclaje de mitocondrias y causan una forma hereditaria temprana de la enfermedad de Parkinson.',
      },
      accentColor: '#f472b6',
    },
  },
  {
    missionId: 'energy-crisis',
    relic: {
      id: 'relic_atp_rotor_crown',
      missionId: 'energy-crisis',
      name: { en: 'F₀F₁ ATP Rotor Crown', es: 'Corona rotatoria de ATP F₀F₁' },
      category: { en: 'Bioenergetics Artifact', es: 'Artefacto bioenergético' },
      description: {
        en: 'A spinning solar-gold molecular turbine forged from mitochondrial inner-membrane cristae and chemiosmotic proton channels.',
        es: 'Turbina molecular dorada inspirada en las crestas mitocondriales y los canales de protones que impulsan la síntesis de ATP.',
      },
      biologicalPower: {
        en: 'Converts transmembrane proton-motive force into mechanical rotation that synthesizes ATP for the entire cell.',
        es: 'Transforma el gradiente de protones en rotación mecánica para fabricar el ATP que alimenta toda la célula.',
      },
      accentColor: '#fbbf24',
      hexColor: 0xfbbf24,
      shape: 'crown',
      symbol: 'ATP',
    },
    concept: {
      id: 'concept_chemiosmosis',
      missionId: 'energy-crisis',
      title: { en: 'Chemiosmotic Coupling & Oxidative Phosphorylation', es: 'Acoplamiento quimiosmótico y fosforilación oxidativa' },
      corePrinciple: {
        en: 'Electron transfer from NADH to O₂ does not make ATP directly; instead it pumps H⁺ across the inner mitochondrial membrane to power the rotary F₀F₁ ATP synthase motor.',
        es: 'El paso de electrones del NADH al O₂ no produce ATP directamente: bombea protones H⁺ a través de la membrana interna para hacer girar el motor F₀F₁ ATP sintasa.',
      },
      keyMechanism: {
        en: 'Pyruvate import → TCA NADH generation → ETC Complexes I, III & IV H⁺ pumping → Proton-motive force → F₀F₁ rotation → ANT ATP/ADP exchange.',
        es: 'Entrada de piruvato → generación de NADH en el ciclo de Krebs → bombeo de H⁺ por los complejos I, III y IV → gradiente protónico → giro F₀F₁ → intercambio ANT.',
      },
      realWorldConnection: {
        en: 'Cyanide and carbon monoxide are lethal specifically because they inhibit Complex IV, collapsing the proton gradient within seconds.',
        es: 'El cianuro y el monóxido de carbono son letales precisamente porque bloquean el complejo IV y desploman el gradiente de protones en segundos.',
      },
      accentColor: '#fbbf24',
    },
  },
  {
    missionId: 'the-broken-membrane',
    relic: {
      id: 'relic_escrt_bilayer_patch',
      missionId: 'the-broken-membrane',
      name: { en: 'ESCRT-III Bilayer Seal', es: 'Sello de membrana ESCRT-III' },
      category: { en: 'Membrane Homeostasis Artifact', es: 'Artefacto de reparación de membrana' },
      description: {
        en: 'A spiraling cyan phospholipid prism woven with Ca²⁺-triggered annexin and ESCRT-III scission filaments.',
        es: 'Espiral de fosfolípidos entrelazada con anexinas activadas por calcio y filamentos de corte ESCRT-III.',
      },
      biologicalPower: {
        en: 'Uses emergency Ca²⁺ influx as a localized repair beacon to patch plasma membrane tears within seconds.',
        es: 'Aprovecha la entrada urgente de calcio como señal de alarma para parchar roturas de membrana en cuestión de segundos.',
      },
      accentColor: '#22d3ee',
      hexColor: 0x22d3ee,
      shape: 'prism',
      symbol: 'Ca²⁺',
    },
    concept: {
      id: 'concept_membrane_repair',
      missionId: 'the-broken-membrane',
      title: { en: 'Calcium-Gated Membrane Repair & Bilayer Homeostasis', es: 'Reparación de la membrana activada por calcio' },
      corePrinciple: {
        en: 'Because extracellular Ca²⁺ is 10,000× higher than cytosolic Ca²⁺, any membrane breach creates an instant local calcium spark that recruits vesicle patches and ESCRT-III spirals.',
        es: 'Como fuera de la célula hay 10.000 veces más calcio que dentro, cualquier grieta genera una chispa local de Ca²⁺ que atrae vesículas de parche y espirales ESCRT-III.',
      },
      keyMechanism: {
        en: 'Membrane lesion → Ca²⁺/Annexin alarm → Smooth ER lipid replenishment → Lysosomal/endosomal patch exocytosis (Synaptotagmin VII) → ESCRT-III excision → Cortical actin recovery.',
        es: 'Rotura de membrana → alarma de Ca²⁺/anexina → reposición de lípidos en el RE liso → fusión de parches vesiculares (sinaptotagmina VII) → recorte ESCRT-III → actina cortical.',
      },
      realWorldConnection: {
        en: 'Skeletal muscle fibers suffer constant mechanical micro-tears; defects in dysferlin-mediated membrane repair cause muscular dystrophies.',
        es: 'Las fibras musculares sufren microrroturas mecánicas constantemente; los fallos en su reparación por disferlina causan distrofias musculares.',
      },
      accentColor: '#22d3ee',
    },
  },
  {
    missionId: 'should-we-divide',
    relic: {
      id: 'relic_p53_guardian_sigil',
      missionId: 'should-we-divide',
      name: { en: 'p53 Genome Guardian Sigil', es: 'Emblema guardián del genoma p53' },
      category: { en: 'Cell Cycle Artifact', es: 'Artefacto del ciclo celular' },
      description: {
        en: 'A tetrameric violet-gold checkpoint crown symbolizing the p53 tumor-suppressor gatekeeper of genomic integrity.',
        es: 'Corona tetramérica violeta y dorada que representa a la proteína supresora tumoral p53, guardiana del genoma.',
      },
      biologicalPower: {
        en: 'Halts CDK-driven division via p21 until double-strand DNA breaks are faithfully repaired—protecting daughter genomes.',
        es: 'Frena la división celular mediante p21 hasta que se reparen por completo las roturas del ADN, protegiendo a las futuras células hijas.',
      },
      accentColor: '#c084fc',
      hexColor: 0xc084fc,
      shape: 'crown',
      symbol: 'p53',
    },
    concept: {
      id: 'concept_dna_damage_checkpoint',
      missionId: 'should-we-divide',
      title: { en: 'Cell-Cycle Checkpoints, p53 & Genomic Integrity', es: 'Puntos de control del ciclo celular, p53 e integridad del genoma' },
      corePrinciple: {
        en: 'Cell division is gated by irreversible biochemical checkpoints: DNA-damage kinases stabilize p53 to pause the cycle for repair—or trigger apoptosis if damage is irreparable.',
        es: 'La división celular pasa por controles estrictos: ante daños en el ADN, p53 pausa el ciclo para repararlo o activa la apoptosis si el daño es irreparable.',
      },
      keyMechanism: {
        en: 'MRN/ATM DSB sensing → Chk2/p53 stabilization → p21 G1/S CDK arrest → NHEJ double-strand repair (Ligase IV) → MDM2 p53 turnover → S/G2 & mitotic spindle checkpoint.',
        es: 'Detección por MRN/ATM → estabilización de p53 vía Chk2 → freno G1/S por p21 → reparación NHEJ (ligasa IV) → recambio de p53 por MDM2 → control del huso mitótico.',
      },
      realWorldConnection: {
        en: 'TP53 is the single most frequently mutated gene across human cancers because losing this checkpoint allows damaged genomes to keep dividing.',
        es: 'TP53 es el gen mutado con más frecuencia en el cáncer humano, porque perder este freno permite que células con ADN dañado sigan dividiéndose.',
      },
      accentColor: '#c084fc',
    },
  },
];

export function getMissionReward(missionId: string): MissionRewardBundle {
  if (missionId === TUTORIAL_MISSION_ID) {
    return TUTORIAL_REWARD;
  }
  if (missionId === OXIDATION_RUN_MISSION_ID) {
    return OXIDATION_RUN_REWARD;
  }
  return (
    MISSION_REWARDS.find((r) => r.missionId === missionId) ?? MISSION_REWARDS[0]
  );
}

export function getAllRelics(): MissionRelic[] {
  return MISSION_REWARDS.map((r) => r.relic);
}

export function getAllConcepts(): ConceptTroveEntry[] {
  return MISSION_REWARDS.map((r) => r.concept);
}
