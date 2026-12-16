import { useState } from "react";
import type { Claim, Clue, ClueId, ClueLink } from "@shared/index";

interface NotebookAndBoardProps {
  allClues: Clue[];
  foundClues: ClueId[];
  analyzedClues: ClueId[];
  claims: Claim[];
  links: ClueLink[];
  notes: string[];
  onAddNote: (note: string) => void;
  onLinkClaims: (fromClaimId: string, toClaimId: string) => void;
}

export function NotebookAndBoard({
  allClues,
  foundClues,
  analyzedClues,
  claims,
  links,
  notes,
  onAddNote,
  onLinkClaims,
}: NotebookAndBoardProps) {
  const [noteInput, setNoteInput] = useState("");
  const [firstClaimId, setFirstClaimId] = useState("");
  const [secondClaimId, setSecondClaimId] = useState("");

  const foundClueObjects = allClues.filter((c) => foundClues.includes(c.id));

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(noteInput);
    setNoteInput("");
  };

  return (
    <aside className="notebook-and-board">
      <h2>Taccuino e Lavagna</h2>

      {/* Indizi raccolti */}
      <h3>Indizi raccolti ({foundClueObjects.length})</h3>
      <ul>
        {foundClueObjects.map((c) => {
          const isAnalyzed =
            analyzedClues.includes(c.id) && Boolean(c.analyzedText);
          const displayedText = isAnalyzed ? c.analyzedText : c.text;
          const displayedProves =
            isAnalyzed && c.analyzedProves ? c.analyzedProves : c.proves;

          return (
            <li key={c.id}>
              <strong>{c.title}</strong>
              {isAnalyzed ? " [Analizzato]" : ""}: {displayedText} —{" "}
              <em>Prova: {displayedProves}</em>
            </li>
          );
        })}
      </ul>

      {/* Dichiarazioni registrate */}
      <h3>Dichiarazioni ({claims.length})</h3>
      <ul>
        {claims.map((claim) => (
          <li key={claim.id}>
            [{claim.id}] <strong>{claim.npcId}</strong> su <em>{claim.subject}</em>:{" "}
            {claim.predicate} {claim.time ? `(${claim.time})` : ""} [
            {claim.truthStatus}]
          </li>
        ))}
      </ul>

      {/* Lavagna: collega due dichiarazioni per far emergere eventuali contraddizioni */}
      <h3>Lavagna dei collegamenti</h3>
      <div>
        <select
          value={firstClaimId}
          onChange={(e) => setFirstClaimId(e.target.value)}
        >
          <option value="">Prima dichiarazione...</option>
          {claims.map((c) => (
            <option key={c.id} value={c.id}>
              {c.npcId}: {c.predicate}
            </option>
          ))}
        </select>

        <select
          value={secondClaimId}
          onChange={(e) => setSecondClaimId(e.target.value)}
        >
          <option value="">Seconda dichiarazione...</option>
          {claims.map((c) => (
            <option key={c.id} value={c.id}>
              {c.npcId}: {c.predicate}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!firstClaimId || !secondClaimId || firstClaimId === secondClaimId}
          onClick={() => onLinkClaims(firstClaimId, secondClaimId)}
        >
          Collega
        </button>
      </div>

      <ul>
        {links.map((link) => (
          <li key={link.id}>
            {link.fromClaimId} ↔ {link.toClaimId} —{" "}
            <strong>
              {link.isContradiction
                ? "CONTRADDIZIONE RILEVATA!"
                : "Nessuna contraddizione diretta"}
            </strong>
          </li>
        ))}
      </ul>

      {/* Appunti liberi */}
      <h3>Appunti</h3>
      <form onSubmit={handleNoteSubmit}>
        <input
          type="text"
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="Scrivi un appunto..."
        />
        <button type="submit">Salva nota</button>
      </form>
      <ul>
        {notes.map((n, index) => (
          <li key={`${index}-${n.slice(0, 12)}`}>{n}</li>
        ))}
      </ul>
    </aside>
  );
}