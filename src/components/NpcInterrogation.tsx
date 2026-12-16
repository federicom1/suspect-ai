import { useState } from "react";
import type { Clue, ClueId, Npc, NpcId, PlayerAction } from "@shared/index";

interface NpcInterrogationProps {
  npcs: Npc[];
  selectedNpcId: NpcId;
  trustByNpc: Record<NpcId, number>;
  unlockedSecrets: string[];
  availableClues: Clue[];
  lastDialogue: string;
  onSelectNpc: (npcId: NpcId) => void;
  onSendAction: (npcId: NpcId, action: PlayerAction, playerMessage: string) => void;
}

export function NpcInterrogation({
  npcs,
  selectedNpcId,
  trustByNpc,
  unlockedSecrets,
  availableClues,
  lastDialogue,
  onSelectNpc,
  onSendAction,
}: NpcInterrogationProps) {
  // Stato locale del componente: il testo digitato e l'indizio scelto dal menu a tendina
  const [message, setMessage] = useState("");
  const [selectedClueId, setSelectedClueId] = useState<ClueId | "">(
    availableClues[0]?.id ?? ""
  );

  const activeNpc = npcs.find((n) => n.id === selectedNpcId) ?? npcs[0];
  const currentTrust = trustByNpc[activeNpc.id] ?? activeNpc.initialTrust;
  const npcUnlockedCount = (activeNpc.secrets ?? []).filter((s) =>
    unlockedSecrets.includes(s.id)
  ).length;

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    onSendAction(activeNpc.id, { kind: "ask", topic: trimmed }, trimmed);
    setMessage("");
  };

  return (
    <section className="npc-interrogation">
      <h2>Interrogatorio</h2>

      {/* Selezione del sospettato */}
      <div>
        {npcs.map((npc) => (
          <button
            key={npc.id}
            type="button"
            onClick={() => onSelectNpc(npc.id)}
            style={{
              fontWeight: npc.id === activeNpc.id ? "bold" : "normal",
            }}
          >
            {npc.name} ({trustByNpc[npc.id] ?? npc.initialTrust}%)
          </button>
        ))}
      </div>

      {/* Scheda sospettato */}
      <div>
        <h3>
          {activeNpc.name} — <span>{activeNpc.role}</span>
        </h3>
        <p>
          Fiducia: <strong>{currentTrust}/100</strong> | Segreti sbloccati:{" "}
          <strong>
            {npcUnlockedCount}/{(activeNpc.secrets ?? []).length}
          </strong>
        </p>
        <p>
          <em>Versione iniziale:</em> "{activeNpc.initialLie}"
        </p>
      </div>

      {/* Ultima battuta in scena (placeholder finché non colleghiamo l'LLM) */}
      <blockquote style={{ padding: "8px", borderLeft: "3px solid #94a3b8" }}>
        {lastDialogue || "In attesa di una domanda o di una prova..."}
      </blockquote>

      {/* Domanda libera */}
      <form onSubmit={handleAskSubmit}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Chiedi qualcosa a ${activeNpc.name}...`}
        />
        <button type="submit">Chiedi</button>
      </form>

      {/* Approcci rapidi */}
      <div>
        <button
          type="button"
          onClick={() =>
            onSendAction(activeNpc.id, { kind: "empathize" }, "Mostra empatia")
          }
        >
          Empatia
        </button>
        <button
          type="button"
          onClick={() =>
            onSendAction(activeNpc.id, { kind: "flatter" }, "Lusinga")
          }
        >
          Lusinga
        </button>
        <button
          type="button"
          onClick={() =>
            onSendAction(activeNpc.id, { kind: "threaten" }, "Minaccia")
          }
        >
          Minaccia
        </button>
      </div>

      {/* Presentazione di un indizio già raccolto */}
      <div>
        <select
          value={selectedClueId}
          onChange={(e) => setSelectedClueId(e.target.value as ClueId)}
          disabled={availableClues.length === 0}
        >
          {availableClues.length === 0 ? (
            <option value="">Nessun indizio raccolto</option>
          ) : (
            availableClues.map((clue) => (
              <option key={clue.id} value={clue.id}>
                {clue.title}
              </option>
            ))
          )}
        </select>
        <button
          type="button"
          disabled={!selectedClueId}
          onClick={() => {
            if (!selectedClueId) return;
            onSendAction(
              activeNpc.id,
              { kind: "present", clueId: selectedClueId },
              `Mostra indizio: ${selectedClueId}`
            );
          }}
        >
          Presenta prova
        </button>
      </div>
    </section>
  );
}