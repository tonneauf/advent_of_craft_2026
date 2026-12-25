---
name: dispatch
description: Exécuter la décision d'une lettre avec les ateliers, la pile, les bons et les signatures humaines. Charger pour la troisième étape du route.
---

# Dispatch

- Pour `pile: <reason>`, l'agent lance `./post pile --child "<child>" --town "<town>" --reason "<reason>"`.
- Pour `coal`, l'agent lance `./post slip stamp` avec `--gift coal --workshop coal-mine`.
- Pour un jouet, l'agent consulte `./post workshop can-build "<toy>"` et choisit un atelier avec une place libre.
  - Sans place disponible, l'agent met la lettre sur la pile. Il ne revient pas au souhait suivant.
  - Au-delà de 30 snow-coins, il s'arrête et demande à l'humain de lancer `./post sign --child "<child>" --town "<town>" --gift "<toy>"` dans son propre terminal. L'agent ne signe jamais.
- Après la signature humaine éventuelle, l'agent lance `./post slip stamp --child "<child>" --town "<town>" --gift "<toy>" --workshop <workshop>`.

L'outil exécute les écritures. Ne jamais tamponner ou signer manuellement, contourner un refus ou modifier `run/` directement.
