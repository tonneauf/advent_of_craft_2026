# Lead 1 : la maison des pompes

## Version simplifiée

Non, la pompe ne s'est pas arrêtée deux fois : il n'y a eu qu'un seul arrêt.

Quand on acquitte une alarme (ACK), sa tuile disparaît de l'écran pendant **15 minutes**.
Si l'alarme n'est pas résolue entre-temps, la tuile réapparaît dès le prochain rafraîchissement
du tableau (toutes les 30 secondes).

Ici : acquittement à 03:14 → masquage jusqu'à 03:29 → tuile de nouveau visible à 03:29:30,
donc présente à 03:30. Rien d'autre ne s'est passé.

**Question d'Alberon :** La maison des pompes a été signée à 03:14. À 03:30 elle était de nouveau
au tableau. La pompe s'est-elle arrêtée deux fois ?

## Réponse

**Non.** Il n'y a eu qu'un seul TRIP. La tuile est réapparue parce que le hold de l'ACK a expiré,
pas parce que la pompe s'est de nouveau arrêtée.

## Preuves par replay

Cas du `leads.txt` :

```
2026-12-01 | PUMPS | 03:10:00 SHIFT Ivy, 03:12:30 TRIP PUMPS, 03:14:00 ACK PUMPS | 03:30:00
```

Sonde aux différentes heures d'observation :

| Observation | Tableau |
|---|---|
| 03:20:00 | DARK |
| 03:28:30 | DARK |
| 03:29:00 | DARK |
| 03:29:30 | RED@Ivy |
| 03:30:00 | RED@Ivy |

Ledger (`--ledger`) :

```
station,opened,level,red_since,signed,signed_until,closed
PUMPS,2026-12-01T03:12:30Z,RED,2026-12-01T03:12:30Z,2026-12-01T03:14:00Z,2026-12-01T03:29:00Z,
```

Une seule alarme ouverte (`opened=03:12:30Z`), signée une seule fois (`signed=03:14:00Z`).

## Mécanisme, tracé dans le code

1. **03:12:30 — TRIP PUMPS** ouvre une alarme ROUGE (`IncidentBook.report` → `new Alarm(PUMPS, RED, ...)`).
2. **03:14:00 — ACK PUMPS** signe l'alarme. `IncidentBook.sign()` (`incident-book.ts:34-37`) lit le hold
   de PUMPS dans `stations.tsv` : la colonne `hold` vaut `-`, donc repli sur `STANDARD_HOLD_MS` =
   **15 minutes** (`signature.ts:1`). La signature vaut jusqu'à **03:29:00**.
3. `Board.paint()` (`board.ts:19`) masque toute alarme où `isSigned(at)` est vrai.
   `Signature.holds(now)` (`signature.ts:11-13`) est `now <= until` — la tuile reste sombre
   jusqu'à 03:29:00 inclus.
4. Le board ne se rafraichit que toutes les **30 secondes** (`board.refresh=PT30S`, via `Painter` +
   `Beat.atOrBefore`). Le premier mark après l'expiration du hold est **03:29:30** : la tuile
   réapparait.
5. Le destinataire est `Ivy`, pas `BELL` : `BellTower.rings()` exige une alarme ROUGE, mais
   `Escalation.due()` retourne faux parce que l'alarme **a été signée** (`neverSigned()` faux),
   et le desk n'est pas vide.

## Chronologie

```
03:12:30  TRIP PUMPS   → alarme ROUGE ouverte
03:14:00  ACK PUMPS    → signée, hold standard 15 min → masquée jusqu'à 03:29:00 inclus
03:29:30  (prochain refresh board, PT30S) → hold expiré → tuile réapparait ROUGE@Ivy
03:30:00  observation  → tuile toujours ROUGE@Ivy
```
