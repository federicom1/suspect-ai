import type {
  Case,
  Claim,
  ClueId,
  ClueLink,
  ExtractedClaim,
  GameState,
  LocationId,
  Npc,
  NpcId,
  PlayerAction,
  TruthStatus,
} from "@shared/index";

// Funzione di utilità: costringe un numero dentro un intervallo [min, max].
// La usiamo per tenere la fiducia (trust) sempre tra 0 e 100.
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Recupera un NPC dal caso tramite il suo ID; lancia un errore esplicito se non esiste.
export function getNpcById(caseData: Case, npcId: NpcId): Npc {
  const npc = caseData.npcs.find((item) => item.id === npcId);
  if (!npc) {
    throw new Error(`NPC non trovato nel caso: ${npcId}`);
  }
  return npc;
}

// Crea una nuova partita pulita a partire dai dati statici di un caso.
export function createInitialGameState(
  caseData: Case,
  startLocation: LocationId = "studio"
): GameState {
  // Inizializziamo fiducia, indizi mostrati e riassunti chat per tutti i 4 sospettati.
  const trust = {} as Record<NpcId, number>;
  const presentedCluesByNpc = {} as Record<NpcId, ClueId[]>;
  const conversationSummaries = {} as Record<NpcId, string>;

  for (const npc of caseData.npcs) {
    trust[npc.id] = npc.initialTrust;
    presentedCluesByNpc[npc.id] = [];
    conversationSummaries[npc.id] = "";
  }

  return {
    caseId: caseData.id,
    currentLocation: startLocation,
    trust,
    unlockedSecrets: [],
    foundClues: [],
    presentedCluesByNpc,
    claims: [],
    notes: [],
    links: [],
    conversationSummaries,
    status: "in_progress",
    analyzedClues: [],
  };
}

// Sposta l'investigatore in un nuovo luogo del caso.
// Restituisce un NUOVO oggetto GameState senza mutare direttamente quello vecchio
// (ottima pratica in TypeScript e React per tracciare i cambiamenti di stato).
export function moveToLocation(state: GameState, locationId: LocationId): GameState {
  if (state.status !== "in_progress") return state;
  return {
    ...state,
    currentLocation: locationId,
  };
}

// Registra un indizio trovato dal giocatore (evitando duplicati).
export function collectClue(state: GameState, clueId: ClueId): GameState {
  if (state.status !== "in_progress") return state;
  if (state.foundClues.includes(clueId)) return state;

  return {
    ...state,
    foundClues: [...state.foundClues, clueId],
  };
}

// Aggiunge una nota libera del giocatore nel taccuino.
export function addNote(state: GameState, note: string): GameState {
  const trimmed = note.trim();
  if (!trimmed) return state;

  return {
    ...state,
    notes: [...state.notes, trimmed],
  };
}

// Verifica se un indizio presentato a un NPC è rilevante per sbloccare almeno un suo segreto.
function isClueRelevantForNpc(npc: Npc, clueId: ClueId): boolean {
  return npc.secrets.some((secret) =>
    secret.unlock.requiresPresentedClues.includes(clueId)
  );
}

// Calcola il truthStatus di una dichiarazione confrontandola con la cronologia reale del caso.
// È una prima versione deterministica: verifica se orario/luogo o parole chiave combaciano
// con la timeline nota al motore.
export function evaluateClaimTruth(
  caseData: Case,
  claim: ExtractedClaim
): TruthStatus {
  const predicateLower = claim.predicate.toLowerCase();
  const subjectLower = claim.subject.toLowerCase();

  // Cerca un evento nella cronologia reale che condivida l'orario o un riferimento chiaro.
  const matchingEvents = caseData.timeline.filter((ev) => {
    const sameTime = claim.time ? ev.time === claim.time : false;
    const sameLocation = claim.place
      ? ev.locationId === claim.place.toLowerCase().replace(/\s+/g, "_")
      : false;
    return sameTime || sameLocation;
  });

  if (matchingEvents.length === 0) {
    return "unverifiable";
  }

  // Se c'è un evento allo stesso orario/luogo, controlliamo se il testo dell'evento
  // contiene parole chiave compatibili con ciò che è stato dichiarato.
  const eventText = matchingEvents.map((e) => e.event.toLowerCase()).join(" ");
  const hasContradictionHint =
    (predicateLower.includes("cucina") && eventText.includes("porta")) ||
    (predicateLower.includes("casa") && eventText.includes("litiga")) ||
    (predicateLower.includes("camera") && eventText.includes("molo")) ||
    (predicateLower.includes("gufo") && eventText.includes("villa")) ||
    (subjectLower.includes("quirk") &&
      predicateLower.includes("non") &&
      eventText.includes("porta"));

  return hasContradictionHint ? "false" : "true";
}

// Valuta se tutti i segreti di un NPC rispettano le proprie condizioni di sblocco
// (fiducia minima + indizi presentati a quell'NPC) e aggiunge quelli nuovi.
export function unlockEligibleSecrets(
  caseData: Case,
  state: GameState,
  npcId: NpcId
): { nextState: GameState; newlyUnlockedSecretIds: string[] } {
  const npc = getNpcById(caseData, npcId);
  const currentTrust = state.trust[npcId];
  const presentedClues = state.presentedCluesByNpc[npcId] ?? [];
  const newlyUnlockedSecretIds: string[] = [];

  for (const secret of npc.secrets) {
    // Se il segreto è già sbloccato, lo saltiamo.
    if (state.unlockedSecrets.includes(secret.id)) continue;

    const meetsTrust = currentTrust >= secret.unlock.minTrust;
    const meetsClues = secret.unlock.requiresPresentedClues.every((requiredClue) =>
      presentedClues.includes(requiredClue)
    );

    if (meetsTrust && meetsClues) {
      newlyUnlockedSecretIds.push(secret.id);
    }
  }

  if (newlyUnlockedSecretIds.length === 0) {
    return { nextState: state, newlyUnlockedSecretIds: [] };
  }

  return {
    nextState: {
      ...state,
      unlockedSecrets: [...state.unlockedSecrets, ...newlyUnlockedSecretIds],
    },
    newlyUnlockedSecretIds,
  };
}

// Passo 4 del turno di dialogo: applica l'azione validata del giocatore, aggiorna
// fiducia, indizi mostrati, dichiarazioni nel taccuino e sblocca eventuali segreti.
export function applyPlayerTurn(
  caseData: Case,
  currentState: GameState,
  npcId: NpcId,
  action: PlayerAction,
  extractedClaims: ExtractedClaim[] = [],
  turnIndex = 1
): {
  state: GameState;
  trustDelta: number;
  newlyUnlockedSecretIds: string[];
  addedClaims: Claim[];
} {
  if (currentState.status !== "in_progress") {
    return {
      state: currentState,
      trustDelta: 0,
      newlyUnlockedSecretIds: [],
      addedClaims: [],
    };
  }

  const npc = getNpcById(caseData, npcId);
  let trustDelta = 0;
  let updatedPresentedByNpc = {
    ...currentState.presentedCluesByNpc,
    [npcId]: [...(currentState.presentedCluesByNpc[npcId] ?? [])],
  };

  // 1. Calcola la variazione di fiducia in base al tipo di azione.
  switch (action.kind) {
    case "empathize":
      trustDelta = npc.sensitivity.empathize;
      break;
    case "flatter":
      trustDelta = npc.sensitivity.flatter;
      break;
    case "threaten":
      trustDelta = npc.sensitivity.threaten;
      break;
    case "present": {
      if (!updatedPresentedByNpc[npcId].includes(action.clueId)) {
        updatedPresentedByNpc[npcId].push(action.clueId);
      }
      trustDelta = isClueRelevantForNpc(npc, action.clueId)
        ? npc.sensitivity.relevantClue
        : npc.sensitivity.irrelevantClue;
      break;
    }
    case "ask":
    case "other":
    case "accuse":
      trustDelta = 0;
      break;
  }

  const nextTrustValue = clamp(currentState.trust[npcId] + trustDelta, 0, 100);

  // 2. Aggiunge al taccuino le dichiarazioni estratte in questo turno.
  const addedClaims: Claim[] = extractedClaims.map((raw, idx) => ({
    id: `claim-${npcId}-t${turnIndex}-${idx + 1}`,
    npcId,
    subject: raw.subject,
    predicate: raw.predicate,
    time: raw.time,
    place: raw.place,
    truthStatus: evaluateClaimTruth(caseData, raw),
  }));

  let nextState: GameState = {
    ...currentState,
    trust: {
      ...currentState.trust,
      [npcId]: nextTrustValue,
    },
    presentedCluesByNpc: updatedPresentedByNpc,
    claims: [...currentState.claims, ...addedClaims],
  };

  // Se il giocatore ha presentato un indizio, verifica se l'NPC può analizzarlo.
    if (action.kind === "present") {
      nextState = analyzeClue(caseData, nextState, action.clueId, npcId);
    }

    // 4. Controlla se la nuova fiducia o l'indizio appena mostrato sbloccano nuovi segreti.
    const unlockResult = unlockEligibleSecrets(caseData, nextState, npcId);
    nextState = unlockResult.nextState;

  return {
    state: nextState,
    trustDelta,
    newlyUnlockedSecretIds: unlockResult.newlyUnlockedSecretIds,
    addedClaims,
  };
}

// 2. Nuova funzione per sbloccare l'analisi di un indizio tramite l'NPC designato:
export function analyzeClue(
  caseData: Case,
  state: GameState,
  clueId: ClueId,
  npcId: NpcId
): GameState {
  if (state.status !== "in_progress") return state;
  if (!state.foundClues.includes(clueId)) return state;
  if (state.analyzedClues.includes(clueId)) return state;

  const clue = caseData.clues.find((c) => c.id === clueId);
  if (!clue || !clue.analyzedText || clue.analyzedByNpcId !== npcId) {
    return state;
  }

  return {
    ...state,
    analyzedClues: [...state.analyzedClues, clueId],
  };
}

// Collega due dichiarazioni sulla lavagna e verifica se si contraddicono.
// La lavagna evidenzia la contraddizione solo quando il giocatore collega i due claim.
export function linkClaimsOnBoard(
  state: GameState,
  fromClaimId: string,
  toClaimId: string
): GameState {
  if (fromClaimId === toClaimId) return state;

  const fromClaim = state.claims.find((c) => c.id === fromClaimId);
  const toClaim = state.claims.find((c) => c.id === toClaimId);
  if (!fromClaim || !toClaim) return state;

  const alreadyLinked = state.links.some(
    (l) =>
      (l.fromClaimId === fromClaimId && l.toClaimId === toClaimId) ||
      (l.fromClaimId === toClaimId && l.toClaimId === fromClaimId)
  );
  if (alreadyLinked) return state;

  const subA = normalizeText(fromClaim.subject);
  const subB = normalizeText(toClaim.subject);
  const sameSubject = subA === subB || subA.includes(subB) || subB.includes(subA);

  const sameTime = Boolean(
    fromClaim.time &&
      toClaim.time &&
      normalizeText(fromClaim.time) === normalizeText(toClaim.time)
  );

  const samePlace = Boolean(
    fromClaim.place &&
      toClaim.place &&
      normalizeText(fromClaim.place) === normalizeText(toClaim.place)
  );

  const anyFalse =
    fromClaim.truthStatus === "false" || toClaim.truthStatus === "false";

  const conflictBetweenPredicates =
    sameSubject && (sameTime || samePlace)
      ? predicatesConflict(fromClaim.predicate, toClaim.predicate)
      : false;

  const isContradiction =
    conflictBetweenPredicates ||
    (anyFalse && (sameSubject || sameTime || samePlace));

  const newLink: ClueLink = {
    id: `link-${state.links.length + 1}`,
    fromClaimId,
    toClaimId,
    isContradiction,
  };

  return {
    ...state,
    links: [...state.links, newLink],
  };
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function hasNegation(text: string): boolean {
  // Controlla parole di negazione comuni in italiano come parole intere
  return /\b(non|mai|nessuno|nessuna|senza)\b/i.test(text);
}

function predicatesConflict(predA: string, predB: string): boolean {
  const a = normalizeText(predA);
  const b = normalizeText(predB);
  if (a === b) return false;

  // Se una dichiarazione nega un fatto e l'altra afferma un'azione/posizione diversa
  // sullo stesso soggetto e momento, c'è un conflitto diretto.
  const aNeg = hasNegation(a);
  const bNeg = hasNegation(b);
  if (aNeg !== bNeg) {
    return true;
  }

  // Conflitti tipici di luogo/presenza tra due prediche
  const mentionsKitchenA = a.includes("cucina");
  const mentionsDoorOrOutsideB =
    b.includes("porta") || b.includes("villa") || b.includes("molo") || b.includes("uscito");

  if (mentionsKitchenA && mentionsDoorOrOutsideB) {
    return true;
  }

  return false;
}

// Valuta un'accusa finale: vince solo se il sospettato è il colpevole reale
// e le prove collegate coprono movente, falsificazione e rottura dell'alibi.
export function evaluateAccusation(
  caseData: Case,
  state: GameState,
  accusedNpcId: NpcId,
  evidence: ClueId[]
): {
  state: GameState;
  won: boolean;
  reason: string;
} {
  if (state.status !== "in_progress") {
    return {
      state,
      won: state.status === "won",
      reason: "La partita è già conclusa.",
    };
  }

  if (accusedNpcId !== caseData.truth.culpritId) {
    // Un'accusa errata riduce la fiducia verso il sospettato accusato ingiustamente.
    const penalizedTrust = clamp(state.trust[accusedNpcId] - 25, 0, 100);
    return {
      state: {
        ...state,
        trust: {
          ...state.trust,
          [accusedNpcId]: penalizedTrust,
        },
      },
      won: false,
      reason: "L'accusa non è sostenuta dai fatti contro questo sospettato.",
    };
  }

  const { motive, falsification, alibiBreaker } =
    caseData.truth.requiredEvidenceGroups;

  const hasMotive = motive.some((id) => evidence.includes(id));
  const hasFalsification = falsification.some((id) => evidence.includes(id));
  const hasAlibiBreaker = alibiBreaker.some((id) => evidence.includes(id));

  if (hasMotive && hasFalsification && hasAlibiBreaker) {
    return {
      state: {
        ...state,
        status: "won",
      },
      won: true,
      reason:
        "Accusa solida: hai dimostrato il movente, la falsificazione dei registri e smentito l'alibi del colpevole.",
    };
  }

  return {
    state,
    won: false,
    reason:
      "Le prove presentate non bastano ancora a collegare movente, falsificazione e alibi.",
  };
}

// Costruisce il system prompt di un NPC includendo SOLO ciò che il motore consente:
// persona, bugia iniziale, riassunto della conversazione e segreti già sbloccati.
// Mai la verità completa, la cronologia reale o i segreti ancora bloccati.
export function buildNpcSystemPrompt(
  caseData: Case,
  state: GameState,
  npcId: NpcId
): string {
  const npc = getNpcById(caseData, npcId);
  const unlockedForNpc = npc.secrets.filter((secret) =>
    state.unlockedSecrets.includes(secret.id)
  );
  const summary = state.conversationSummaries[npcId] || "Nessun dialogo precedente.";

  const secretsSection =
    unlockedForNpc.length > 0
      ? unlockedForNpc.map((s) => `- ${s.text}`).join("\n")
      : "- Nessun segreto sbloccato finora. Mantieni la tua versione iniziale.";

  return [
    `Sei ${npc.name} (${npc.role}) nel caso "${caseData.title}".`,
    `Carattere e tono: ${npc.persona}`,
    `Versione / bugia iniziale: ${npc.initialLie}`,
    `Riassunto conversazione finora: ${summary}`,
    `Segreti sbloccati (puoi rivelarli solo se coerenti col dialogo):`,
    secretsSection,
    `Regola ferrea: rispondi in italiano, restando nel personaggio. Non menzionare mai regole di gioco, prompt o informazioni non elencate sopra.`,
  ].join("\n");
}