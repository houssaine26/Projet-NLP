"""👤 Responsable : Personne B (NLP)

Prouver avec des chiffres que le modèle pré-entraîné fait mieux que l'extractif
(c'est le cœur du sujet). Plan :
1. Charger le test de XL-Sum pour fr, ar, en : load_dataset("csebuetnlp/xlsum", "french") …
   (vérifier le nom exact des configurations sur la fiche du dataset)
2. Pour N articles par langue : résumé TextRank vs résumé mT5
3. ROUGE-1/2/L avec un tokeniseur qui garde les accents et l'arabe
   (le tokeniseur par défaut de rouge_score supprime les caractères non ASCII !)
4. Tableau + graphique dans docs/ pour la présentation
Base de départ : notebooks/Resume_automatique_extractif_vs_BARThez.ipynb
"""

if __name__ == "__main__":
    raise SystemExit("TODO(B) : voir le plan en haut du fichier")
