import type { Clue, ClueId, LocationInfo } from "@shared/index";

interface LocationSceneProps {
  location: LocationInfo;
  cluesInLocation: Clue[];
  foundClues: ClueId[];
  onCollectClue: (clueId: ClueId) => void;
}

export function LocationScene({
  location,
  cluesInLocation,
  foundClues,
  onCollectClue,
}: LocationSceneProps) {
  return (
    <section className="location-scene">
      {/* Placeholder grafico SVG per la Fase 3 (pioggia noir + sagome portuali) */}
      <svg
        viewBox="0 0 400 120"
        width="100%"
        height="120"
        role="img"
        aria-label={`Scena di ${location.name}`}
        style={{ background: "#0f172a", borderRadius: "6px" }}
      >
        <line x1="0" y1="95" x2="400" y2="95" stroke="#334155" strokeWidth="2" />
        <line x1="40" y1="15" x2="25" y2="55" stroke="#64748b" strokeWidth="1" opacity="0.6" />
        <line x1="140" y1="10" x2="125" y2="50" stroke="#64748b" strokeWidth="1" opacity="0.6" />
        <line x1="250" y1="20" x2="235" y2="60" stroke="#64748b" strokeWidth="1" opacity="0.6" />
        <line x1="340" y1="12" x2="325" y2="52" stroke="#64748b" strokeWidth="1" opacity="0.6" />
        <text x="16" y="34" fill="#e2e8f0" fontSize="14" fontFamily="sans-serif">
          {location.name}
        </text>
      </svg>

      <p>{location.description}</p>

      <h3>Indizi in questo luogo</h3>
      {cluesInLocation.length === 0 ? (
        <p>Nessun indizio rilevante qui.</p>
      ) : (
        <ul>
          {cluesInLocation.map((clue) => {
            const alreadyFound = foundClues.includes(clue.id);
            return (
              <li key={clue.id}>
                <strong>{clue.title}</strong>: {clue.text}{" "}
                <button
                  type="button"
                  disabled={alreadyFound}
                  onClick={() => onCollectClue(clue.id)}
                >
                  {alreadyFound ? "Raccolto" : "Raccogli indizio"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}