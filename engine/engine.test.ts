// Importiamo le funzioni di test di Vitest:
// - describe: raggruppa una suite di test correlati
// - it: definisce un singolo caso di test
// - expect: verifica che il risultato ottenuto corrisponda a quello atteso
import { describe, it, expect } from "vitest";
import { MOLO_9_CASE } from "cases/molo-9";
import {
  applyPlayerTurn,
  buildNpcSystemPrompt,
  collectClue,
  createInitialGameState,
  evaluateAccusation,
  linkClaimsOnBoard,
  moveToLocation,
} from "@engine/engine";

describe("Motore deterministico - Caso: La notte del Molo 9", () => {
  it("TEST 1 - non include mai i segreti bloccati o la verità nel prompt di un NPC", () => {
    const state = createInitialGameState(MOLO_9_CASE);

    // Costruiamo il prompt iniziale per Silas Quirk (nessun segreto ancora sbloccato)
    const prompt = buildNpcSystemPrompt(MOLO_9_CASE, state, "quirk");

    // Deve contenere la persona e la bugia iniziale
    expect(prompt).toContain("Silas Quirk");
    expect(prompt).toContain("Non ho mai lasciato la cucina dopo le 21:00");

    // NON deve contenere il segreto sbloccabile né la parola "digitale" della confessione
    expect(prompt).not.toContain("Ho avvelenato io il whisky");
    expect(prompt).not.toContain("digitale");
  });

  it("TEST 2 - varia la fiducia in base all'approccio e sblocca i segreti solo al raggiungimento dei requisiti", () => {
    let state = createInitialGameState(MOLO_9_CASE);

    // 1. Vera Lindqvist parte con fiducia 35 e richiede fiducia >= 65 (nessun indizio richiesto)
    // Con empatia (+20) passa a 55: ancora sotto soglia, quindi nessun segreto sbloccato
    const turn1 = applyPlayerTurn(MOLO_9_CASE, state, "vera", {
      kind: "empathize",
    });
    state = turn1.state;
    expect(state.trust.vera).toBe(55);
    expect(turn1.newlyUnlockedSecretIds).toEqual([]);

    // 2. Un secondo turno empatico (+20) la porta a 75 (>= 65): si sblocca il segreto
    const turn2 = applyPlayerTurn(MOLO_9_CASE, state, "vera", {
      kind: "empathize",
    });
    state = turn2.state;
    expect(state.trust.vera).toBe(75);
    expect(turn2.newlyUnlockedSecretIds).toContain("secret_vera_villa");

    // Ora il prompt di Vera può includere il segreto appena sbloccato
    const veraPrompt = buildNpcSystemPrompt(MOLO_9_CASE, state, "vera");
    expect(veraPrompt).toContain("Alla porta mi ha aperto Quirk, con la giacca bagnata");
  });

  it("TEST 3 - evidenzia la contraddizione sulla lavagna solo quando due dichiarazioni vengono collegate", () => {
    let state = createInitialGameState(MOLO_9_CASE);

    // Turno con Quirk: afferma di essere rimasto in cucina alle 22:00 (falso rispetto alla timeline)
    const resQuirk = applyPlayerTurn(
      MOLO_9_CASE,
      state,
      "quirk",
      { kind: "ask", topic: "Dove eri alle 22:00?" },
      [
        {
          subject: "Quirk",
          predicate: "Non ho lasciato la cucina",
          time: "22:00",
          place: "cucina_ingresso",
        },
      ],
      1
    );
    state = resQuirk.state;

    // Turno con Vera: afferma di aver visto Quirk alla porta alle 22:00 (vero)
    const resVera = applyPlayerTurn(
      MOLO_9_CASE,
      state,
      "vera",
      { kind: "ask", topic: "Chi ha aperto la porta della villa?" },
      [
        {
          subject: "Quirk",
          predicate: "Mi ha aperto alla porta della villa con la giacca bagnata",
          time: "22:00",
          place: "cucina_ingresso",
        },
      ],
      2
    );
    state = resVera.state;

    // Prima del collegamento manuale, la lavagna non ha link
    expect(state.claims).toHaveLength(2);
    expect(state.links).toHaveLength(0);

    // Il giocatore collega i due claim sulla lavagna
    state = linkClaimsOnBoard(state, state.claims[0].id, state.claims[1].id);
    console.log("***TEST*** Claims:", state.claims);
    console.log("***TEST*** Links:", state.links);
    console.log("***TEST*** Links [0]:", state.links[0]);
    expect(state.links).toHaveLength(1);
    expect(state.links[0].isContradiction).toBe(true);
  });

  it("TEST 4 - percorre l'intera indagine fino all'accusa corretta contro Silas Quirk", () => {
    let state = createInitialGameState(MOLO_9_CASE);

    // 1. Raccolta indizi chiave nei vari luoghi di Porto Cenere
    state = moveToLocation(state, "cucina_ingresso");
    state = collectClue(state, "giacca_bagnata");
    state = collectClue(state, "flaconcino_vuoto");

    state = moveToLocation(state, "ufficio_cantieri");
    state = collectClue(state, "lettera_revisore");
    state = collectClue(state, "registro_contraffatto");

    expect(state.foundClues).toHaveLength(4);

    // 2. Presentazione delle prove a Quirk per sbloccare la sua confessione
    const present1 = applyPlayerTurn(MOLO_9_CASE, state, "quirk", {
      kind: "present",
      clueId: "giacca_bagnata",
    });
    state = present1.state;

    const present2 = applyPlayerTurn(MOLO_9_CASE, state, "quirk", {
      kind: "present",
      clueId: "registro_contraffatto",
    });
    state = present2.state;

    // Fiducia partita da 50 + 10 + 10 = 70 (>= 40) e entrambi gli indizi presentati -> segreto sbloccato
    expect(state.unlockedSecrets).toContain("secret_quirk_confession");

    // 3. Un'accusa contro il sospettato sbagliato (Dray) fallisce e penalizza la fiducia
    const wrongAccusation = evaluateAccusation(MOLO_9_CASE, state, "dray", [
      "telegramma_dray",
    ]);
    expect(wrongAccusation.won).toBe(false);
    expect(wrongAccusation.state.status).toBe("in_progress");
    expect(wrongAccusation.state.trust.dray).toBeLessThan(state.trust.dray);
    state = wrongAccusation.state;

    // 4. Un'accusa contro Quirk con prove incomplete (manca il movente) non basta a vincere
    const incompleteAccusation = evaluateAccusation(MOLO_9_CASE, state, "quirk", [
      "giacca_bagnata",
      "registro_contraffatto",
    ]);
    expect(incompleteAccusation.won).toBe(false);
    expect(incompleteAccusation.state.status).toBe("in_progress");

    // 5. Accusa finale contro Quirk con movente + falsificazione + rottura alibi -> VITTORIA
    const finalAccusation = evaluateAccusation(MOLO_9_CASE, state, "quirk", [
      "lettera_revisore",      // dimostra il movente
      "registro_contraffatto", // dimostra la falsificazione
      "giacca_bagnata",        // smonta l'alibi della cucina
    ]);

    expect(finalAccusation.won).toBe(true);
    expect(finalAccusation.state.status).toBe("won");
  });
});