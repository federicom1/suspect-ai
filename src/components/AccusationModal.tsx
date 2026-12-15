import { useState } from "react";
import type { Clue, ClueId, Npc, NpcId } from "@shared/index";

interface AccusationModalProps {
  npcs: Npc[];
  availableClues: Clue[];
  outcomeMessage: string;
  onAccuse: (npcId: NpcId, evidence: ClueId[]) => void;
}

export function AccusationModal({
  npcs,
  availableClues,
  outcomeMessage,
  onAccuse,
}: AccusationModalProps) {
  const [accusedNpcId, setAccusedNpcId] = useState<NpcId>(npcs[0]?.id ?? "quirk");
  const [selectedEvidence, setSelectedEvidence] = useState<ClueId[]>([]);

  const toggleEvidence = (clueId: ClueId) => {
    setSelectedEvidence((prev) =>
      prev.includes(clueId) ? prev.filter((id) => id !== clueId) : [...prev, clueId]
    );
  };

  return (
    <section className="accusation-panel">
      <h2>Accusa finale</h2>

      <label>
        Sospettato:{" "}
        <select
          value={accusedNpcId}
          onChange={(e) => setAccusedNpcId(e.target.value as NpcId)}
        >
          {npcs.map((npc) => (
            <option key={npc.id} value={npc.id}>
              {npc.name} ({npc.role})
            </option>
          ))}
        </select>
      </label>

      <div>
        <p>Seleziona le prove a supporto:</p>
        {availableClues.length === 0 ? (
          <p>Raccogli prima almeno un indizio nei luoghi del caso.</p>
        ) : (
          availableClues.map((clue) => (
            <label key={clue.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={selectedEvidence.includes(clue.id)}
                onChange={() => toggleEvidence(clue.id)}
              />{" "}
              {clue.title} ({clue.proves})
            </label>
          ))
        )}
      </div>

      <button
        type="button"
        disabled={selectedEvidence.length === 0}
        onClick={() => onAccuse(accusedNpcId, selectedEvidence)}
      >
        Formula accusa
      </button>

      {outcomeMessage && <p><strong>{outcomeMessage}</strong></p>}
    </section>
  );
}