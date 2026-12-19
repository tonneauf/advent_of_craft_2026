# Lead 3 : la tuile des pompes passée au jaune puis sombre toute seule

## Version simplifiée

La tuile des pompes est d'abord passée au jaune (deux avertissements rapprochés), puis elle a
disparu **parce que le réservoir s'est arrêté**, pas parce que personne n'a touché aux pompes.

Or le réservoir **alimente** les pompes : tant que le réservoir est en alarme rouge, la tuile
jaune des pompes est masquée. D'où la tuile sombre « toute seule ».

**Question d'Alberon :** La maison des pompes était jaune. Quelques minutes plus tard sa tuile est
passée sombre toute seule, et personne n'y avait touché.

## Réponse

**La tuile ne s'est pas éteinte d'elle-même : c'est RESERVOIR qui a fait disjoncter.** Une alarme
ROUGE sur une station **alimenteuse** (supplier) masque la tuile **JAUNE** de la station alimentée.
Or `stations.tsv` déclare `RESERVOIR feeds=PUMPS` : RESERVOIR alimente PUMPS. Le TRIP RESERVOIR de
21:04:00 a donc masqué la tuile jaune de PUMPS, sans aucun ACK ni action sur PUMPS.

Il y a aussi une subtilité en amont : la tuite jaune ne s'est ouverte qu'au **deuxième** WATCH
(21:01:30), pas au premier (21:01:00), à cause de la fenêtre d'appairage (`intake`).

## Preuves par replay

Cas du `leads.txt` :

```
2026-12-03 | PUMPS | 21:00:00 SHIFT Lin, 21:01:00 WATCH PUMPS, 21:01:30 WATCH PUMPS, 21:04:00 TRIP RESERVOIR | 21:05:00
```

Sondes (les events postérieurs à l'observation sont retranchés, le replay les refuse) :

| Observation | Événements inclus | Tableau PUMPS |
|---|---|---|
| 21:01:00 | WATCH 21:01:00 | DARK |
| 21:02:00 | + WATCH 21:01:30 | YELLOW@Lin |
| 21:03:30 | + WATCH 21:01:30 | YELLOW@Lin |
| 21:04:00 | + TRIP RESERVOIR 21:04:00 | DARK |
| 21:05:00 | cas complet | DARK |

RESERVOIR, lui, affiche `RED@Lin` à 21:04:30 et 21:05:00.

Ledger (`--ledger`) du cas complet :

```
station,opened,level,red_since,signed,signed_until,closed
PUMPS,2026-12-03T21:01:30Z,YELLOW,,,,
RESERVOIR,2026-12-03T21:04:00Z,RED,2026-12-03T21:04:00Z,,,
```

On note que PUMPS s'ouvre à **21:01:30Z**, pas 21:01:00Z.

## Mécanisme, tracé dans le code

1. **21:01:00 — WATCH PUMPS** : `Receiver.receive` (`receiver.ts:14-16`) ne reporte une alarme
   JAUNE que si `ContactLog.record()` retourne vrai. Or `record()` (`contact-log.ts:10-20`)
   enregistre la lecture et retourne **faux** pour la première lecture d'une station : le premier
   WATCH est seulement consigné comme contact, aucune alarme.
2. **21:01:30 — WATCH PUMPS** : deuxième lecture, 30 s plus tard, donc dans la fenêtre d'appairage
   `intakeMs` de PUMPS (**90 s**, `stations.tsv`). `record()` retourne **vrai** →
   `book.report(PUMPS, YELLOW, 21:01:30)` ouvre l'alarme jaune **à 21:01:30**. Deux avertissements
   rapprochés = avertissement confirmé.
3. Le board affiche `YELLOW@Lin` au prochain refresh 30 s.
4. **21:04:00 — TRIP RESERVOIR** : `Receiver` réinitialise les contacts de RESERVOIR et
   `book.report(RESERVOIR, RED, ...)` ouvre une alarme ROUGE sur RESERVOIR.
5. `Board.paint()` (`board.ts:20`) appelle `Suppression.hides(alarm, at)`. Pour l'alarme JAUNE de
   PUMPS (`suppression.ts:12-18`) :
   - niveau ≠ ROUGE → pas d'exclusion d'office ;
   - aucun permis de maintenance ne couvre PUMPS ;
   - `Topology.supplierOf(PUMPS)` = **RESERVOIR** (`topology.ts:10-12` construit la map depuis la
     colonne `feeds` de `stations.tsv`) ;
   - `book.open(RESERVOIR).level === "RED"` → **l'alarme de PUMPS est masquée** → tuile DARK.
6. La suppression ne vise que les alarmes non-ROUGES (`suppression.ts:13`) : un TRIP direct sur
   PUMPS resterait visible.

## Chronologie

```
21:01:00  WATCH PUMPS   → contact consigné, pas d'alarme (première lecture)
21:01:30  WATCH PUMPS   → appairage dans la fenêtre 90 s → alarme JAUNE PUMPS ouverte
21:02:00  board         → YELLOW@Lin
21:04:00  TRIP RESERVOIR→ alarme ROUGE RESERVOIR ouverte
21:04:00  board         → PUMPS masquée (supplier en ROUGE) → DARK ; RESERVOIR = RED@Lin
21:05:00  observation   → PUMPS DARK
```

## Lien avec le lead 1 ?

**Non, mécanisme différent.**

- Lead 1 : expiration **temporelle** du hold d'une signature ACK (15 min standard + refresh board
  30 s). Impliquait un ACK sur la station elle-même.
- Lead 3 : **suppression topologique** — une alarme ROUGE sur la station alimenteuse masque la tuile
  JAUNE de la station alimentée. Aucun ACK, aucun hold, aucune action sur PUMPS.

Point commun : dans les deux cas la tuile change sans action directe de l'opérateur sur la station
regardée. Mais la cause est ailleurs (expiration de signature vs. trip du supplier).
