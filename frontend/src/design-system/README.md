# Frontend News Hub : design system et intégration

React 18 + TypeScript (strict) + Tailwind CSS 3 + Radix Primitives, avec Vite.
Direction visuelle : **journal papier**, desktop-first (1280–1440px+), thème sombre en option.

## Lancer

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173 (le proxy envoie /api vers http://localhost:8000)
npx tsc --noEmit     # ou : npm run typecheck
npm test             # vitest : résumés, repli, une, validation de l'API
npm run build        # typecheck + build de production dans dist/
```

Sans backend, le site affiche les données de démo (`src/mocks/stories.mock.ts`) et un petit
toast « Mode démo » en bas de l'écran. Pour forcer un mode, copier `frontend/.env.example` en `.env.local` :

| Variable | Valeurs | Rôle |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` (défaut) | Base de l'API vue par le navigateur |
| `VITE_API_URL` | `http://localhost:8000` | Cible du proxy Vite (Docker : `http://api:8000`) |
| `VITE_USE_MOCKS` | `auto` (défaut), `true`, `false` | `auto` : API puis démo ; `true` : démo seule ; `false` : API seule |
| `VITE_API_TIMEOUT_MS` | `8000` | Délai maximal d'une requête |

## Organisation

```
src/
  styles/tokens.css    couleurs, filets, rayons : clair (:root) et sombre ([data-theme="dark"])
  styles/typography.css polices, .headline, .kicker, .meta, .standfirst, règles arabes
  styles/global.css    Tailwind, focus, utilitaires (.link-rule, .fade-x)
  design-system/primitives/
                       Button, SegmentedControl, Select, Tabs, Dialog, Tooltip, Skeleton, icônes
  components/
    Masthead           en-tête collant de 64px : marque, date, contrôles
    EditionHeader      titre de l'édition du jour et chiffres clés
    CategoryBar        catégories en ligne avec compteur et filet actif
    FeedView           la une + colonne « Également » + grille de 3 colonnes à filets
    CompareView        TextRank et mT5 côte à côte, nombre de mots, langue, repli
    DigestModal        briefing du matin numéroté, copier / fermer
    story/LeadStory    la une : chapeau, points clés, sources
    story/StoryCard    carte en deux tailles : rail, standard
    story/StoryParts   surtitre, titre, résumé, provenance, liens sources
    ModeSwitch, LanguageSelect, ThemeToggle, DemoToast, EmptyState, SiteFooter
  services/storiesApi.ts   client FastAPI : timeout, erreurs typées, repli sur les mocks
  hooks/                   useStories, useStoryFilters (URL + localStorage), useTheme
  lib/stories.ts           logique pure : validation, summaries[mode][langue], repli, ordre du fil
  types/story.ts           types du contrat backend (inchangé)
  i18n/                    textes FR / AR / EN
  mocks/stories.mock.ts    données de démo
```

## Système visuel

Direction : **journal papier**, structuré par des filets plutôt que par des cartes. Le thème clair est la
référence ; le sombre est optionnel (bouton lune, `data-theme="dark"`, mémorisé dans `localStorage`).

| Token | Clair (défaut) | Usage |
|---|---|---|
| `canvas` / `surface` / `sunken` | `#F6F3EC` / `#FBF9F5` / `#EFECE4` | fond papier, modale et menus, survol |
| `fg` / `fg-muted` | `#141413` / `#5C5A55` | encre, résumés |
| `fg-subtle` | `#6F6C64` | métadonnées (AA ~4.8:1) |
| `fg-faint` | `#85827A` | points médians, compteurs décoratifs : jamais du texte courant (3.5:1) |
| `line` | `#DDD8CE` | filets de 1px entre cartes et colonnes |
| `line-strong` | `#141413` | filets d'encre qui ouvrent et ferment les sections |
| `accent` | `#B84A27` | surtitres de catégorie, numéros, Digest (contour seulement) |
| `ai` | `#1D4ED8` | marque des résumés IA |

Pas d'ombre sur le contenu, et des coins de 2px au plus sur les contrôles (`--radius-control`).
Les contrôles actifs sont en encre pleine (`ModeSwitch`) ou soulignés d'un filet d'encre
(catégories, Fil / Comparer).

**Typographie** (`src/styles/typography.css`) : Newsreader pour la marque, les titres et le chapeau
(interlettrage resserré sur les grands corps, `.headline-xl`) ; Inter pour l'interface ; `.kicker`
en capitales espacées de `0.08em` ; `.meta` en `tabular-nums`. IBM Plex Sans Arabic s'applique à
tout bloc `[lang="ar"]`, avec `line-height: 1.55`, sans italique. Les titres arabes
(`.headline[lang="ar"]`) ont une graisse et un corps réduits pour équilibrer le serif latin.
Polices chargées depuis Google Fonts (`display=swap`) ; le build n'en dépend pas.

**Mise en page du fil**
- Un filet d'encre ouvre la section de tête. **La une** occupe la colonne large : surtitre, grand
  titre, chapeau en serif, provenance, puis deux blocs sous un filet : **« Ce qu'il faut retenir »**
  et **« Sources »** (nom de la source puis titre de l'article). `leadBlocks()` définit les points clés :
  en mode IA, ce sont les phrases du résumé TextRank ; en mode Rapide, la première phrase devient
  le chapeau et les suivantes les points clés.
- Une colonne **« Également »** à droite, séparée par un filet vertical : 3 brèves entre filets.
- Une **grille de 3 colonnes à filets** (verticaux entre colonnes, horizontaux entre rangées).
- Les sources sont des liens texte séparés par des points médians (`Hespress · Le360 · +1`).
- La provenance tient en une ligne discrète : `● IA`, `● Rapide · repli`, `● IA · EN`, avec une
  infobulle en cas de repli.
- **Comparer** : briefing numéroté, colonnes « événement │ TextRank │ mT5 » séparées par des filets,
  avec nombre de mots, langue et repli. **Digest** : même logique numérotée dans une modale,
  boutons Copier et Fermer.

## RTL / LTR

- La langue de l'interface met `lang` et `dir` sur `<html>`. `DirectionProvider` (Radix) transmet
  le sens aux primitives : flèches du clavier, menus, sens du curseur du `SegmentedControl`.
- **Titres et résumés portent leur propre `lang`/`dir`**, d'après le texte affiché :
  `lang="ar" dir="rtl"` seulement pour un texte en arabe. Un titre français dans l'interface
  arabe reste en LTR, avec la police serif.
- La police arabe suit `:lang(ar)`. La mise en page n'utilise que des propriétés logiques
  (`ms-`, `ps-`, `start-`, `border-s`). Le fondu de la barre de catégories et la flèche
  « lien externe » s'inversent en RTL.
- Dates, compteurs et nombres de mots sont en `tabular-nums`.

## Choix Radix

| Besoin | Primitive |
|---|---|
| Rapide / IA | `RadioGroup` (via `SegmentedControl`) |
| Catégories | `RadioGroup` (choix unique, flèches, un seul arrêt de tabulation) |
| Langue | `Select` |
| Fil / Comparer | `Tabs` |
| Digest 2 min | `Dialog` |
| Explications (modes, replis, titres des articles sources, thème) | `Tooltip` |

Note : un `Tooltip` posé sur une option remplace son `data-state`. L'état coché se lit donc
sur `aria-checked`.

## Points d'accroche avec l'API FastAPI

Le contrat n'est pas modifié. Le frontend appelle :

- `GET /api/stories?lang=&mode=&limit=` → `StoryOut[]`
- `GET /api/digest/today?lang=&mode=&size=` → `StoryOut[]`

`StoryOut` ne contient qu'**un** résumé, déjà choisi par l'API. `loadStories()` fait les
6 requêtes (3 langues × 2 modes) en parallèle au démarrage, puis `buildStories()` reconstruit
`summaries[mode][langue]`. Changer de langue ou de mode est ensuite instantané.

- **Repli IA → Rapide côté serveur** : quand l'API renvoie pour `ai` le même texte que pour
  `fast`, le frontend considère que l'IA manque, pour pouvoir l'afficher comme un repli.
- **Validation** : chaque réponse est vérifiée par `parseStoryOutList`.
- **CORS** : en dev, tout passe par le proxy Vite. En production, servir le build sur le même
  domaine que l'API, ou ajouter l'origine dans `backend/app/main.py`.

## Liens externes

Uniquement `http(s)` (`safeExternalUrl`), avec `target="_blank" rel="noopener noreferrer external"`
et `referrerPolicy="no-referrer"`. Le site n'affiche que le résumé court, jamais l'article complet.

## Données de démo

`src/mocks/stories.mock.ts` est fictif (liens vers `example.org`). Il couvre : résumés complets
en FR/AR/EN et `fast`/`ai`, IA manquante en arabe, résumé seulement en français, IA seulement en
anglais, événement surtout en arabe, événement sans aucun résumé. Les mocks renvoient le format
`StoryOut` et suivent les mêmes règles que `story_service.py`.

## Une du jour (masthead et mise en page)

- **Masthead** (`components/masthead/Masthead.tsx`) :
  - rangée utilitaire : chiffres du jour, devise, langue et thème ;
  - rangée principale : point animé, heure de Rabat et date, puis 3 horloges, la marque, 3 horloges, et enfin le mode et le Digest.
  - Sous 1280px, les horloges disparaissent ; sur mobile, la marque passe sur sa propre ligne.
- **Horloges** (`WorldClocks.tsx`, `lib/clocks.ts`) :
  - SVG accessibles, avec `role="img"` et un libellé « Ville, HH:MM » ;
  - l'heure de chaque fuseau vient de `Intl.DateTimeFormat`, sans dépendance externe ;
  - rafraîchies toutes les 30 s par `useNow` (minuterie alignée, nettoyée au démontage) ;
  - les villes se changent dans `CLOCK_CITIES`.
- **Barre de rubriques collante** (`SectionNav.tsx`) : centrée, entre deux filets pointillés. Quand le masthead sort de l'écran (`useInView`, IntersectionObserver), une marque compacte et les actions y apparaissent.
- **Une** (`components/front/FrontPage.tsx`, `layoutFrontPage()`) : les événements sont placés par ordre d'importance :
  - la une centrée, avec visuel, points clés et sources ;
  - à droite, le 2e événement et 2 encadrés teintés ;
  - des rangées de 4 ;
  - la colonne « En bref » (titres soulignés suivis d'une phrase), qui n'apparaît qu'à partir de 2 brèves.
  - Les rangées utilisent la sous-grille CSS (`grid-rows-subgrid`) : surtitres, titres, résumés et visuels s'alignent d'une colonne à l'autre.
- **Visuels** (`story/StoryVisual.tsx`) :
  - le contrat `StoryOut` n'a pas d'image, donc chaque événement reçoit un visuel génératif : un motif choisi par un hachage stable de l'id, sur la couleur de sa rubrique (`--visual-*`) ;
  - il est légendé « Illustration · rubrique · d'après les sources », jamais présenté comme une photo de presse ;
  - une prop `photo` est prête pour le jour où le backend fournira une image (`loading="lazy"`, `alt`, crédit).
