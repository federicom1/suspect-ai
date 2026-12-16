import { useState } from "react";
import { MOLO_9_CASE } from "../cases/molo-9";
import {
  addNote,
  applyPlayerTurn,
  collectClue,
  createInitialGameState,
  evaluateAccusation,
  linkClaimsOnBoard,
  moveToLocation,
} from "@engine/engine";
import type { ClueId, GameState, LocationId, NpcId, PlayerAction } from "@shared/index";
import { MapBar } from "./components/MapBar";
import { LocationScene } from "./components/LocationScene";
import { NpcInterrogation } from "./components/NpcInterrogation";
import { NotebookAndBoard } from "./components/NotebookAndBoard";
import { AccusationModal } from "./components/AccusationModal";

export function App() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(MOLO_9_CASE)
  );
  const [selectedNpcId, setSelectedNpcId] = useState<NpcId>("quirk");
  const [turnCounter, setTurnCounter] = useState<number>(1);
  const [lastDialogue, setLastDialogue] = useState<string>("");
  const [outcomeMessage, setOutcomeMessage] = useState<string>("");

  const currentLocationInfo =
    MOLO_9_CASE.locations.find((l) => l.id === gameState.currentLocation) ??
    MOLO_9_CASE.locations[0];

  const cluesInCurrentLocation = MOLO_9_CASE.clues.filter(
    (c) => c.locationId === gameState.currentLocation
  );

  const foundClueObjects = MOLO_9_CASE.clues.filter((c) =>
    gameState.foundClues.includes(c.id)
  );

  const handleSelectLocation = (locationId: LocationId) => {
    setGameState((prev) => moveToLocation(prev, locationId));

    // Se nel luogo c'è un sospettato assegnato, lo selezioniamo per comodità
    const npcHere = MOLO_9_CASE.npcs.find((n) => n.locationId === locationId);
    if (npcHere) {
      setSelectedNpcId(npcHere.id);
    }
  };

  const handleCollectClue = (clueId: ClueId) => {
    setGameState((prev) => collectClue(prev, clueId));
  };

  const suspectNpcs = MOLO_9_CASE.npcs.filter(
    (npc) => npc.isSuspect !== false
  );

  const handleSendAction = (
    npcId: NpcId,
    action: PlayerAction,
    playerMessage: string
  ) => {
    const npc = MOLO_9_CASE.npcs.find((n) => n.id === npcId);
    if (!npc) return;

    // Placeholder deterministico per la Fase 3: estrae un claim sintetico solo se
    // il giocatore chiede dell'orario/posizione, in attesa del classificatore LLM (Fase 4).
    const simulatedClaims =
      action.kind === "ask"
        ? [
            {
              subject: npc.name,
              predicate: npc.initialLie,
              time: "22:00",
              place: npc.locationId,
            },
          ]
        : [];

    const result = applyPlayerTurn(
      MOLO_9_CASE,
      gameState,
      npcId,
      action,
      simulatedClaims,
      turnCounter
    );

    setGameState(result.state);
    setTurnCounter((prev) => prev + 1);

    const unlockedNote =
      result.newlyUnlockedSecretIds.length > 0
        ? ` [Nuovo segreto sbloccato!]`
        : "";

    setLastDialogue(
      `${npc.name} (dopo "${playerMessage}", fiducia ${result.trustDelta >= 0 ? `+${result.trustDelta}` : result.trustDelta}): "${npc.initialLie}"${unlockedNote}`
    );
  };

  const handleAddNote = (note: string) => {
    setGameState((prev) => addNote(prev, note));
  };

  const handleLinkClaims = (fromClaimId: string, toClaimId: string) => {
    setGameState((prev) => linkClaimsOnBoard(prev, fromClaimId, toClaimId));
  };

  const handleAccuse = (npcId: NpcId, evidence: ClueId[]) => {
    const result = evaluateAccusation(MOLO_9_CASE, gameState, npcId, evidence);
    setGameState(result.state);
    setOutcomeMessage(result.reason);
  };

  const handleResetGame = () => {
    setGameState(createInitialGameState(MOLO_9_CASE));
    setSelectedNpcId("quirk");
    setTurnCounter(1);
    setLastDialogue("");
    setOutcomeMessage("");
  };

  const interrogatableNpcs = MOLO_9_CASE.npcs.filter(
    (npc) => npc.id !== "coroner" || npc.locationId === gameState.currentLocation
  );

  return (
    <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "16px" }}>
      <header style={{ marginBottom: "16px" }}>
        <h1>{MOLO_9_CASE.title}</h1>
        <p>{MOLO_9_CASE.setting}</p>
        <div>
          <span>
            Stato: <strong>{gameState.status}</strong> | Turno: <strong>{turnCounter - 1}</strong>
          </span>{" "}
          <button type="button" onClick={handleResetGame}>
            Nuova partita
          </button>
        </div>
      </header>

      <MapBar
        locations={MOLO_9_CASE.locations}
        currentLocation={gameState.currentLocation}
        onSelectLocation={handleSelectLocation}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "20px",
          marginTop: "16px",
        }}
      >
        <div>
          <LocationScene
            location={currentLocationInfo}
            cluesInLocation={cluesInCurrentLocation}
            foundClues={gameState.foundClues}
            onCollectClue={handleCollectClue}
          />

          <NpcInterrogation
            npcs={interrogatableNpcs}
            selectedNpcId={selectedNpcId}
            trustByNpc={gameState.trust}
            unlockedSecrets={gameState.unlockedSecrets}
            availableClues={foundClueObjects}
            lastDialogue={lastDialogue}
            onSelectNpc={setSelectedNpcId}
            onSendAction={handleSendAction}
          />

          <AccusationModal
            npcs={suspectNpcs}
            availableClues={foundClueObjects}
            outcomeMessage={outcomeMessage}
            onAccuse={handleAccuse}
          />
        </div>

        <NotebookAndBoard
          allClues={MOLO_9_CASE.clues}
          foundClues={gameState.foundClues}
          analyzedClues={gameState.analyzedClues}
          claims={gameState.claims}
          links={gameState.links}
          notes={gameState.notes}
          onAddNote={handleAddNote}
          onLinkClaims={handleLinkClaims}
        />
      </div>
    </main>
  );
}

export default App;