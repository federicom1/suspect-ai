import type { ClueId, LocationId, NpcId } from "./schemas";

export interface TimelineEvent {
  id: string;
  time: string;
  event: string;
  knownBy: NpcId[];
  locationId?: LocationId;
}

export interface Secret {
  id: string;
  text: string;
  unlock: {
    minTrust: number;
    requiresPresentedClues: ClueId[];
  };
}

export interface TrustSensitivity {
  empathize: number;
  flatter: number;
  threaten: number;
  relevantClue: number;
  irrelevantClue: number;
}

export interface Npc {
  id: NpcId;
  name: string;
  role: string;
  locationId: LocationId;
  persona: string;
  initialTrust: number;
  sensitivity: TrustSensitivity;
  initialLie: string;
  secrets: Secret[];
}

export interface Clue {
  id: ClueId;
  locationId: LocationId;
  title: string;
  text: string;
  proves: string;
}

export interface LocationInfo {
  id: LocationId;
  name: string;
  description: string;
}

export interface CaseTruth {
  culpritId: NpcId;
  motive: string;
  weapon: string;
  culpritMistake: string;
  /** Categorie di prova minime richieste per vincere l'accusa */
  requiredEvidenceGroups: {
    motive: ClueId[];       // almeno uno
    falsification: ClueId[]; // almeno uno
    alibiBreaker: ClueId[]; // almeno uno
  };
}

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

export type TruthStatus = "true" | "false" | "unverifiable";

export interface Claim {
  id: string;
  npcId: NpcId;
  subject: string;
  predicate: string;
  time?: string;
  place?: string;
  truthStatus: TruthStatus;
}

export interface ClueLink {
  id: string;
  fromClaimId: string;
  toClaimId: string;
  isContradiction: boolean;
}

export interface GameState {
  caseId: string;
  currentLocation: LocationId;
  trust: Record<NpcId, number>;
  unlockedSecrets: string[];
  foundClues: ClueId[];
  presentedCluesByNpc: Record<NpcId, ClueId[]>;
  claims: Claim[];
  notes: string[];
  links: ClueLink[];
  conversationSummaries: Record<NpcId, string>;
  status: "in_progress" | "won" | "lost";
}