# Portfolio / CV Template

Minimalistički, "code editor" stilizovan portfolio template — sidebar u stilu file-tree-a, sekcije kao otvoreni editor tab-ovi, terminal sekcija za kontakt, plus opciono live učitavanje tvojih GitHub projekata i commit aktivnosti.

## Šta menjaš

Skoro sve što treba da izmeniš nalazi se na dva mesta:

1. **`index.html`** — tekstualni placeholderi obeleženi komentarima `<!-- IZMENI: ... -->`:
   - naslov taba i meta opis (u `<head>`)
   - ime, uloga, lokacija u hero sekciji
   - tekst u `about` sekciji
   - social linkovi (GitHub, LinkedIn, email) u sidebaru i contact sekciji

2. **`script.js`** — na samom vrhu fajla je blok sa konfiguracijom:
   - `GITHUB_USERNAME` — tvoje GitHub korisničko ime (aktivira live projekte, statistiku i contribution graf)
   - `USE_LIVE_GITHUB_DATA` — `true`/`false`, da li da se projekti/aktivnost učitavaju uživo sa GitHub API-ja
   - `HERO_STATUS_MESSAGES` — tekstovi koji se "kucaju" u hero sekciji
   - `SKILLS` — tvoj tech stack, grupisan po kategorijama
   - `PROJECTS` — ručna lista projekata (koristi se ako je `USE_LIVE_GITHUB_DATA = false`, ili kao fallback)
   - `LANGUAGE_COLORS` — boje tačkica za pojedine programske jezike

Ako podesiš `GITHUB_USERNAME`, stranica automatski povlači:
- tvoje top repozitorijume (po broju zvezdica) kao kartice projekata
- broj repo-a / pratilaca / ukupno zvezdica
- GitHub contribution graf (preko `ghchart.rshah.org`)
- poslednjih par public commit-ova

Sve se radi preko javnog GitHub REST API-ja, bez potrebe za API ključem — pošto se poziva direktno iz browser-a, dovoljno je da je repozitorijum/profil public.

## Struktura fajlova

```
portfolio-template/
├── index.html   → struktura i sadržaj stranice
├── style.css    → dizajn (boje, tipografija, layout, responsive)
├── script.js    → konfiguracija + logika (typing efekat, GitHub fetch, navigacija)
└── README.md
```

## Kako da hostuješ na GitHub Pages

1. Kreiraj novi repozitorijum na GitHub-u. Ako želiš da stranica bude na `https://tvoje-ime.github.io`, repozitorijum mora da se zove tačno `tvoje-korisnicko-ime.github.io`. Za bilo koje drugo ime repozitorijuma, stranica će biti na `https://tvoje-ime.github.io/naziv-repozitorijuma`.
2. Ubaci `index.html`, `style.css` i `script.js` u root repozitorijuma i push-uj.
3. Idi u **Settings → Pages** u repozitorijumu.
4. Pod "Build and deployment" izaberi **Deploy from a branch**, granu `main` i folder `/ (root)`.
5. Sačuvaj — nakon minut-dva stranica je live na prikazanom URL-u.

## Dodatne napomene

- CV za dugme "Preuzmi CV" treba da postoji kao `cv.pdf` u root-u repozitorijuma (ili izmeni `href` na tvoju putanju).
- Fontovi (`JetBrains Mono`, `Inter`) se učitavaju sa Google Fonts preko `<link>` tagova u `<head>` — ne treba ništa dodatno instalirati.
- Sve boje i razmaci su CSS custom properties na vrhu `style.css` (`:root`), tako da možeš promeniti celu paletu menjajući par vrednosti na jednom mestu.
- Stranica je responsive — sidebar se na mobilnim uređajima pretvara u meni koji se otvara preko hamburger dugmeta u gornjoj traci.
