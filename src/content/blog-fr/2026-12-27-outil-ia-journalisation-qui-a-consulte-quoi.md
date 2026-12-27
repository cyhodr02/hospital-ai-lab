---
title: "Outil d’IA\u00a0: sait-on qui a consulté quoi, et quand\u00a0?"
description: "Les repères de la CNIL sur la journalisation, traduits en six questions à poser avant de brancher un outil d’IA aux données des patients."
pubDate: 2026-12-27
category: "Outils IA"
draft: false
series: donnees-dispositifs-incidents
---

Un nouvel outil d’IA résume des courriers, propose un codage ou prépare une transmission. Il lit donc des données de patients. Si une question se pose un mois plus tard, l’hôpital peut-il retrouver qui a consulté quoi, et quand&nbsp;?

## Ce que recommande la CNIL

Dans sa fiche «&nbsp;Sécurité&nbsp;: Tracer les opérations&nbsp;» (datée du 14 mars 2024), la CNIL demande de prévoir un système de journalisation. Elle vise notamment l’activité métier des utilisateurs et les interventions techniques, y compris celles des administrateurs.

Pour les traces applicatives, il s’agit de garder, pour les créations, consultations, partages, modifications et suppressions, l’identifiant de l’auteur, la date, l’heure, la nature de l’opération et une référence aux données concernées. La référence évite de recopier les données elles-mêmes.

La fiche indique aussi de conserver ces événements sur une période glissante comprise entre six mois et un an, avec des exceptions possibles, par exemple en cas d’obligation légale ou pour analyser un incident.

Deux points intéressent directement les équipes&nbsp;:

- les utilisateurs doivent être informés de la journalisation, après information et consultation des instances représentatives du personnel&nbsp;;
- les traces ne doivent pas servir à autre chose qu’à s’assurer du bon usage du système. La CNIL cite comme détournement de finalité leur utilisation pour compter les heures travaillées.

## Six questions avant de brancher l’outil

Ce sont nos propositions, et non une liste de la CNIL.

1. L’outil enregistre-t-il qui a consulté ou modifié un dossier, avec la date et l’heure&nbsp;?
2. Les actions des administrateurs, y compris celles du fournisseur, sont-elles tracées&nbsp;?
3. Combien de temps les traces sont-elles gardées, et pourquoi cette durée&nbsp;?
4. Les personnes dont l’activité est tracée peuvent-elles modifier les traces&nbsp;?
5. Qui les relit, et à quelle occasion&nbsp;?
6. Le contrat oblige-t-il le sous-traitant à journaliser et à signaler rapidement toute anomalie&nbsp;?

Sur ce dernier point, la fiche recommande d’obliger contractuellement les sous-traitants à mettre en œuvre la journalisation et à notifier au plus vite au responsable du traitement toute anomalie ou tout incident de sécurité.

## Commencer petit

Choisissez un seul outil et un dossier de test, sans donnée réelle si possible. Demandez à la DSI d’afficher la trace produite après une consultation. Si personne ne sait la montrer, notez-le et transmettez la question au délégué à la protection des données (DPO) avant la mise en service.

## À retenir

- Une trace utile dit qui, quand, quelle opération et sur quelle donnée.
- La CNIL cite une durée glissante de six mois à un an, avec des exceptions.
- Les équipes doivent être informées, et les traces ne servent pas à surveiller les horaires.
- Le contrat avec le fournisseur compte autant que la technique.
- Ces informations sont générales et ne constituent pas un avis juridique.

*Source&nbsp;: [CNIL, «&nbsp;Sécurité&nbsp;: Tracer les opérations&nbsp;»](https://www.cnil.fr/fr/securite-tracer-les-operations) (14 mars 2024), lue le 27 décembre 2026.*
