---
title: "Outil d’IA : vos sauvegardes sont-elles restaurables ?"
description: "La CNIL demande des sauvegardes régulières et testées. Six points à vérifier avant qu’un outil d’IA devienne indispensable dans un service."
pubDate: 2026-12-29
category: "Outils IA"
draft: false
series: donnees-dispositifs-incidents
---

Un service s’habitue vite à un outil d’IA pour résumer des notes ou trier des demandes. Puis un serveur tombe ou un fichier est altéré. « On a des sauvegardes », répond quelqu’un. Mais quelqu’un a-t-il déjà restauré des données à partir de celles-ci ?

## Ce que dit la CNIL

La fiche « Sécurité : Sauvegarder » du guide de la sécurité des données personnelles, datée du 14 mars 2024, demande des sauvegardes régulières pour limiter les effets d’une perte ou d’une altération des données. Les copies doivent être testées régulièrement pour être disponibles en cas de besoin.

Parmi les précautions élémentaires, on trouve :

- des sauvegardes fréquentes, par exemple incrémentales chaque jour et complètes à intervalles réguliers ;
- au moins une sauvegarde sur un site géographiquement distinct, et au moins une hors ligne ;
- une protection de même niveau que celle des serveurs de production, par exemple le chiffrement ;
- des tests réguliers de l’intégrité des sauvegardes et de la capacité à les restaurer.

La fiche déconseille aussi de garder les sauvegardes sur les mêmes systèmes que les données sans les isoler : un rançongiciel pourrait toucher les deux.

## La question propre à un outil d’IA

L’outil peut conserver ses propres éléments : saisies, résultats, réglages, journaux. Une partie peut se trouver chez le fournisseur. Si le plan de reprise ne couvre que le dossier patient, ces éléments risquent d’être oubliés.

## Six points à vérifier cette semaine

Ces étapes sont nos suggestions, et non le texte de la CNIL.

1. **Dresser la liste** de ce que l’outil conserve, et de l’endroit où chaque élément est stocké.
2. **Interroger le fournisseur** : fréquence des sauvegardes, délai de restauration, date du dernier test.
3. **Fixer une durée tolérable.** Demander au service combien de temps il peut travailler sans l’outil.
4. **Tester une restauration** sur des données d’essai, avec la DSI, et noter le temps écoulé.
5. **Préparer une solution de repli** sur papier, et indiquer à l’équipe de nuit où la trouver.
6. **Vérifier les accès** aux sauvegardes et leur chiffrement.

## À retenir

- Une sauvegarde doit être testée, pas seulement réalisée.
- La CNIL recommande une copie hors ligne et une copie sur un autre site.
- Les données propres à l’outil et les copies du fournisseur entrent dans le plan.
- Ces informations sont générales et ne constituent pas un avis juridique ; voyez avec votre DPO et votre responsable de la sécurité.

*Sources : [CNIL, Sécurité : Sauvegarder](https://www.cnil.fr/fr/securite-sauvegarder), fiche datée du 14 mars 2024 ; consultée le 29 décembre 2026.*
