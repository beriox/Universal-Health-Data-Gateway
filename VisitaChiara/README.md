# Visita Chiara — demo statica

Nome di lavoro per la demo della scheda sanitaria. È una web app statica, senza framework, server applicativo, credenziali OAuth o collegamento obbligatorio a Google Cloud. L'interfaccia si adatta a smartphone, tablet e desktop.

## Pubblicazione rapida

I file di questa cartella possono essere serviti direttamente con GitHub Pages; non vengono pubblicati automaticamente solo perché sono nel repository. Non occorre configurare un backend.

Per pubblicarla nel repository UHDG:

1. Aggiungi e invia a GitHub solo i file di `VisitaChiara/`.
2. Nel repository GitHub apri **Settings → Pages** e scegli **Deploy from a branch**, poi il branch pubblicato (di solito `main`) e la cartella `/ (root)`.
3. Attendi il deploy indicato da GitHub Pages. L'app sarà raggiungibile all'indirizzo del sito GitHub Pages seguito da `/VisitaChiara/`, per esempio `https://<utente>.github.io/<repository>/VisitaChiara/`.

La root `/ (root)` è necessaria perché GitHub Pages non offre normalmente `VisitaChiara/` come cartella sorgente dal selettore branch-folder. In alternativa si può configurare una GitHub Actions workflow che pubblichi quella directory come root del sito. HTTPS fornito da GitHub Pages abilita service worker e PWA installabile.

Per una prova rapida, apri `index.html` in un browser. Le funzioni di scelta file funzionano normalmente; l'installazione e la cache offline PWA richiedono un'origine HTTPS (ad esempio GitHub Pages). Dopo la pubblicazione, su Android/desktop usa il menu del browser per installare o aggiungere Visita Chiara alla schermata iniziale. Su iPhone/iPad usa Safari → Condividi → Aggiungi alla schermata Home; disponibilità e comportamento possono variare con versione del sistema e browser.

## Cosa fa la demo

- Mostra una scheda Fast Track con dati fittizi, contatti e azione `tel:` quando il contatto ha un numero.
- Permette di scegliere più file, una cartella o una foto: PDF, immagini/scansioni, documenti e file JSON.
- I PDF e le immagini possono essere visualizzati in anteprima. I file JSON nel formato descritto sotto riempiono la scheda nella sessione corrente.
- Genera un CSV della scheda visualizzata.
- Apre l'export Excel del foglio dimostrativo condiviso: [Google Sheet SME](https://docs.google.com/spreadsheets/d/1_pQjLsQpNsI-mig92mTAZvsg8Rgu8Iz4jXHstZF97Zg/edit?usp=sharing). Potrebbe essere necessario accedere a Google e avere accesso al foglio.
- Il link “Apri IDE completo” porta alla [demo IDE Manus](https://carelink-5vtw753v.manus.space/), esterna e distinta da questa scheda.
- Su HTTPS, il service worker rende installabile la shell statica e conserva solo i file dell'app per l'uso offline.

## Origine dei documenti

L'app non si collega direttamente a Drive o ad altri cloud. La persona sceglie i documenti tramite il selettore file del browser: memoria del telefono/PC, cartelle sincronizzate, chiavette e, quando il sistema operativo e il browser le espongono, provider cloud come Drive. Su alcuni smartphone il provider cloud può richiedere prima di rendere il documento disponibile nell'app File/Download.

Il sito non carica i documenti selezionati su un server, non li invia e non li archivia: il browser li legge localmente dopo una scelta esplicita. Le selezioni, i contenuti JSON importati e i contatti aggiunti restano nella memoria della pagina aperta e si perdono ricaricando/chiudendo la pagina; non vengono scritti in `localStorage` o inviati al sito. Il service worker memorizza solo i file statici dell'app. L'export del foglio è una navigazione diretta a Google, che applica le proprie regole di accesso.

## Profilo JSON opzionale

Per compilare rapidamente la scheda, scegli un file JSON con una struttura simile a questa:

```json
{
  "name": "Nome Cognome",
  "birthDate": "1980-01-31",
  "bloodType": "A positivo",
  "allergies": ["Esempio allergia"],
  "therapies": ["Terapia dichiarata"],
  "interventions": ["Intervento · anno"],
  "contacts": [
    { "name": "Persona fidata", "relationship": "Figlia", "phone": "+39..." }
  ]
}
```

Sono riconosciute alcune varianti comuni dei nomi dei campi, come `patient`, `fullName`, `dateOfBirth`, `medications`, `surgeries` ed `emergencyContacts`. Il formato non è uno standard FSE né un modello clinico validato.

## Limiti importanti prima di pubblicare

- I dati mostrati di default sono inventati. Controlla prima della pubblicazione che non siano stati aggiunti alla directory altri dati, screenshot o documenti reali; GitHub Pages rende il contenuto pubblicamente accessibile.
- Non usare dati sanitari reali con questa demo pubblica. Il selettore file mantiene i file sul dispositivo nell'uso normale del browser, ma questa app non implementa cifratura, autenticazione, gestione del consenso, audit, backup o protezione del dispositivo.
- L'installazione PWA non trasforma il prototipo in un'app nativa sicura né concede accesso permanente a cartelle: ogni selezione è volontaria e il browser impone le proprie limitazioni.
- `FseCappy` nel repository è ancora illustrativo e non scarica documenti dal FSE. In questa demo il FSE è solo una possibile origine indiretta: si possono scegliere copie PDF che l'utente ha già scaricato e salvato su un dispositivo o provider accessibile.
- “Visita Chiara” è un nome di lavoro; non è stata svolta una verifica di marchi, domini o disponibilità del nome.
- Non è uno strumento diagnostico o di emergenza. Il link all'IDE Manus è un servizio esterno e segue le sue condizioni e impostazioni privacy.
