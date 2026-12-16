import type { Case } from "@shared/index";

export const MOLO_9_CASE: Case = {
  id: "la-notte-del-molo-9",
  title: "La notte del Molo 9",
  setting:
    "Porto Cenere, città portuale industriale perennemente sotto la pioggia. Notte del 14 novembre.",
  truth: {
    culpritId: "quirk",
    motive:
      "Quirk ha sottratto fondi per anni attribuendo gli ammanchi a Dray. Brandt aveva ricevuto da un revisore le prove e il 15 novembre avrebbe convocato la polizia.",
    weapon: "Digitale (digossina) sciolta nel whisky dello studio.",
    culpritMistake:
      "Ha dichiarato di non aver mai lasciato la cucina dopo le 21:00, ma è stato visto alla porta della villa alle 22:00.",
    requiredEvidenceGroups: {
      motive: ["lettera_revisore", "oggetti_personali_brandt"],
      falsification: ["registro_contraffatto", "estratto_conto_ammanchi"],
      alibiBreaker: ["giacca_bagnata", "testimonianza_custode_gufo"],
    },
  },
  timeline: [
    {
      id: "t-1930",
      time: "19:30",
      event: "Cena a villa Brandt: Augusto, Ottavia, Quirk",
      knownBy: ["ottavia", "quirk"],
      locationId: "cucina_ingresso",
    },
    {
      id: "t-2050",
      time: "20:50",
      event: "Dray arriva a villa, litiga con Brandt sui registri",
      knownBy: ["dray", "quirk"],
      locationId: "studio",
    },
    {
      id: "t-2115",
      time: "21:15",
      event: "Ottavia esce di nascosto verso il Molo 9",
      knownBy: ["ottavia"],
      locationId: "molo_9",
    },
    {
      id: "t-2130",
      time: "21:30",
      event: "Dray lascia la villa; Vera esce dal Gufo Blu",
      knownBy: ["dray", "vera"],
      locationId: "gufo_blu",
    },
    {
      id: "t-2140",
      time: "21:40",
      event: "Quirk porta il whisky avvelenato nello studio",
      knownBy: ["quirk"],
      locationId: "studio",
    },
    {
      id: "t-2200",
      time: "22:00",
      event: "Vera bussa alla villa; Quirk la manda via con la giacca bagnata",
      knownBy: ["vera", "quirk"],
      locationId: "cucina_ingresso",
    },
    {
      id: "t-2225",
      time: "22:25",
      event: "Brandt muore",
      knownBy: ["quirk"],
      locationId: "studio",
    },
    {
      id: "t-2300",
      time: "23:00",
      event: "Ottavia rientra e trova la porta dello studio chiusa",
      knownBy: ["ottavia"],
      locationId: "studio",
    },
    {
      id: "t-2315",
      time: "23:15",
      event: "Quirk scopre il corpo e chiama la polizia",
      knownBy: ["quirk", "dray", "ottavia", "vera"],
      locationId: "studio",
    },
  ],
  locations: [
    {
      id: "studio",
      name: "Studio di villa Brandt",
      description: "Scena del crimine: bottiglia di whisky, bicchiere, scrivania.",
    },
    {
      id: "cucina_ingresso",
      name: "Cucina e ingresso della villa",
      description: "Stanza di Quirk e porta d'ingresso della villa.",
    },
    {
      id: "gufo_blu",
      name: "Il Gufo Blu",
      description: "Club notturno: camerino di Vera e registro delle serate.",
    },
    {
      id: "molo_9",
      name: "Molo 9",
      description: "Banchina industriale sotto la pioggia: portuale testimone e tracce del contrabbando.",
    },
    {
      id: "ufficio_cantieri",
      name: "Ufficio dei Cantieri Brandt",
      description: "Libri contabili e lettera riservata del revisore.",
    },
    {
      id: "commissariato_obitorio",
      name: "Commissariato e obitorio",
      description: "Referto dell'autopsia ed effetti personali della vittima.",
    },
  ],
  npcs: [
    {
      id: "quirk",
      name: "Silas Quirk",
      role: "Segretario personale di Brandt da 15 anni",
      locationId: "cucina_ingresso",
      persona:
        "Misurato, ossequioso in apparenza, preciso nei dettagli ma controllato e freddo quando messo alle strette.",
      initialTrust: 50,
      sensitivity: {
        empathize: 5,
        flatter: 8,
        threaten: -15,
        relevantClue: 10,
        irrelevantClue: -5,
      },
      initialLie:
        "Non ho mai lasciato la cucina dopo le 21:00, stavo sistemando le carte per l'indomani.",
      secrets: [
        {
          id: "secret_quirk_confession",
          text: "Ho avvelenato io il whisky con la digitale e ho falsificato i registri dei Cantieri Brandt per coprire gli ammanchi.",
          unlock: {
            minTrust: 40,
            // Testimonianza di Vera (o giacca bagnata che conferma l'uscita) + registro contraffatto
            requiresPresentedClues: ["giacca_bagnata", "registro_contraffatto"],
          },
        },
      ],
      isSuspect: true,
    },
    {
      id: "dray",
      name: "Marcello Dray",
      role: "Socio d'affari",
      locationId: "ufficio_cantieri",
      persona:
        "Pragmatico, irascibile e difensivo; teme di essere il capro espiatorio perfetto per i buchi di bilancio.",
      initialTrust: 45,
      sensitivity: {
        empathize: 8,
        flatter: 5,
        threaten: -10,
        relevantClue: 12,
        irrelevantClue: -5,
      },
      initialLie: "Quella sera ero a casa mia tutto il tempo.",
      secrets: [
        {
          id: "secret_dray_argument",
          text: "Sono andato alla villa e ho litigato con Brandt alle 20:50 sui registri, ma me ne sono andato alle 21:30. Temevo che mi avrebbe incolpato degli ammanchi.",
          unlock: {
            minTrust: 40,
            requiresPresentedClues: ["telegramma_dray"],
          },
        },
      ],
      isSuspect: true,
    },
    {
      id: "ottavia",
      name: "Ottavia Brandt",
      role: "Figlia di Augusto Brandt",
      locationId: "studio",
      persona:
        "Orgogliosa, diffidente verso la polizia ma protettiva verso la propria libertà; risponde bene solo a chi la tratta con rispetto.",
      initialTrust: 40,
      sensitivity: {
        empathize: 15,
        flatter: 10,
        threaten: -25,
        relevantClue: 10,
        irrelevantClue: -5,
      },
      initialLie: "Ero chiusa in camera mia tutta la sera a leggere.",
      secrets: [
        {
          id: "secret_ottavia_molo",
          text: "Sono uscita di nascosto alle 21:15 verso il Molo 9 per incontrare un contrabbandiere e sono rientrata solo alle 23:00, trovando la porta dello studio già chiusa.",
          unlock: {
            minTrust: 60,
            requiresPresentedClues: ["biglietto_molo"],
          },
        },
      ],
      isSuspect: true,
    },
    {
      id: "vera",
      name: "Vera Lindqvist",
      role: "Cantante del Gufo Blu",
      locationId: "gufo_blu",
      persona:
        "Malinconica, cauta, abituata a difendersi dagli uomini potenti di Porto Cenere; si apre solo con autentica empatia.",
      initialTrust: 35,
      sensitivity: {
        empathize: 20,
        flatter: 5,
        threaten: -30,
        relevantClue: 15,
        irrelevantClue: -5,
      },
      initialLie: "Non ho mai lasciato il Gufo Blu quella notte.",
      secrets: [
        {
          id: "secret_vera_villa",
          text: "Sono uscita dal Gufo Blu alle 21:30 e sono andata a villa Brandt alle 22:00 per parlare con Augusto. Alla porta mi ha aperto Quirk, con la giacca bagnata di pioggia, e mi ha mandata via subito.",
          unlock: {
            minTrust: 65,
            requiresPresentedClues: [],
          },
        },
      ],
      isSuspect: true,
    },
    {
      id: "coroner",
      name: "Dott. Lorenzo Moretti",
      role: "Medico legale (Coroner)",
      locationId: "commissariato_obitorio",
      persona:
        "Tecnico, scrupoloso e diretto; non fa ipotesi senza prove di laboratorio e parla in modo asciutto e professionale.",
      initialTrust: 60,
      sensitivity: {
        empathize: 5,
        flatter: 0,
        threaten: -15,
        relevantClue: 15,
        irrelevantClue: -5,
      },
      initialLie:
        "Posso confermare solo ciò che emerge dall'autopsia: se hai reperti trovati sulla scena, portameli qui per le analisi tossicologiche.",
      isSuspect: false,
    },
  ],
  clues: [
    {
      id: "referto_digitale",
      locationId: "commissariato_obitorio",
      title: "Referto: digitale nel sangue",
      text: "L'autopsia rileva una dose letale di digitale (digossina) nel sangue di Augusto Brandt.",
      proves: "Avvelenamento, non malore",
    },
    {
      id: "bottiglia_residuo",
      locationId: "studio",
      title: "Bottiglia con residuo",
      text: "La bottiglia di whisky sulla scrivania ha un deposito biancastro sul fondo e un odore amarognolo insolito.",
      proves: "Residuo sospetto nella bottiglia di whisky",
      analyzedText:"L'analisi tossicologica del coroner conferma che il residuo nella bottiglia di whisky è digossina.",
      analyzedProves: "Il veleno era nel whisky",
      analyzedByNpcId: "coroner",
    },
    {
      id: "bicchiere_impronte",
      locationId: "studio",
      title: "Bicchiere con impronte parziali",
      text: "Il bicchiere da whisky ha impronte parziali compatibili con chi lo ha servito nello studio.",
      proves: "Qualcuno lo ha portato a Brandt",
    },
    {
      id: "porta_chiusa_interno",
      locationId: "studio",
      title: "Porta dello studio chiusa dall'interno",
      text: "La serratura dello studio risultava chiusa dall'interno alle 23:00.",
      proves: "Brandt non era solo fino all'ultimo",
    },
    {
      id: "telegramma_dray",
      locationId: "ufficio_cantieri",
      title: "Telegramma di Dray",
      text: "Telegramma inviato da Marcello Dray nel pomeriggio del 14 novembre per esigere un confronto serale sui registri.",
      proves: "Litigio alle 20:50",
    },
    {
      id: "lettera_revisore",
      locationId: "ufficio_cantieri",
      title: "Lettera del revisore",
      text: "Relazione riservata del revisore dei conti che dimostra le sottrazioni di fondi orchestrate da Quirk.",
      proves: "Movente di Quirk",
    },
    {
      id: "registro_contraffatto",
      locationId: "ufficio_cantieri",
      title: "Registro contabile contraffatto",
      text: "Libro mastro dei Cantieri Brandt con cifre alterate nella calligrafia precisa di Silas Quirk.",
      proves: "Falsificazione in calligrafia di Quirk",
    },
    {
      id: "estratto_conto_ammanchi",
      locationId: "ufficio_cantieri",
      title: "Estratto conto con ammanchi",
      text: "Estratti bancari che documentano prelievi sistematici non autorizzati negli ultimi anni.",
      proves: "Fondi sottratti per anni",
    },
    {
      id: "giacca_bagnata",
      locationId: "cucina_ingresso",
      title: "Giacca bagnata nell'ingresso",
      text: "La giacca di Silas Quirk appesa all'ingresso è ancora zuppa d'acqua piovana.",
      proves: "Quirk è uscito sotto la pioggia",
    },
    {
      id: "flaconcino_vuoto",
      locationId: "cucina_ingresso",
      title: "Flaconcino vuoto in dispensa",
      text: "Un piccolo flacone farmaceutico vuoto, etichettato per uso cardiaco (digossina), nascosto in dispensa.",
      proves: "Fonte del veleno",
    },
    {
      id: "testimonianza_custode_gufo",
      locationId: "gufo_blu",
      title: "Testimonianza del custode del Gufo Blu",
      text: "Il custode conferma che Vera Lindqvist ha lasciato il locale alle 21:30 sotto la pioggia.",
      proves: "Vera è uscita alle 21:30",
    },
    {
      id: "biglietto_molo",
      locationId: "molo_9",
      title: "Biglietto del molo",
      text: "Un biglietto d'accesso al Molo 9 datato 14 novembre, ritrovato vicino alla banchina.",
      proves: "Ottavia era altrove",
    },
    {
      id: "testimonianza_portuale",
      locationId: "molo_9",
      title: "Testimonianza del portuale",
      text: "Un scaricatore di turno giura di aver visto Ottavia Brandt al Molo 9 tra le 21:15 e le 22:45.",
      proves: "Ottavia al molo 21:15-22:45",
    },
    {
      id: "lettera_addio_non_spedita",
      locationId: "gufo_blu",
      title: "Lettera d'addio non spedita",
      text: "Una lettera di Augusto Brandt nel camerino di Vera: voleva chiudere la relazione, senza alcuna minaccia.",
      proves: "Brandt voleva lasciare Vera, non ucciderla",
    },
    {
      id: "oggetti_personali_brandt",
      locationId: "commissariato_obitorio",
      title: "Oggetti personali di Brandt",
      text: "Nell'agenda di Brandt è annotato l'appuntamento con la polizia fissato per la mattina del 15 novembre.",
      proves: "Convocazione della polizia per il 15 novembre",
    },
  ],
};