# Duce o Duci

A one-photo-at-a-time game: is it **duce** (a dictator) or **duci** (cute, in Sicilian: a person, an animal or a gesture, never a dessert)?

Open `index.html` in a browser. There is nothing to install or build. A round is 12 photos. Click a letter, or use the arrow keys or the E and I keys.

- `cards.js` is the deck: photo, joke and Nonna's verdict for each card.
- Photos load from Wikimedia Commons until you save local copies.

## Save the photos locally

Wikimedia asks automated tools to identify who runs them, so pass a contact. It goes to Wikimedia only and is not stored.

    WIKIMEDIA_CONTACT="you@example.com" python3 fetch-photos.py

This fills `img/` and writes authors and licences to `photos.js`, which the credits then show.
