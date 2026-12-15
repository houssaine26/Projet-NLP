# Choix d'architecture (pour la présentation)

**Pourquoi pas MVC ?** MVC organise "requête → page HTML générée par le serveur". Ici le cœur du
projet est un traitement de données (article → événement → résumé) qui se fait *avant* toute
visite, et l'interface est une application React séparée qui ne reçoit que du JSON.

**Ce qu'on utilise :**
1. Architecture hexagonale légère : domaine au centre (`core/`), ports = interfaces,
   adaptateurs = implémentations (TextRank, mT5, RSS, JSON, PostgreSQL).
   → On peut comparer extractif et pré-entraîné en changeant un seul adaptateur : c'est le sujet.
2. Pipeline (pipes & filters) pour le traitement quotidien.
3. API en couches (api → services → repository) pour servir les résultats.
4. Calcul en avance (batch) : les modèles sont lents sur CPU, le site reste instantané.
