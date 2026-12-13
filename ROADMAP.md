# UHDG / VisitaChiara — Roadmap della demo

> Obiettivo: dimostrare con dati sintetici un percorso pratico e locale:
> cartella di documenti → classificazione trasparente → selezione in base al
> contesto della visita → foglio A4 chiaro per medico o pronto soccorso.
>
> Questa roadmap riguarda le basi: documenti e burocrazie sanitarie ufficiali
> già esistenti. Non è uno strumento diagnostico e la demo non deve contenere
> dati sanitari reali.

## Principi

1. **Locale per impostazione predefinita.** I documenti non vengono caricati su
   un server per essere classificati.
2. **Prima le basi.** Farmacia, ospedale, laboratorio, studio medico e copie
   di documenti ufficiali già in possesso della persona o del delegato.
3. **Incertezza dichiarata.** Ogni tag indica provenienza e livello di
   certezza; le inferenze dubbie richiedono conferma umana.
4. **Minimo necessario.** La visita riceve un pacchetto selezionato, non
   l'intero archivio.
5. **Carta come interfaccia.** L'output principale è un foglio A4 leggibile
   rapidamente, anche senza rete, login o batteria.
6. **Nessuna diagnosi automatica.** Classificare, ordinare e riassumere non
   significa interpretare clinicamente al posto del medico.

## Scelta tecnica per la demo

La prima demo dovrebbe essere una **web app statica in JavaScript**, eseguita
interamente nel browser.

- L'utente seleziona esplicitamente una cartella locale o un insieme di file.
  Dove disponibile si può usare la File System Access API; come fallback,
  l'input di directory del browser.
- I PDF restano sul dispositivo. Il testo viene estratto nel browser, per
  esempio con PDF.js, solo per la sessione di lavoro.
- Le regole di classificazione partono da segnali semplici e verificabili:
  nome della sottocartella, nome del file, intestazione, specialità, struttura,
  data e parole chiave.
- L'OCR per scansioni e fotografie è una fase successiva: utile, ma più pesante
  e da attivare esplicitamente.
- Nessun backend è necessario per la demo. GitHub Pages o un semplice server
  statico locale possono distribuire soltanto il codice dell'applicazione.

### Sessione, cache e persistenza

La distinzione deve essere visibile nell'interfaccia:

| Livello | Contenuto | Durata |
| --- | --- | --- |
| Memoria di sessione | Testo estratto e anteprime dei documenti selezionati | Solo finché la pagina resta aperta |
| Cache locale opzionale | Hash dei file, tag confermati, date e metadati minimi | Solo dopo consenso esplicito; cancellabile dall'utente |
| Archivio dell'utente | PDF originali e foglio A4 esportato | Nella cartella o nel supporto scelto dall'utente |

Per impostazione predefinita la demo **non** dovrebbe conservare copie dei PDF,
testo clinico completo o dati identificativi in `localStorage` o IndexedDB.
Se in futuro si introduce una cache IndexedDB, deve contenere solo metadati
minimi, essere cifrata quando possibile, mostrare cosa contiene e offrire un
comando chiaro di cancellazione totale.

Il service worker, se presente, deve memorizzare soltanto i file statici
dell'app per l'uso offline, mai i documenti sanitari selezionati.

### Indicatore di fiducia

L'interfaccia dovrebbe mostrare in modo permanente un indicatore semplice,
per esempio un lucchetto accompagnato da un'etichetta testuale come
**“Locale · Sessione”**. Il lucchetto da solo non basta: “locale”,
“cifrato”, “in sessione” e “condiviso” sono stati diversi e non devono essere
confusi.

Cliccando l'indicatore si apre un pannello di dettaglio che dichiara in
linguaggio semplice:

- dove si trovano i documenti originali;
- se è attiva soltanto la memoria di sessione o anche una cache locale;
- quali metadati sono conservati e dove;
- se qualcosa è stato esportato o condiviso;
- quali dati sono cifrati, con quale meccanismo e chi controlla le chiavi;
- come chiudere la sessione e cancellare i metadati locali.

L'indicatore deve cambiare quando cambia lo stato reale. Non deve mostrare un
lucchetto “sicuro” generico se, per esempio, l'utente ha appena esportato un
PDF non cifrato o attivato una sincronizzazione esterna.

## Classificazione a livelli

### Livello 1 — Documento

- tipo: visita, esame, prescrizione, referto, lettera di dimissione, altro;
- specialità o area clinica;
- struttura e professionista, se leggibili;
- data del documento e data dell'evento, se diverse;
- fonte e percorso originale;
- provenienza di ogni informazione.

### Livello 2 — Contenuto

- problema o sintomo dichiarato;
- zona del corpo o tag sistemico/generale;
- intensità e durata solo se esplicitamente presenti o confermate;
- terapie, allergie e fattori rilevanti;
- valori di laboratorio pertinenti e loro variazione nel tempo;
- temi fondamentali emersi dalla visita.

### Livello 3 — Certezza

Ogni tag dovrebbe avere uno stato semplice:

- **certo**: dichiarato nel documento o nella struttura delle cartelle;
- **probabile**: dedotto da più segnali coerenti;
- **da confermare**: inferenza debole o ambigua;
- **sistemico/non localizzato**: per esempio “malessere generale”, senza
  forzare un punto preciso del corpo.

Il “GPS corporeo” è quindi una mappa di navigazione documentale, non una
diagnosi: una visita oculistica si collega all'occhio, un dolore addominale
all'addome, un malessere generale all'intero organismo.

## Risolutore delle dipendenze della visita

Dato un contesto, il sistema seleziona gli input pertinenti in modo simile a
un gestore di pacchetti software.

Esempio: **medico di base + mal di pancia**.

Input candidati:

- sintomi attuali ed evoluzione;
- terapie e allergie;
- patologie e interventi rilevanti;
- esami recenti e valori collegati al problema;
- visite recenti pertinenti;
- cambiamenti dall'ultima visita;
- documenti mancanti, scaduti o troppo vecchi.

Profili iniziali proposti:

1. medico di base;
2. pronto soccorso;
3. visita specialistica generica;
4. controllo di una patologia già seguita.

Ogni elemento selezionato deve poter rispondere a tre domande:

- perché è stato incluso?
- da quale documento proviene?
- quanto è recente e affidabile?

## Fasi

### Fase 0 — Dataset sintetico

- Creare un paziente fittizio coerente e non banale: persona anziana con
  patologie multiple, terapie concomitanti e almeno un'allergia importante.
- Includere uno scenario di delega: un familiare o altra persona autorizzata
  prepara la visita senza diventare proprietario dei dati del paziente.
- Preparare PDF sintetici in sottocartelle specialistiche.
- Includere casi ambigui: sintomo generale, documento senza data chiara,
  esame ripetuto, visita vecchia ma ancora rilevante, valori che cambiano nel
  tempo e documenti provenienti da strutture diverse.
- Definire il risultato atteso per almeno due contesti: medico di base e
  pronto soccorso.

**Criterio di completamento:** chiunque può provare la demo senza usare dati
reali e ottenere lo stesso risultato documentato.

### Fase 1 — Lettura locale e inventario

- Selezione esplicita di cartella o file.
- Elenco dei documenti con percorso, dimensione, data e hash.
- Estrazione del testo dai PDF digitali nel browser.
- Segnalazione dei file illeggibili o che richiedono OCR.
- Nessun invio di rete dei contenuti.

**Criterio di completamento:** la demo inventaria il dataset sintetico e
distingue PDF testuali, scansioni e file non supportati.

### Fase 2 — Enrichment e conferma

- Classificazione per specialità, tipo, data e temi.
- Tag corporei o sistemici con livello di certezza.
- Schermata di revisione per correggere o confermare i tag.
- Esportazione/importazione opzionale dei soli metadati in JSON.

**Criterio di completamento:** ogni tag mostra provenienza e certezza; nessuna
inferenza dubbia viene presentata come fatto.

### Fase 3 — Pacchetto visita e A4

- Selezione del contesto: medico di base, pronto soccorso o specialista.
- Risoluzione delle dipendenze documentali.
- Sintesi dei cambiamenti recenti.
- Generazione di un foglio A4 stampabile, ispirato al modello Excel già usato
  nella pratica familiare.
- Collegamenti o riferimenti ai documenti sorgente, senza allegare tutto
  automaticamente.

**Criterio di completamento:** dal dataset sintetico si ottiene un A4 chiaro,
con elementi inclusi motivati e fonti rintracciabili.

### Fase 4 — OCR e fonti più difficili

- OCR locale opzionale per scansioni e fotografie.
- Gestione di formati ospedalieri eterogenei, partendo dall'esperienza
  lombarda.
- Riconoscimento di duplicati e versioni successive dello stesso documento.
- Miglioramento delle regole con casi sintetici o anonimizzati e autorizzati.

**Criterio di completamento:** i documenti scansionati vengono classificati
con la stessa trasparenza su certezza e provenienza.

### Fase 5 — Compagno locale e integrazioni

Solo dopo che la demo browser funziona:

- eventuale applicazione o servizio locale per elaborazioni pesanti, OCR in
  batch e cartelle monitorate;
- importazione assistita di copie già scaricate da FSE o altri portali;
- connettori ufficiali soltanto dove esistono autorizzazioni e interfacce
  adeguate;
- sincronizzazione cloud opzionale, cifrata e con storage scelto dall'utente;
- deleghe nominative, limitate, revocabili e tracciabili, modellate sui
  meccanismi ufficiali disponibili e senza condividere credenziali personali;
- valutazione di eventuali funzioni FSE per dati personalizzati o caricati dal
  cittadino, verificandone prima disponibilità, regole e limiti reali.

**Criterio di completamento:** le integrazioni non indeboliscono il principio
locale e non trasformano la demo in un archivio sanitario centralizzato.

## Sicurezza e privacy della demo

- Solo dati sintetici nel repository e nelle presentazioni pubbliche.
- Nessuna credenziale richiesta dalla demo statica.
- Nessuna telemetria sui contenuti.
- Pulsante visibile per chiudere la sessione e cancellare eventuali metadati
  locali.
- Avvisi chiari prima di esportare, stampare o condividere il foglio A4.
- Separazione tra codice open source, dati dell'utente e chiavi di cifratura.
- Revisione specifica prima di qualunque uso con dati reali.

## Fuori ambito per ora

- diagnosi o raccomandazioni terapeutiche automatiche;
- sostituzione del FSE o dei sistemi ospedalieri;
- archivio sanitario centralizzato;
- integrazione di sistemi di scansione o valutazione non standard;
- promesse di conformità legale o clinica non ancora verificate.

## Prima versione dimostrabile

La prima versione è pronta da mostrare quando una persona può:

1. aprire la demo;
2. selezionare la cartella sintetica;
3. vedere i documenti classificati e correggere un tag incerto;
4. scegliere “medico di base — mal di pancia” o “pronto soccorso”;
5. ottenere un A4 chiaro con fonti e motivazioni;
6. chiudere la pagina sapendo che i documenti non sono stati caricati online.
