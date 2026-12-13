---
title: "Ce modèle d’IA est-il anonyme ? Six questions à poser"
description: "Un modèle entraîné sur des données de patients n’est pas anonyme d’office. Les questions à poser au fournisseur, à partir de l’annonce PANAME."
pubDate: 2026-12-13
category: "Outils IA"
draft: false
series: donnees-dispositifs-incidents
---

« Les données ont servi à l’entraînement, mais le modèle, lui, est anonyme. » La phrase rassure en réunion d’achat. Elle mérite pourtant d’être vérifiée, surtout quand l’outil d’intelligence artificielle (IA) a appris à partir de données de patients.

## Ce que la CNIL rappelle

Le 8 décembre 2026, la CNIL, Inria, le PEReN et l’ANSSI ont [annoncé PANAME](https://www.cnil.fr/fr/paname), une bibliothèque en source ouverte pour évaluer le risque qu’un modèle d’IA mémorise puis laisse fuiter des données personnelles.

La page s’appuie sur l’avis du Comité européen de la protection des données : un modèle entraîné sur des données personnelles ne peut pas être présumé anonyme dans tous les cas. Pour sortir du champ du RGPD, il faut une analyse documentée qui, le plus souvent, comporte des tests d’extraction de données.

L’outil vise notamment des attaques qui cherchent à savoir si une personne figurait dans les données d’entraînement, à reconstituer des données ou à deviner une caractéristique d’une personne. La page précise aussi qu’un résultat négatif ne permet pas d’écarter définitivement tout risque de fuite, car les techniques évoluent.

Elle ne parle pas spécifiquement de santé et n’impose pas l’usage de PANAME. Elle donne en revanche de bonnes raisons de poser des questions précises.

## Les questions à poser cette semaine

Ces questions sont nos propositions, pas des exigences de la CNIL.

1. Le modèle a-t-il été entraîné ou ajusté avec des données personnelles, et lesquelles ?
2. Le fournisseur le considère-t-il comme anonyme ? Si oui, sur quelle analyse écrite ?
3. Quels tests d’extraction ont été menés, à quelle date, sur quelle version du modèle ?
4. Les tests sont-ils refaits après un nouvel entraînement ou une mise à jour ?
5. Si l’hôpital fournit des données pour ajuster le modèle, qui peut ensuite l’utiliser ?
6. Qui prévient l’établissement si une fuite par le modèle est découverte ?

Transmettez les réponses à votre délégué à la protection des données (DPO) avant la signature. Une réponse du type « le modèle ne retient rien », sans document, n’est pas une analyse.

## Pour les équipes soignantes

Les soignants n’ont pas à mener ces tests. En revanche, ils peuvent éviter d’alimenter un outil non validé avec des comptes rendus identifiants, et signaler au DPO une réponse qui semble reproduire des informations sur une personne réelle, sans la recopier dans un message.

## À retenir

- Un modèle entraîné sur des données personnelles n’est pas automatiquement anonyme.
- Demandez une analyse documentée, les tests réalisés et leur date.
- Un test sans fuite détectée ne garantit pas l’absence de risque.
- Information générale, qui ne constitue pas un conseil juridique : vérifiez votre situation avec votre DPO et votre équipe conformité.

*Sources : [CNIL, annonce de la bibliothèque PANAME](https://www.cnil.fr/fr/paname) (8 décembre 2026), consultée le 13 décembre 2026.*
