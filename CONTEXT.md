# husarbeid-app – kontekst for videre utvikling

## Stack
- Vanilla HTML/CSS/JavaScript
- Firebase Hosting (https://hjemme-oppgaver.web.app/)

## Problemet vi løser
Data lagres kun i localStorage – synkroniseres ikke på tvers av enheter.

## Løsningen vi har valgt
- Firebase Authentication (Google login)
- Firestore Database (erstatter localStorage)

## TODO
- [ ] Sett opp Firebase Auth
- [ ] Koble Firestore til eksisterende JS-filer
- [ ] Test synkronisering mellom enheter