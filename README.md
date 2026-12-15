# News Hub : l'actu marocaine en 2 minutes

Projet NLP : **Résumé automatique d'articles, d'une méthode extractive simple à un modèle pré-entraîné.**

Chaque matin, le site collecte les articles de Hespress (arabe), Le360 / Médias24 (français) et
Morocco World News (anglais). Il regroupe ceux qui parlent du même événement et affiche **un
résumé court par événement**, en **français, arabe ou anglais**. Un bouton compare le résumé
**Rapide** (extractif, TextRank) et le résumé **IA** (modèle pré-entraîné mT5).

> Nom du projet provisoire : à choisir en équipe.

## Architecture

```
            ┌──────────── Hors ligne, chaque matin (pipeline) ─────────────┐
 Sites ──►  Collecte ──► Regroupement ──► Résumés (Rapide + IA) ──► Stockage
            └───────────────────────────────────────────────────────────────┘
                                                                        │
            ┌────────────── En ligne, à chaque visite ─────────────┐   ▼
 Lecteur ◄── Site React ◄── API FastAPI (api → services) ◄── Stockage
            └───────────────────────────────────────────────────────┘
```

- **Hexagonale (ports & adaptateurs)** : le domaine (`core/`) définit les objets `Article` / `Story`
  et des interfaces (`core/ports.py`). Chaque partie est un adaptateur interchangeable :
  remplacer TextRank par mT5, ou JSON par PostgreSQL, ne change rien au reste.
- **Pipeline (pipes & filters)** pour le traitement : collecter → regrouper → résumer → enregistrer.
- **En couches** pour l'API : `api/` (HTTP) → `services/` (logique) → port `StoryRepository` (données).
- Toute l'IA tourne **le matin, en avance**. Le site ne fait que lire des résumés prêts : il reste rapide.

## Structure

| Dossier | Contenu | Responsable |
|---|---|---|
| `core/` | Domaine + ports : **le contrat de l'équipe** | Tous (modif = accord de tous) |
| `pipeline/collector/` | Flux RSS, extraction du texte | 👤 A — collecte |
| `pipeline/nlp/` | Prétraitement, TextRank, mT5, détection de langue | 👤 B — NLP |
| `evaluation/` | ROUGE : extractif vs pré-entraîné | 👤 B — NLP |
| `pipeline/clustering/` | Regroupement des articles en événements | 👤 C — backend |
| `storage/` | Stockage JSON (prêt) et PostgreSQL | 👤 C — backend |
| `backend/` | API FastAPI | 👤 C — backend |
| `frontend/` | Site React (cartes, catégories, langue, Rapide/IA, digest) | 👤 D — frontend |
| `notebooks/` | Notebook d'origine (BARThez vs extractif sur OrangeSum) | — |
| `data/sample_articles.json` | Faux articles pour travailler sans attendre la collecte | — |

Les `TODO(A)`, `TODO(B)`… dans le code indiquent qui fait quoi.

## Démarrer (sans Docker)

```bash
python -m venv .venv && source .venv/bin/activate   # Windows : .venv\Scripts\activate
pip install -r requirements.txt

python -m pipeline.run_daily              # pipeline avec les articles d'exemple → data/store/
uvicorn backend.app.main:app --reload     # API : http://localhost:8000/docs
pytest -q                                 # tests

cd frontend && npm install && npm run dev # site : http://localhost:5173
```

Options du pipeline :
- `--ai` ajoute le résumé mT5 (installer d'abord `pip install -r requirements-ml.txt` ; idéalement sur GPU/Colab)
- `--real` utilise les vraies sources RSS et le vrai regroupement (quand A et C ont fini)

## Avec Docker

```bash
cp .env.example .env
docker compose up --build              # site + API + base
docker compose run --rm pipeline       # lancer le pipeline
```

## Travailler à 4 sur le repo

1. **Ne jamais pousser directement sur `main`.** Une branche par tâche :
   `git checkout -b feature/rss-hespress`
2. Commits petits et clairs : `git commit -m "collector: lecture du flux RSS de Hespress"`
3. Avant d'ouvrir une PR : `git pull origin main`, puis `pytest -q`
4. **Pull Request** sur GitHub, relue par une autre personne avant le merge
5. Une tâche = une **Issue** assignée à quelqu'un ; suivi sur le **Project board** (À faire / En cours / Fait)
6. `core/` est partagé : toute modification passe par une PR relue par **2 personnes**

## Planning (rendu le 26 décembre)

| Dates | Objectif |
|---|---|
| 15–16 déc. | Repo en place, chacun lance le projet chez soi, prise en main de sa partie |
| 17–21 déc. | Chacun construit sa partie (avec les données d'exemple) |
| 22–23 déc. | Intégration : vraies données de bout en bout |
| 24 déc. | Gel des fonctionnalités, corrections, mise en ligne |
| 25–26 déc. | Slides, répétition de la démo, vidéo de secours |

Priorités : **indispensable** = collecte, regroupement, résumé par événement, bouton Rapide/IA,
catégories · **si le temps le permet** = résumé dans une autre langue (CrossSum), page digest.

## Modèles et données

- Résumé même langue : [`csebuetnlp/mT5_multilingual_XLSum`](https://huggingface.co/csebuetnlp/mT5_multilingual_XLSum)
- Résumé dans une autre langue : [`csebuetnlp/mT5_m2m_crossSum`](https://huggingface.co/csebuetnlp/mT5_m2m_crossSum)
- Licence XL-Sum / CrossSum : CC BY-NC-SA 4.0 (usage non commercial)
- Le site n'affiche que des **résumés courts + lien vers l'article d'origine**, jamais l'article complet.
