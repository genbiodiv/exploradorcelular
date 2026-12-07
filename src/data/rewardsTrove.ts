import type { LocalizedText } from '../types/game';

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
      name: { en: 'Phospho-Relay Core', es: 'Núcleo Fosforrelé' },
      category: { en: 'Central Dogma Artifact', es: 'Artefacto del Dogma Central' },
      description: {
        en: 'A luminous transmembrane receptor crystal fused with a nuclear phospho-relay ring, commemorating a complete gene-to-signal feedback circuit.',
        es: 'Cristal receptor transmembrana luminoso fusionado con un anillo fosforrelé nuclear, conmemorando un circuito completo del gen a la señal.',
      },
      biologicalPower: {
        en: 'Demonstrates closed-loop gene expression: one gene builds the receptor that reprograms downstream transcription.',
        es: 'Demuestra expresión génica en bucle cerrado: un gen construye el receptor que reprograma la transcripción posterior.',
      },
      accentColor: '#5cd6c8',
      hexColor: 0x5cd6c8,
      shape: 'crystal',
      symbol: 'G→S',
    },
    concept: {
      id: 'concept_central_dogma_loop',
      missionId: 'from-gene-to-signal',
      title: { en: 'Closed-Loop Gene-to-Signal Architecture', es: 'Arquitectura en Bucle del Gen a la Señal' },
      corePrinciple: {
        en: 'Genetic information flows through spatial checkpoints—chromatin, nuclear pore, SRP/ER, Golgi, and plasma membrane—before extracellular signals loop back to alter transcription.',
        es: 'La información genética fluye por puntos espaciales —cromatina, poro nuclear, SRP/RE, Golgi y membrana— antes de que las señales externas vuelvan a modificar la transcripción.',
      },
      keyMechanism: {
        en: 'Chromatin remodeling → RNA Pol II → mRNA export → SRP-guided Sec61 insertion → BiP folding → Golgi glycosylation → ligand-activated MAPK cascade → nuclear TF.',
        es: 'Remodelación de cromatina → ARN Pol II → exportación ARNm → inserción Sec61 vía SRP → plegamiento BiP → glicosilación en Golgi → cascada MAPK → FT nuclear.',
      },
      realWorldConnection: {
        en: 'Growth factor receptor loops (such as EGFR/MAPK) control tissue renewal and are primary targets of precision oncology therapies.',
        es: 'Los bucles de receptores de factores de crecimiento (como EGFR/MAPK) regulan la renovación tisular y son blancos clave en oncología de precisión.',
      },
      accentColor: '#5cd6c8',
    },
  },
  {
    missionId: 'the-silent-gene',
    relic: {
      id: 'relic_acetyl_histone_key',
      missionId: 'the-silent-gene',
      name: { en: 'Acetyl-Histone Key', es: 'Llave Acetil-Histona' },
      category: { en: 'Epigenetic Artifact', es: 'Artefacto Epigenético' },
      description: {
        en: 'An indigo-violet chromatin helix studded with golden H3K27ac acetyl crests that unlock tightly coiled heterochromatin.',
        es: 'Hélice de cromatina índigo-violeta tachonada de crestas acetilo H3K27ac doradas que desbloquean la heterocromatina compacta.',
      },
      biologicalPower: {
        en: 'Neutralizes positive lysine charges on histone tails so DNA loosens for Mediator and RNA Polymerase II.',
        es: 'Neutraliza las cargas positivas de lisinas en colas de histonas para relajar el ADN ante Mediador y ARN Polimerasa II.',
      },
      accentColor: '#a78bfa',
      hexColor: 0xa78bfa,
      shape: 'helix',
      symbol: 'AcK',
    },
    concept: {
      id: 'concept_epigenetic_chromatin',
      missionId: 'the-silent-gene',
      title: { en: 'Epigenetic Chromatin Accessibility & Enhancer Looping', es: 'Accesibilidad Epigenética y Bucles Potenciadores' },
      corePrinciple: {
        en: 'Identical DNA sequences produce different cell types because histone modifications and enhancer-promoter looping determine which loci RNA Polymerase II can access.',
        es: 'Secuencias de ADN idénticas originan tipos celulares distintos porque las marcas de histonas y los bucles potenciador-promotor deciden qué loci son accesibles.',
      },
      keyMechanism: {
        en: 'H3K9me3 erasure → HAT histone acetylation → Mediator enhancer looping → Pre-Initiation Complex → CTD phosphorylation & promoter escape.',
        es: 'Borrado H3K9me3 → acetilación por HAT → bucle potenciador con Mediador → Complejo de Preiniciación → fosforilación CTD y escape promotor.',
      },
      realWorldConnection: {
        en: 'Histone deacetylase (HDAC) inhibitors and epigenetic drugs reactivate silenced tumor-suppressor genes in hematologic malignancies.',
        es: 'Los inhibidores de HDAC y fármacos epigenéticos reactivan genes supresores silenciados en neoplasias hematológicas.',
      },
      accentColor: '#a78bfa',
    },
  },
  {
    missionId: 'the-unfinished-message',
    relic: {
      id: 'relic_mrnp_export_seal',
      missionId: 'the-unfinished-message',
      name: { en: 'm7G Cap & Export Seal', es: 'Sello Cap m7G de Exportación' },
      category: { en: 'RNA Maturation Artifact', es: 'Artefacto de Maduración de ARN' },
      description: {
        en: 'A sculpted nuclear pore passport ring bearing a 5′ methylated guanosine cap and poly(A) tail clasp.',
        es: 'Anillo pasaporte de poro nuclear esculpido con caperuza 5′ de guanosina metilada y broche de cola poli(A).',
      },
      biologicalPower: {
        en: 'Certifies spliced, capped, and polyadenylated mRNA for licensed passage through the Nuclear Pore Complex.',
        es: 'Certifica el ARNm empalmado, con caperuza 5′ y poliadenilado para cruzar el Complejo de Poro Nuclear.',
      },
      accentColor: '#818cf8',
      hexColor: 0x818cf8,
      shape: 'ring',
      symbol: 'm7G',
    },
    concept: {
      id: 'concept_rna_processing',
      missionId: 'the-unfinished-message',
      title: { en: 'Co-Transcriptional RNA Processing & Export Quality Control', es: 'Procesamiento Cotranscripcional y Control de Exportación' },
      corePrinciple: {
        en: 'Eukaryotic pre-mRNAs are never exported raw; 5′ capping, intron splicing, and 3′ polyadenylation recruit export receptors that license nuclear exit.',
        es: 'El pre-ARNm eucariota nunca se exporta sin madurar; la caperuza 5′, el empalme y la cola poli(A) reclutan receptores que autorizan la salida nuclear.',
      },
      keyMechanism: {
        en: '5′ m7G cap → Spliceosome snRNP docking → Intron excision & exon ligation → 3′ cleavage & poly(A) tail → NXF1/NXT1 nuclear pore export.',
        es: 'Caperuza 5′ m7G → acoplamiento del espliceosoma → escisión de intrones → corte 3′ y poli(A) → exportación por poro vía NXF1/NXT1.',
      },
      realWorldConnection: {
        en: 'Antisense oligonucleotides (such as nusinersen for spinal muscular atrophy) rescue disease by correcting splice-site selection.',
        es: 'Oligonucleótidos antisentido (como nusinersen en atrofia muscular espinal) corrigen defectos terapéuticos de empalme alternativo.',
      },
      accentColor: '#818cf8',
    },
  },
  {
    missionId: 'build-the-machine',
    relic: {
      id: 'relic_80s_peptidyl_forge',
      missionId: 'build-the-machine',
      name: { en: '80S Peptidyl Forge', es: 'Forja Peptidílica 80S' },
      category: { en: 'Translation Artifact', es: 'Artefacto de Traducción' },
      description: {
        en: 'An interlocking teal ribonucleoprotein prism representing the catalytic peptidyl-transferase center of the eukaryotic ribosome.',
        es: 'Prisma ribonucleoproteico turquesa entrelazado que representa el centro catalítico peptidil-transferasa del ribosoma eucariota.',
      },
      biologicalPower: {
        en: 'Decodes triplet mRNA codons into precisely ordered polypeptide chains via aminoacyl-tRNA proofreading.',
        es: 'Decodifica codones tripletes de ARNm en cadenas polipeptídicas ordenadas mediante verificación de aminoacil-ARNt.',
      },
      accentColor: '#2dd4bf',
      hexColor: 0x2dd4bf,
      shape: 'prism',
      symbol: '80S',
    },
    concept: {
      id: 'concept_translation_fidelity',
      missionId: 'build-the-machine',
      title: { en: 'Ribosomal Decoding & Two-Step Translation Fidelity', es: 'Decodificación Ribosómica y Fidelidad Traduccional' },
      corePrinciple: {
        en: 'Translation fidelity relies on two independent molecular checks: aminoacyl-tRNA synthetases charging the right amino acid, and the ribosome verifying codon-anticodon geometry.',
        es: 'La fidelidad de la traducción depende de dos controles: la carga precisa por aminoacil-ARNt sintetasas y la verificación codón-anticodón en el ribosoma.',
      },
      keyMechanism: {
        en: 'tRNA aminoacylation → 43S AUG start-codon scan → 60S joining (80S) → A/P/E site elongation → Release factor termination.',
        es: 'Aminoacilación de ARNt → escaneo 43S del codón AUG → unión 60S (80S) → elongación en sitios A/P/E → terminación por factor de liberación.',
      },
      realWorldConnection: {
        en: 'Many clinical antibiotics selectively target bacterial 70S ribosomes without halting human cytoplasmic 80S translation.',
        es: 'Numerosos antibióticos clínicos bloquean selectivamente ribosomas bacterianos 70S sin detener la traducción humana 80S.',
      },
      accentColor: '#2dd4bf',
    },
  },
  {
    missionId: 'the-protein-that-got-lost',
    relic: {
      id: 'relic_zipcode_compass',
      missionId: 'the-protein-that-got-lost',
      name: { en: 'Signal Zip-Code Astrolabe', es: 'Astrolabio de Códigos Señal' },
      category: { en: 'Localization Artifact', es: 'Artefacto de Localización' },
      description: {
        en: 'A tri-axis molecular astrolabe engraved with NLS, MTS, and hydrophobic ER signal-peptide vectors.',
        es: 'Astrolabio molecular de tres ejes grabado con vectores de péptido señal NLS, MTS y del RE hidrofóbico.',
      },
      biologicalPower: {
        en: 'Routes newly translated polypeptides to their exact organelle address through dedicated import receptors.',
        es: 'Dirige polipéptidos recién traducidos hacia su orgánulo exacto mediante receptores de importación dedicados.',
      },
      accentColor: '#fb923c',
      hexColor: 0xfb923c,
      shape: 'ring',
      symbol: 'ZIP',
    },
    concept: {
      id: 'concept_protein_sorting',
      missionId: 'the-protein-that-got-lost',
      title: { en: 'Targeting Signals & Organellar Zip Codes', es: 'Señales de Destino y Códigos Postales Organulares' },
      corePrinciple: {
        en: 'Proteins do not wander randomly to their compartments; short amino-acid signal peptides act as molecular zip codes recognized by cytosolic sorting receptors.',
        es: 'Las proteínas no vagan al azar; péptidos señal cortos actúan como códigos postales reconocidos por receptores citosólicos específicos.',
      },
      keyMechanism: {
        en: 'Basic NLS → Importin → Nuclear Pore; Amphipathic N-terminal MTS → TOM/TIM → Mitochondrial Matrix; Hydrophobic ER signal → SRP/Sec61 & KDEL COPI retrieval.',
        es: 'NLS básica → Importina → Poro Nuclear; MTS anfipática → TOM/TIM → Matriz Mitocondrial; Señal hidrofóbica RE → SRP/Sec61 y retorno KDEL por COPI.',
      },
      realWorldConnection: {
        en: 'Mislocalized proteins cause human disorders such as primary hyperoxaluria (peroxisomal enzyme mistargeted to mitochondria).',
        es: 'La mala localización proteica causa enfermedades como la hiperoxaluria primaria (enzima peroxisomal desviada a mitocondrias).',
      },
      accentColor: '#fb923c',
    },
  },
  {
    missionId: 'folding-under-pressure',
    relic: {
      id: 'relic_bip_chaperone_cage',
      missionId: 'folding-under-pressure',
      name: { en: 'BiP Chaperone Cage', es: 'Jaula Chaperona BiP' },
      category: { en: 'Proteostasis Artifact', es: 'Artefacto de Proteostasis' },
      description: {
        en: 'An amber-violet geodesic folding chamber that shields exposed hydrophobic patches until native 3D structure stabilizes.',
        es: 'Cámara geodésica de plegamiento ámbar-violeta que protege parches hidrofóbicos hasta estabilizar la estructura 3D nativa.',
      },
      biologicalPower: {
        en: 'Balances translational throughput against ER folding capacity via the Unfolded Protein Response (UPR).',
        es: 'Equilibra la velocidad de traducción frente a la capacidad de plegado del RE mediante la Respuesta UPR.',
      },
      accentColor: '#f59e0b',
      hexColor: 0xf59e0b,
      shape: 'cage',
      symbol: 'UPR',
    },
    concept: {
      id: 'concept_upr_chaperones',
      missionId: 'folding-under-pressure',
      title: { en: 'Chaperone-Assisted Folding & the Unfolded Protein Response', es: 'Plegamiento por Chaperonas y Respuesta UPR' },
      corePrinciple: {
        en: 'When nascent protein load exceeds chaperone capacity, ER stress sensors simultaneously slow translation and expand chaperone synthesis to prevent toxic aggregation.',
        es: 'Cuando la carga de proteínas nacientes supera la capacidad de chaperonas, los sensores del RE frenan la traducción y amplían las chaperonas.',
      },
      keyMechanism: {
        en: 'IRE1/PERK stress sensing → XBP1 chaperone upregulation → eIF2α translation attenuation → BiP (ER Hsp70)/Calnexin ATP-driven refolding → PDI disulfide stabilization.',
        es: 'Sensado IRE1/PERK → inducción de chaperonas XBP1 → atenuación traduccional eIF2α → replegado por BiP (Hsp70 del RE)/Calnexina → puentes disulfuro por PDI.',
      },
      realWorldConnection: {
        en: 'Chronic ER folding stress contributes to neurodegenerative aggregation diseases, cystic fibrosis (CFTR), and pancreatic β-cell failure.',
        es: 'El estrés crónico de plegado en el RE contribuye a enfermedades neurodegenerativas, fibrosis quística (CFTR) y disfunción de células β.',
      },
      accentColor: '#f59e0b',
    },
  },
  {
    missionId: 'package-outside-world',
    relic: {
      id: 'relic_snare_fusion_beacon',
      missionId: 'package-outside-world',
      name: { en: 'SNARE Fusion Beacon', es: 'Baliza de Fusión SNARE' },
      category: { en: 'Secretory Traffic Artifact', es: 'Artefacto de Tráfico Secretor' },
      description: {
        en: 'An emerald coiled-coil vesicle beacon symbolizing the interlocking v-SNARE and t-SNARE helices that drive membrane fusion.',
        es: 'Baliza vesicular esmeralda en hélice enrollada que simboliza las hélices v-SNARE y t-SNARE que impulsan la fusión de membranas.',
      },
      biologicalPower: {
        en: 'Directs directional cargo flow from COPII ER exit sites across Golgi cisternae to regulated exocytosis.',
        es: 'Dirige el flujo direccional de carga desde sitios de salida COPII del RE por el Golgi hasta la exocitosis regulada.',
      },
      accentColor: '#34d399',
      hexColor: 0x34d399,
      shape: 'cage',
      symbol: 'EXO',
    },
    concept: {
      id: 'concept_vesicular_secretion',
      missionId: 'package-outside-world',
      title: { en: 'Coat-Driven Budding & SNARE-Mediated Secretion', es: 'Gemación por Cubiertas y Secreción Mediada por SNARE' },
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
      name: { en: 'cAMP Amplifier Vial', es: 'Vial Amplificador de AMPc' },
      category: { en: 'Signal Transduction Artifact', es: 'Artefacto de Transducción de Señales' },
      description: {
        en: 'A sapphire-gold signaling crystal encapsulating a second-messenger cascade where one ligand triggers thousands of intracellular events.',
        es: 'Cristal zafiro-dorado de señalización que encapsula una cascada de segundos mensajeros donde un ligando dispara miles de eventos.',
      },
      biologicalPower: {
        en: 'Integrates fast GPCR cAMP amplification with RTK phosphorylation crosstalk and phosphodiesterase termination.',
        es: 'Integra amplificación rápida GPCR-AMPc con señalización cruzada RTK y terminación por fosfodiesterasa.',
      },
      accentColor: '#38bdf8',
      hexColor: 0x38bdf8,
      shape: 'crystal',
      symbol: 'cAMP',
    },
    concept: {
      id: 'concept_signal_amplification',
      missionId: 'the-message-from-outside',
      title: { en: 'Second-Messenger Amplification & Pathway Crosstalk', es: 'Amplificación por Segundos Mensajeros y Señalización Cruzada' },
      corePrinciple: {
        en: 'Cell-surface receptors convert tiny extracellular hormone concentrations into robust intracellular responses via enzymatic cascades, then reset rapidly via negative feedback.',
        es: 'Los receptores de superficie convierten señales hormonales mínimas en respuestas robustas mediante cascadas enzimáticas y se reinician por retroalimentación negativa.',
      },
      keyMechanism: {
        en: 'GPCR Gαs-GTP → Adenylyl cyclase → cAMP → PKA catalytic release + RTK/Grb2/SOS → MAPK/ERK crosstalk → Nuclear PKA/ERK import & CREB activation (reset by PDE).',
        es: 'GPCR Gαs-GTP → Adenilil ciclasa → AMPc → liberación catalítica de PKA + RTK/Grb2/SOS → diálogo MAPK/ERK → entrada nuclear y activación de CREB (cierre por PDE).',
      },
      realWorldConnection: {
        en: 'Over one-third of all FDA-approved pharmaceuticals modulate GPCR signaling, while caffeine acts by inhibiting cAMP phosphodiesterases.',
        es: 'Más de un tercio de los fármacos aprobados modulan receptores GPCR, mientras que la cafeína inhibe fosfodiesterasas de AMPc.',
      },
      accentColor: '#38bdf8',
    },
  },
  {
    missionId: 'the-disappearing-receptor',
    relic: {
      id: 'relic_clathrin_lattice',
      missionId: 'the-disappearing-receptor',
      name: { en: 'Clathrin Triskelion Cage', es: 'Jaula Triskelion de Clatrina' },
      category: { en: 'Endocytosis Artifact', es: 'Artefacto de Endocitosis' },
      description: {
        en: 'A geometric blue-violet geodesic clathrin polyhedron representing receptor-mediated endocytosis and endosomal sorting.',
        es: 'Poliedro geodésico azul-violeta de clatrina que representa la endocitosis mediada por receptor y clasificación endosomal.',
      },
      biologicalPower: {
        en: 'Tunes receptor sensitivity by pulling overstimulated receptors inside and recycling refreshed receptors back to the surface.',
        es: 'Regula la sensibilidad retirando receptores sobreestimulados y reciclando receptores renovados a la superficie.',
      },
      accentColor: '#60a5fa',
      hexColor: 0x60a5fa,
      shape: 'cage',
      symbol: 'ENDO',
    },
    concept: {
      id: 'concept_endocytosis_recycling',
      missionId: 'the-disappearing-receptor',
      title: { en: 'Receptor-Mediated Endocytosis & Endosomal Sorting', es: 'Endocitosis Mediada por Receptor y Clasificación Endosomal' },
      corePrinciple: {
        en: 'The plasma membrane is constantly remodeled: β-arrestin, clathrin, and dynamin internalize active receptors into early endosomes where pH decides recycling vs. degradation.',
        es: 'La membrana plasmática se remodela continuamente: β-arrestina, clatrina y dinamina internalizan receptores en endosomas donde el pH decide reciclaje o degradación.',
      },
      keyMechanism: {
        en: 'β-Arrestin tagging → Clathrin pit assembly → Dynamin GTP scission → Early endosome pH sorting → Rab11 recycling back to plasma membrane.',
        es: 'Marcaje β-arrestina → fosa recubierta de clatrina → escisión por dinamina-GTP → clasificación por pH endosomal → reciclaje Rab11 a la membrana.',
      },
      realWorldConnection: {
        en: 'LDL cholesterol clearance depends on clathrin-mediated endocytosis; mutations in LDL receptor internalization cause familial hypercholesterolemia.',
        es: 'La captación de colesterol LDL depende de la endocitosis por clatrina; sus mutaciones causan hipercolesterolemia familiar.',
      },
      accentColor: '#60a5fa',
    },
  },
  {
    missionId: 'take-out-the-garbage',
    relic: {
      id: 'relic_proteasome_seal',
      missionId: 'take-out-the-garbage',
      name: { en: 'K48-Ubiquitin Proteasome Crest', es: 'Blasón Proteasoma Ubiquitina-K48' },
      category: { en: 'Cellular Recycling Artifact', es: 'Artefacto de Reciclaje Celular' },
      description: {
        en: 'A rose-amber barrel crest encircled by a four-link K48 polyubiquitin chain and acidic lysosomal hydrolase core.',
        es: 'Blasón en barril rosa-ámbar rodeado por una cadena poliubiquitina K48 y un núcleo hidrolásico lisosomal ácido.',
      },
      biologicalPower: {
        en: 'Unites precision single-protein proteasomal clearance with bulk mitophagy recycling to keep the cytosol stress-free.',
        es: 'Une la degradación precisa de proteínas en el proteasoma con el reciclaje masivo por mitofagia para eliminar el estrés.',
      },
      accentColor: '#f472b6',
      hexColor: 0xf472b6,
      shape: 'ring',
      symbol: 'Ub4',
    },
    concept: {
      id: 'concept_proteostasis_autophagy',
      missionId: 'take-out-the-garbage',
      title: { en: 'Ubiquitin-Proteasome System & Selective Autophagy', es: 'Sistema Ubiquitina-Proteasoma y Autofagia Selectiva' },
      corePrinciple: {
        en: 'Cells rely on two complementary recycling systems: the 26S proteasome shreds individual K48-ubiquitinated proteins, while autolysosomes dismantle whole damaged organelles.',
        es: 'Las células emplean dos sistemas complementarios: el proteasoma 26S degrada proteínas marcadas con ubiquitina K48 y el autolisosoma recicla orgánulos completos.',
      },
      keyMechanism: {
        en: 'ERAD retrotranslocation → E3 K48-ubiquitin chain → 26S proteasome cleavage + PINK1/Parkin mitophagy → autophagosome + V-ATPase lysosome fusion.',
        es: 'Retrotranslocación ERAD → cadena K48 por E3 → proteasoma 26S + mitofagia PINK1/Parkin → autofagosoma + fusión con lisosoma acidificado.',
      },
      realWorldConnection: {
        en: 'Mutations in PINK1 and Parkin impair mitochondrial quality control and cause early-onset hereditary Parkinson’s disease.',
        es: 'Las mutaciones en PINK1 y Parkin alteran el control de calidad mitocondrial y causan enfermedad de Parkinson hereditaria temprana.',
      },
      accentColor: '#f472b6',
    },
  },
  {
    missionId: 'energy-crisis',
    relic: {
      id: 'relic_atp_rotor_crown',
      missionId: 'energy-crisis',
      name: { en: 'F₀F₁ ATP Rotor Crown', es: 'Corona Rotatoria ATP F₀F₁' },
      category: { en: 'Bioenergetics Artifact', es: 'Artefacto Bioenergético' },
      description: {
        en: 'A spinning solar-gold molecular turbine forged from mitochondrial inner-membrane cristae and chemiosmotic proton channels.',
        es: 'Turbina molecular dorada giratoria forjada en las crestas mitocondriales internas y canales protónicos quimiosmóticos.',
      },
      biologicalPower: {
        en: 'Converts transmembrane proton-motive force into mechanical rotation that synthesizes ATP for the entire cell.',
        es: 'Convierte la fuerza protón-motriz transmembrana en rotación mecánica que sintetiza ATP para toda la célula.',
      },
      accentColor: '#fbbf24',
      hexColor: 0xfbbf24,
      shape: 'crown',
      symbol: 'ATP',
    },
    concept: {
      id: 'concept_chemiosmosis',
      missionId: 'energy-crisis',
      title: { en: 'Chemiosmotic Coupling & Oxidative Phosphorylation', es: 'Acoplamiento Quimiosmótico y Fosforilación Oxidativa' },
      corePrinciple: {
        en: 'Electron transfer from NADH to O₂ does not make ATP directly; instead it pumps H⁺ across the inner mitochondrial membrane to power the rotary F₀F₁ ATP synthase motor.',
        es: 'El paso de electrones de NADH al O₂ no fabrica ATP directamente: bombea H⁺ a través de la membrana interna para girar el motor F₀F₁ ATP sintasa.',
      },
      keyMechanism: {
        en: 'Pyruvate import → TCA NADH generation → ETC Complexes I, III & IV H⁺ pumping → Proton-motive force → F₀F₁ rotation → ANT ATP/ADP exchange.',
        es: 'Importación de piruvato → NADH del ciclo TCA → bombeo H⁺ por Complejos I, III y IV → gradiente protónico → giro F₀F₁ → intercambio ANT.',
      },
      realWorldConnection: {
        en: 'Cyanide and carbon monoxide are lethal specifically because they inhibit Complex IV, collapsing the proton gradient within seconds.',
        es: 'El cianuro y el monóxido de carbono resultan letales al inhibir el Complejo IV, colapsando el gradiente protónico en segundos.',
      },
      accentColor: '#fbbf24',
    },
  },
  {
    missionId: 'the-broken-membrane',
    relic: {
      id: 'relic_escrt_bilayer_patch',
      missionId: 'the-broken-membrane',
      name: { en: 'ESCRT-III Bilayer Seal', es: 'Sello Bicapa ESCRT-III' },
      category: { en: 'Membrane Homeostasis Artifact', es: 'Artefacto de Homeostasis Membranosa' },
      description: {
        en: 'A spiraling cyan phospholipid prism woven with Ca²⁺-triggered annexin and ESCRT-III scission filaments.',
        es: 'Prisma fosfolipídico cian en espiral tejido con filamentos de anexina activada por Ca²⁺ y escisión ESCRT-III.',
      },
      biologicalPower: {
        en: 'Uses emergency Ca²⁺ influx as a localized repair beacon to patch plasma membrane tears within seconds.',
        es: 'Emplea la entrada urgente de Ca²⁺ como señal local de reparación para sellar roturas de membrana en segundos.',
      },
      accentColor: '#22d3ee',
      hexColor: 0x22d3ee,
      shape: 'prism',
      symbol: 'Ca²⁺',
    },
    concept: {
      id: 'concept_membrane_repair',
      missionId: 'the-broken-membrane',
      title: { en: 'Calcium-Gated Membrane Repair & Bilayer Homeostasis', es: 'Reparación Membranosa por Calcio y Homeostasis' },
      corePrinciple: {
        en: 'Because extracellular Ca²⁺ is 10,000× higher than cytosolic Ca²⁺, any membrane breach creates an instant local calcium spark that recruits vesicle patches and ESCRT-III spirals.',
        es: 'Como el Ca²⁺ extracelular es 10.000× mayor que el citosólico, toda rotura crea un destello local de calcio que recluta parches vesiculares y ESCRT-III.',
      },
      keyMechanism: {
        en: 'Membrane lesion → Ca²⁺/Annexin alarm → Smooth ER lipid replenishment → Lysosomal/endosomal patch exocytosis (Synaptotagmin VII) → ESCRT-III excision → Cortical actin recovery.',
        es: 'Lesión de membrana → alarma Ca²⁺/Anexina → reposición lipídica del RE liso → exocitosis de parches lisosomales/endosomales (Sinaptotagmina VII) → escisión ESCRT-III → actina cortical.',
      },
      realWorldConnection: {
        en: 'Skeletal muscle fibers suffer constant mechanical micro-tears; defects in dysferlin-mediated membrane repair cause muscular dystrophies.',
        es: 'Las fibras musculares sufren microrroturas mecánicas constantes; defectos en su reparación mediada por disferlina causan distrofias musculares.',
      },
      accentColor: '#22d3ee',
    },
  },
  {
    missionId: 'should-we-divide',
    relic: {
      id: 'relic_p53_guardian_sigil',
      missionId: 'should-we-divide',
      name: { en: 'p53 Genome Guardian Sigil', es: 'Sello Guardián del Genoma p53' },
      category: { en: 'Cell Cycle Artifact', es: 'Artefacto del Ciclo Celular' },
      description: {
        en: 'A tetrameric violet-gold checkpoint crown symbolizing the p53 tumor-suppressor gatekeeper of genomic integrity.',
        es: 'Corona tetramérica violeta-dorada que simboliza al guardián supresor tumoral p53 de la integridad genómica.',
      },
      biologicalPower: {
        en: 'Halts CDK-driven division via p21 until double-strand DNA breaks are faithfully repaired—protecting daughter genomes.',
        es: 'Detiene la división impulsada por CDK mediante p21 hasta reparar las roturas del ADN, protegiendo a las células hijas.',
      },
      accentColor: '#c084fc',
      hexColor: 0xc084fc,
      shape: 'crown',
      symbol: 'p53',
    },
    concept: {
      id: 'concept_dna_damage_checkpoint',
      missionId: 'should-we-divide',
      title: { en: 'Cell-Cycle Checkpoints, p53 & Genomic Integrity', es: 'Puntos de Control Celular, p53 e Integridad Genómica' },
      corePrinciple: {
        en: 'Cell division is gated by irreversible biochemical checkpoints: DNA-damage kinases stabilize p53 to pause the cycle for repair—or trigger apoptosis if damage is irreparable.',
        es: 'La división celular está controlada por puntos de control: las quinasas de daño estabilizan p53 para pausar y reparar, o inducen apoptosis si es irreparable.',
      },
      keyMechanism: {
        en: 'MRN/ATM DSB sensing → Chk2/p53 stabilization → p21 G1/S CDK arrest → NHEJ double-strand repair (Ligase IV) → MDM2 p53 turnover → S/G2 & mitotic spindle checkpoint.',
        es: 'Sensado MRN/ATM → estabilización Chk2/p53 → arresto G1/S por p21 → reparación NHEJ (Ligasa IV) → recambio p53 vía MDM2 → ciclo S/G2 y control del huso mitótico.',
      },
      realWorldConnection: {
        en: 'TP53 is the single most frequently mutated gene across human cancers because losing this checkpoint allows damaged genomes to keep dividing.',
        es: 'TP53 es el gen mutado con mayor frecuencia en el cáncer humano, pues perder este control permite dividir genomas dañados.',
      },
      accentColor: '#c084fc',
    },
  },
];

export function getMissionReward(missionId: string): MissionRewardBundle {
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
