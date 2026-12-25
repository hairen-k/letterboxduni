# Duce o Duci

Un gioco con una foto alla volta: è **duce** (un dittatore) o **duci** (carino, in siciliano: una persona, un animale o un gesto, mai un dolce)?

Apri `index.html` nel browser. Non c’è niente da installare. Ogni partita ha 12 foto. Clicca una lettera, oppure usa le frecce o i tasti E e I.

- `cards.js` è il mazzo: foto, battuta e risposta per ogni carta.
- Le foto degli animali di StockSnap (CC0) e quelle di kremlin.ru (CC BY 4.0) sono in `img/`. Le altre si caricano da Wikimedia Commons finché non salvi le copie locali.

## Salvare le foto in locale

Wikimedia chiede agli strumenti automatici di dire chi li usa, quindi indica un contatto. Va solo a Wikimedia e non viene salvato.

    WIKIMEDIA_CONTACT="tu@example.com" python3 fetch-photos.py

Riempie `img/` e scrive autori e licenze in `photos.js`, che poi compaiono nei crediti.
