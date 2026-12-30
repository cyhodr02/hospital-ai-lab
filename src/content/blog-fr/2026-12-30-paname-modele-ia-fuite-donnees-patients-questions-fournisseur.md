---
title: "Modèle d’IA : votre fournisseur a-t-il testé les fuites ?"
description: "La CNIL et ses partenaires publient PANAME pour auditer ce qu’un modèle peut mémoriser. Cinq questions à poser à votre fournisseur."
pubDate: 2026-12-30
category: "Outils IA"
draft: false
series: donnees-dispositifs-incidents
---

Un modèle d’IA entraîné à partir de dossiers de patients peut-il restituer une partie de ce qu’il a appris\u00a0? La question n’est pas réservée aux chercheurs. Elle se pose à l’hôpital quand un fournisseur propose un outil, ou quand un projet interne utilise des données de soins.

## Ce que propose PANAME

Le 8 décembre 2026, la CNIL, Inria, le PEReN et l’ANSSI ont publié PANAME, une librairie en source ouverte destinée à auditer le risque qu’un modèle d’IA ait mémorisé des données personnelles.

Elle porte sur les attaques d’extraction, notamment l’inférence d’appartenance (deviner si une personne figurait dans les données d’entraînement), la reconstruction de données et l’inférence d’attributs. Les tests peuvent être menés avec ou sans accès à l’intérieur du modèle.

Un point compte pour les décideurs. La CNIL précise qu’un résultat négatif lors d’un audit ne permet pas d’exclure définitivement tout risque de fuite. La page rappelle aussi l’avis 28/2024 du Comité européen de la protection des données\u00a0: un modèle entraîné sur des données personnelles ne peut pas être présumé anonyme dans tous les cas.

## Cinq questions à poser au fournisseur

Ces questions sont nos suggestions, pas une obligation énoncée par la CNIL.

1. Le modèle a-t-il été entraîné ou ajusté sur des données de patients\u00a0? Sur lesquelles\u00a0?
2. Quelles attaques d’extraction ont été testées, avec quel outil et à quelle date\u00a0?
3. Le test portait-il sur la version que nous allons utiliser\u00a0?
4. Quelles sont les limites écrites de ce test\u00a0?
5. Que se passe-t-il après une mise à jour du modèle\u00a0: le test est-il refait\u00a0?

## Que faire des réponses

Conservez les réponses avec le dossier du projet et transmettez-les à votre délégué à la protection des données (DPD), qui jugera si l’analyse d’impact doit en tenir compte. Vous n’avez pas besoin de lancer vous-même l’audit\u00a0: demander ce qui a été vérifié, et ce qui ne l’a pas été, est déjà une étape concrète.

## À retenir

- PANAME sert à auditer la mémorisation de données par un modèle.
- Un test sans fuite détectée ne prouve pas l’absence de risque.
- Demandez la version testée, la date, la méthode et les limites.
- Information générale, pas un avis juridique\u00a0: vérifiez avec votre DPD et votre service conformité.

*Sources\u00a0: [CNIL, «\u00a0La CNIL, Inria, le PEReN et l’ANSSI publient PANAME\u00a0»](https://www.cnil.fr/fr/paname) (8 décembre 2026)\u00a0; lu le 30 décembre 2026.*
