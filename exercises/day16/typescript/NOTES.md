# Notes — semaine de Noël (Article 2)

## Question ouverte : la prime de Noël s'applique-t-elle au run overtime ?

L'Article 2 dit « un elfe travaillant la semaine de Noël est payé 50 cents de plus par heure »,
sans exception mentionnée. Aujourd'hui, les trois runs réguliers l'appliquent, mais l'overtime
non (`paysChristmasPremium = false` dans `src/overtimePayrun.ts`) : son tarif reste un pur
multiplicateur (1.5/2.0) même en semaine de Noël. À confirmer : l'overtime doit-il aussi payer
la prime, et si oui s'ajoute-t-elle au tarif multiplié (14.00 × 1.5 + 0.50) ?

## Question ouverte : périmètre de l'Article 3 (repos des elfes de nuit)

L'article qui nous a été transmis dit que la règle de repos s'applique **au run standard** pour les
elfes de nuit non astreints ayant dormi moins de 8 heures (strictement). Or le run standard est
documenté comme le run des elfes de jour (« regular weekly run for the day-shift elves ») : un elfe
de nuit y est normalement payé par le night shift run. Appliquer la règle de repos au run standard
ne semble donc pas logique — un elfe de nuit ne devrait jamais être payé par ce run.

À confirmer avec les responsables :
- l'article veut-il dire « quel que soit le run » (et « standard » désigne le run habituel de l'elfe,
  donc le night shift run pour un elfe de nuit) ?
- ou la règle s'applique-t-elle vraiment au run standard tel que nommé, auquel cas il faut définir
  ce que fait ce run avec un elfe de nuit ?
- la règle s'applique-t-elle aussi aux autres runs qui paient des elfes de nuit (overtime, peak
  season), et hors semaine de Noël ?

En attendant, l'acceptation exerce la règle via le night shift run (scénarios « Article 3 » de
`acceptance/christmas-week.feature`).

## Question ouverte à valider par les responsables paye

Le bonus syndical de Noël de 50 cents par heure loggée : s'ajoute-t-il **après** ou **avant**
les autres composantes du tarif du run ?

### Pourquoi ça compte

Pour un elfe de nuit payé 14.00 $/h, le run peak season calcule en semaine ordinaire :
`14.00 × 1.1 (bonus saisonnier) + 0.80 (différentiel de nuit) = 16.20 $/h`.

Selon l'ordre d'application du bonus de Noël, le résultat de l'acceptance change :

| Ordre d'application                      | Taux      | Paye (40 h) |
| ---------------------------------------- | --------- | ----------- |
| Bonus ajouté après le calcul du run      | 16.70 $/h | **668.00**  |
| Bonus ajouté au tarif de base, avant le calcul du run | 16.75 $/h | **670.00** |

Le scénario d'acceptation actuel (`acceptance/christmas-week.feature`, « A peak season elf
is paid with an additional 50 cents by hour logged ») attend **668.00**, c'est-à-dire un bonus
ajouté après le multiplicateur saisonnier. Cette hypothèse reste à confirmer : si la règle
syndicale veut dire « 50 cents de plus sur le tarif de base », le montant attendu serait 670.00.

Le scénario voisin avec un elfe de jour (« A peak season day elf... », attendu **636.00**)
discrimine aussi les deux lectures : 636.00 si le bonus s'ajoute après le multiplicateur
saisonnier (14.00 × 1.1 + 0.50 = 15.90 $/h), 638.00 si le bonus est appliqué au tarif de base
avant le multiplicateur (14.50 × 1.1 = 15.95 $/h).

Même question, second ordre de grandeur, pour le night shift run : l'attendu actuel de 612.00
suppose que le bonus s'ajoute au différentiel de nuit (14.80 + 0.50 = 15.30 $/h) ; il n'y a pas
de multiplicateur dans ce run, donc pas d'ambiguïté d'ordre, mais l'intention mérite confirmation.
