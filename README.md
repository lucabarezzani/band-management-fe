# Band Management - Frontend
Applicazione web per la gestione di una banda musicale.
Censisce e gestisce eventi (concerti, prove, servizi), repertorio con  parti per strumento, scalette dei concerti, assegnazione delle parti ai musicisti e visualizzazione delle stesse, raccolta delle presenze ai servizi con quorum di partecipazione. Tramite quest'applicazione, il maestro ha il controllo su ogni aspetto della vita della banda: dalla gestione delle parti per i musicisti fino alle pratiche amministrative e la conferma dei servizi.
Questo repository contiene il frontend. Il backend (Spring Boot) è in quest'altro: https://github.com/lucabarezzani/band-management

## Tecnologie

- **React** con **Vite**
- **Redux Toolkit** (slice + thunk) per lo stato globale: autenticazione e strumenti
- **React Router** per la navigazione e le rotte protette per ruolo
- **React Bootstrap** e **react-bootstrap-icons** per l'interfaccia
- **Leaflet / react-leaflet** con OpenStreetMap per scegliere il luogo degli eventi sulla mappa

## Requisiti

- Node.js
- Il backend avviato e raggiungibile

## Installazione e avvio

```bash
git clone https://github.com/lucabarezzani/band-management-fe
cd [cartella]
npm install
```

Crea un file `.env` nella root:

```env
VITE_API_URL=http://localhost:8080
```

Poi:

```bash
npm run dev
```

## Ruoli e funzionalità
Sono previsti 3 ruoli applicativi:
- **Musicista** (MUSICIAN): ha la possibilità di:
    - registrarsi da solo nella piattaforma, inserendo lo strumento che suona
    - nella sua home, visualizza i prossimi eventi, catalogati per tipologia. Nei servizi che prevedono un quorum di partecipazione, il musicista può confermare la propria presenza o assenza, eventualmente indicando il motivo (obbligatorio in caso di assenza). Il musicista può anche eventualmente vedere il meteo con consigli su cosa portare per proteggere lo strumento, per gli eventi all'aperto
    - inoltre, per i concerti, il musicista può visionare e scaricare le parti assegnategli dal maestro
    - è prevista anche la gestione della propria immagine del profilo e la modifica delle proprie informazioni personali
- **Maestro** (DIRECTOR): ha la possibilità di:
    - Fare tutto quello che può fare il musicista
    - Gestire il repertorio (pezzi e parti)
    - Creare e modificare eventi, di qualsiasi tipologia.
        - Per i servizi, imposta un quorum di partecipazione e ha la facoltà di confermare o annullare un evento in caso il quorum non venga raggiunto, o in caso di condizioni metereologiche avverse
        - Per i concerti, imposta la scaletta, lo stato della pratica SIAE, e assegna le diverse parti ai musicisti, sulla base di un meccanismo automatico (calcolato nel BE) o sulla base di assegnazioni personalizzate
    - La sua home è diversa da quella del musicista. Infatti, in essa sono contenuti i servizi a rischio perché non si è ancora raggiunto il quorum, oltre che la lista dei prossimi eventi come per i musicisti
- **Amministratore** (ADMIN): ha la possibilità di:
    - Fare tutto quello che può fare il maestro
    - Gestire gli utenti (creare, disabilitare, cancellare, assegnare strumenti, modificare ruoli, resettare la password e modificare il profilo)
    - Gestire gli strumenti (creare, cancellare)
    - La sua home page contiene una panoramica di quanti utenti sono censiti, quanti eventi ci sono in programma oltre che quanti sono i servizi a rischio

I ruoli sono gerarchici: ADMIN > DIRECTOR > MUSICIAN.

## Struttura del progetto

```
src/
├── api/            # chiamate al backend (client.js: fetch con JWT ed errori)
├── components/
│   ├── common/     # componenti riutilizzabili: ConfirmModal, AlertToast, PagePagination, SortableTh, LoadingSpinner
│   ├── admin/      # ManagementLayout, UserForm, InstrumentForm: componenti dell'interfaccia dell'amministratore
│   ├── events/     # sezioni del dettaglio evento
│   ├── home/       # home per ruolo
│   |── pieces/     # PartForm, PartsManager, PieceForm: componenti per la gestione di parti, assegnazioni e pezzi
|   |── ...         # componenti per il profilo degli utenti + pagina di errore ErrorPage generica
|── layout/         # layout dell'applicazione (AppNavbar, AppFooter, Layout)
├── pages/          # una cartella per area (auth, events, pieces, admin, errors)
|── routes/         # configurazione delle rotte protette e differenziate per ruolo
├── store/          # slice Redux
|── utils/          # etichette degli enum, conversione date, ruoli
└── App.jsx         # configurazione delle rotte
```

## Scelte tecniche

- **Client API unico** ('api/client.js): aggiunge il token JWT, normalizza gli errori del BE in 'ApiError' e fa il logout su 401
- **Annullamento delle richieste**: ogni useEffect usa un AbortController per fare in modo che, ad un'eventuale cambio pagina, non ci siano risposte "orfane"
- **Form Controllati**: la validazione avviene anche lato client. Gli errori provenienti dal BE vengono mostrati sotto ogni campo
- Le tabelle supportano filtri, ordinamento e paginazione
- Le sezioni degli eventi cambiano in funzione del tipo di evento e del ruolo dell'utente
- **Date**: il BE lavora in UTC. La conversione da e verso l'ora locale è in 'utils/eventOptions.js'