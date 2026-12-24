# Collecte : lancer le pipeline

Récupère les articles de 6 sites marocains (français, arabe, anglais), les regroupe par
événement et les résume. Toutes les commandes se lancent depuis la racine du projet.

## 1. Installer (une seule fois)

```bash
pip install -r requirements.txt
pip install sentence-transformers     # nécessaire pour --real
pip install -r requirements-ml.txt    # seulement pour --ai (résumé mT5) : lourd
```

Sous Windows (Git Bash), dans chaque terminal : `export PYTHONUTF8=1`

## 2. Lancer le pipeline

```bash
python -m pipeline.run_daily --real         # vrais articles + résumé rapide
python -m pipeline.run_daily --real --ai    # avec aussi le résumé IA (lent sans GPU)
```

Comptez quelques minutes. Les résultats vont dans `data/store/` (`articles.json` et
`stories.json`). Ce dossier n'est pas dans Git : chacun lance le pipeline chez soi, et
relance la commande pour avoir les nouveaux articles.

## 3. Voir le résultat

```bash
uvicorn backend.app.main:app --reload       # API : http://localhost:8000/docs
cd frontend && npm install && npm run dev   # site : http://localhost:5173 (autre terminal)
```

Si l'API est éteinte, le site affiche de faux articles de démonstration.

## En cas de problème

```bash
python -m pipeline.collector.check_sources  # quels sites répondent ?
```

Les sources se règlent dans `sources.yaml`. Si un site refuse (erreur 403), choisir une autre
source : on ne contourne pas le blocage.
