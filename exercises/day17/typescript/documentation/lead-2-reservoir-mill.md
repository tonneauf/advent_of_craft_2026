# Lead 2 : le réservoir jaunit, le moulin ne réagit pas

## Version simplifiée

Il faut **deux avertissements rapprochés** pour qu'une tuile devienne jaune. Un seul ne suffit pas.

Chaque station a sa propre patience pour cet appariement :
- réservoir : jusqu'à **3 minutes** entre les deux avertissements ;
- moulin : seulement **1 minute 30**.

Les deux avertissements du cas étaient espacés de **2 minutes 30** : le réservoir les a appariés
(tuile jaune), le moulin les a jugés trop espacés (rien à l'écran). Même comportement, deux
patiences différentes.

**Question d'Alberon :** Le flotteur du réservoir a envoyé deux warnings à deux minutes et demie
d'intervalle et la tuile est passée au jaune. Au moulin, le même écart ne montre rien.

## Réponse

**C'est la fenêtre d'appairage (`intake`) qui diffère selon la station.** Deux WATCH ouvrent une
alarme JAUNE uniquement s'ils sont rapprochés **dans** la fenêtre d'admission de la station :

- RESERVOIR : `intake=180` s → deux WATCH à **150 s** d'écart sont **dans** la fenêtre → appariement
  → alarme JAUNE.
- MILL : `intake=90` s → le même écart de **150 s** est **hors** fenêtre → pas d'appariement →
  aucune alarme, tuile DARK.

Mécanisme dans `ContactLog.record()` (`contact-log.ts:10-20`) : le deuxième WATCH ouvre l'alarme
seulement si `second ≤ first + intakeMs` (comparaison **strictement** supérieure pour rejeter).

## Preuves par replay

Cas du `leads.txt` :

```
2026-12-02 | RESERVOIR | 18:52:00 SHIFT Ash, 18:53:00 WATCH RESERVOIR, 18:55:30 WATCH RESERVOIR | 18:56:00
```

Résultat : `YELLOW@Ash`, ledger :

```
station,opened,level,red_since,signed,signed_until,closed
RESERVOIR,2026-12-02T18:55:30Z,YELLOW,,,,
```

Même scénario transposé à MILL :

```
2026-12-02 | MILL | 18:52:00 SHIFT Ash, 18:53:00 WATCH MILL, 18:55:30 WATCH MILL | 18:56:00
```

Résultat : `DARK`, ledger **vide** (aucune alarme ouverte).

Sondes de borne à MILL (fenêtre 90 s) :

| Écart entre les deux WATCH | Tableau |
|---|---|
| 90 s (18:53:00 → 18:54:30) | YELLOW@Ash |
| 91 s (18:53:00 → 18:54:31) | DARK |

La borne est inclusive : un écart **exactement égal** à la fenêtre appariente encore.

## Mécanisme, tracé dans le code

1. `Receiver.receive` (`receiver.ts:14-16`) : un WATCH ne reporte l'alarme JAUNE que si
   `ContactLog.record(signal)` retourne vrai.
2. `ContactLog.record()` (`contact-log.ts:10-20`) :
   - enregistre la lecture dans `readings` (la dernière lecture devient la nouvelle référence) ;
   - retourne **faux** si c'est la première lecture de la station, **ou** si
     `signal.at > first + intakeMs` (écart strictement supérieur à la fenêtre) ;
   - sinon réinitialise le contact et retourne **vrai** → `book.report(station, YELLOW, at)`.
3. La fenêtre `intakeMs` vient de la colonne `intake` de `stations.tsv` (en secondes) :
   PUMPS 90, MILL 90, FOUNDRY 90, SLEIGH 90, **RESERVOIR 180**.
4. Conséquence : à RESERVOIR, deux avertissements espacés de jusqu'à 3 minutes sont confirmés ;
   aux autres stations, il faut qu'ils soient dans la minute et demie.

## Chronologie (lead 2, RESERVOIR)

```
18:53:00  WATCH RESERVOIR  → contact consigné, pas d'alarme (1ère lecture)
18:55:30  WATCH RESERVOIR  → écart 150 s ≤ 180 s → appariement → alarme JAUNE ouverte
18:56:00  observation      → YELLOW@Ash
```

À MILL, le second WATCH à 18:55:30 est à 150 s > 90 s : `record()` retourne faux, le contact est
reconsigné à 18:55:30 comme nouvelle référence, et aucune alarme n'existe. Ledger vide, tuile DARK.
