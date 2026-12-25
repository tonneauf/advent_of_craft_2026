---
name: pick-gift
description: Proposer la décision de cadeau à partir du Registre et du catalogue. Charger pour la deuxième étape du route.
---

# Pick a gift

L'agent décide ; l'outil fournit les données.

1. Lancer `./post register lookup --name "<child>" --town "<town>"`, toujours avec la ville.
   - Absent du Registre : proposer `pile: not in the Register` et s'arrêter.
   - L'âge et le statut du Registre priment sur la lettre.
2. Si le Registre indique `naughty`, proposer `coal` et s'arrêter.
3. Sinon, lancer `./post catalog` et choisir le premier souhait, dans l'ordre de l'enfant, qui correspond à un jouet du catalogue, coûte au maximum 40 snow-coins et est adapté à l'âge du Registre.
   - Une variante comme un puzzle avec phare reste un `puzzle` ; un objet absent du catalogue, comme un dragon réel, ne correspond à aucun jouet.
   - Si aucun souhait convient, proposer `pile: no wish fits`.

Restituer l'enfant, la ville, la décision et une courte justification. Ne pas sauter au souhait suivant après avoir choisi un cadeau : la disponibilité de l'atelier est traitée ensuite.
