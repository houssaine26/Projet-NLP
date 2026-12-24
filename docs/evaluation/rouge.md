# ROUGE : extractif contre modèle pré-entraîné

Jeu de test XL-Sum, 200 articles ar, 200 articles en, 200 articles fr (tirage fixe, seed 42). F1 moyen en %, sans racinisation. Appareil : mps.

| Langue | Méthode | ROUGE-1 | ROUGE-2 | ROUGE-L | Mots | ms/article |
|---|---|---|---|---|---|---|
| fr | Lead-1 | 23.6 | 7.6 | 17.9 | 25 | 0.1 |
| fr | TextRank-1 | 21.9 | 5.2 | 15.4 | 30 | 1.1 |
| fr | Lead-2 | 23.8 | 7.4 | 17.0 | 48 | 0.1 |
| fr | TextRank-2 | 21.3 | 5.5 | 14.9 | 57 | 1.1 |
| fr | mT5 | 32.4 | 14.4 | 26.2 | 17 | 970.2 |
| ar | Lead-1 | 15.7 | 4.2 | 12.4 | 28 | 0.2 |
| ar | TextRank-1 | 15.5 | 4.0 | 12.2 | 29 | 1.1 |
| ar | Lead-2 | 15.4 | 3.8 | 11.4 | 50 | 0.1 |
| ar | TextRank-2 | 15.1 | 4.0 | 11.3 | 55 | 1.1 |
| ar | mT5 | 29.3 | 13.0 | 25.3 | 17 | 1073.7 |
| en | Lead-1 | 15.9 | 1.8 | 11.9 | 21 | 0.1 |
| en | TextRank-1 | 19.2 | 3.0 | 13.6 | 25 | 1.2 |
| en | Lead-2 | 19.2 | 2.8 | 12.9 | 38 | 0.1 |
| en | TextRank-2 | 19.5 | 3.4 | 13.0 | 49 | 1.3 |
| en | mT5 | 37.4 | 15.7 | 31.1 | 17 | 703.8 |
