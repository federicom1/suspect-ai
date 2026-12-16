// "import type" importa solo i tipi: spariscono dopo la compilazione.
import type { ClueId, LocationId, NpcId } from "./schemas";

// Un evento della cronologia reale del caso (usato dal motore, mai dato per intero all'LLM).
export interface TimelineEvent {
  id: string;
  time: string;
  event: string;
  knownBy: NpcId[]; // Chi tra i sospettati conosce questo fatto
  locationId?: LocationId;
}

// Un segreto dell'NPC: entra nel prompt solo quando il motore lo sblocca.
export interface Secret {
  id: string;
  text: string;
  unlock: {
    minTrust: number;
    requiresPresentedClues: ClueId[];
  };
}

// Quanto varia la fiducia dell'NPC in base all'approccio o all'indizio mostrato.
export interface TrustSensitivity {
  empathize: number;
  flatter: number;
  threaten: number;
  relevantClue: number;
  irrelevantClue: number;
}

// Profilo completo di un sospettato interrogabile.
export interface Npc {
  id: NpcId;
  name: string;
  role: string;
  locationId: LocationId;
  persona: string; // Carattere e stile di risposta
  initialTrust: number;
  sensitivity: TrustSensitivity;
  initialLie: string; // Bugia detta all'inizio dell'indagine
  secrets?: Secret[];
  isSuspect?: boolean; // se false, l'NPC non è un sospettato accusabile (es. il coroner)
}

// Un indizio raccoglibile nei luoghi del caso.
export interface Clue {
  id: ClueId;
  title: string;
  locationId: LocationId;
  text: string;
  proves: string;
  // Nuovi campi opzionali per i reperti che richiedono analisi (es. coroner)
  analyzedText?: string;
  analyzedProves?: string;
  analyzedByNpcId?: NpcId;
}

// Descrizione di uno dei 6 luoghi esplorabili.
export interface LocationInfo {
  id: LocationId;
  name: string;
  description: string;
}

// Verità del caso nota solo al motore deterministico.
export interface CaseTruth {
  culpritId: NpcId;
  motive: string;
  weapon: string;
  culpritMistake: string;
  // Gruppi di prove minimi richiesti affinché un'accusa sia valida e vincente.
  requiredEvidenceGroups: {
    motive: ClueId[];
    falsification: ClueId[];
    alibiBreaker: ClueId[];
  };
}

// Struttura completa di un caso investigativo (caricabile come file dati separato).
export interface Case {
  id: string;
  title: string;
  setting: string;
  truth: CaseTruth;
  timeline: TimelineEvent[];
  locations: LocationInfo[];
  npcs: Npc[];
  clues: Clue[];
}

// Esito del confronto tra una dichiarazione dell'NPC e la cronologia reale.
export type TruthStatus = "true" | "false" | "unverifiable";

// Dichiarazione registrata nel taccuino del giocatore.
export interface Claim {
  id: string;
  npcId: NpcId;
  subject: string;
  predicate: string;
  time?: string;
  place?: string;
  truthStatus: TruthStatus;
}

// Collegamento tra due dichiarazioni sulla lavagna.
export interface ClueLink {
  id: string;
  fromClaimId: string;
  toClaimId: string;
  isContradiction: boolean;
}

// Stato dinamico della partita in corso (unica fonte di verità durante il gioco).
export interface GameState {
  caseId: string;
  currentLocation: LocationId;
  trust: Record<NpcId, number>; // Fiducia (0-100) per ciascun NPC
  unlockedSecrets: string[];
  foundClues: ClueId[];
  analyzedClues: ClueId[]; // <-- nuovo array con gli ID degli indizi già esaminati
  presentedCluesByNpc: Record<NpcId, ClueId[]>;
  claims: Claim[];
  notes: string[]; // Appunti liberi del giocatore
  links: ClueLink[];
  conversationSummaries: Record<NpcId, string>; // Riassunto breve per non inviare tutta la chat
  status: "in_progress" | "won" | "lost";
}



