---
title: "Fichier patients à un fournisseur d’IA : comment l’envoyer ?"
description: "Chiffrement, mot de passe à part, suppression du dépôt : cinq vérifications tirées d’une fiche CNIL avant d’envoyer un fichier à un prestataire."
pubDate: 2027-01-01
category: "Outils IA"
draft: false
series: donnees-dispositifs-incidents
---

Un fournisseur d’IA demande un extrait de données pour paramétrer son outil. Le contrat est signé, le DPO a donné son avis, le fichier est prêt. Reste une étape que l’on traite souvent en deux minutes&nbsp;: l’envoi. Une pièce jointe, une clé USB, un lien de partage&nbsp;? C’est là que le fichier sort de vos murs.

La CNIL consacre une fiche de son guide de sécurité aux échanges avec l’extérieur. Elle ne parle pas spécialement d’IA ni d’hôpital, mais ses conseils s’appliquent bien à cette situation.

## Ce que la fiche recommande

- Chiffrer les données avant de les enregistrer sur un support physique remis à un tiers, comme une clé USB ou un disque dur portable.
- Pour un envoi par réseau, chiffrer les pièces sensibles.
- Pour un transfert de fichiers, utiliser un protocole qui garantit la confidentialité et l’authentification du serveur destinataire, par exemple SFTP ou HTTPS, dans une version récente.
- Transmettre le mot de passe ou la clé par un autre canal&nbsp;: le fichier chiffré par e-mail et le mot de passe par téléphone ou SMS, par exemple.
- N’ouvrir un fichier reçu de l’extérieur que si l’expéditeur est connu, et après une analyse antivirus.

## Ce qu’elle déconseille

Deux points sont cités parmi les choses à ne pas faire&nbsp;:

- transmettre des fichiers contenant des données personnelles en clair par des messageries ou des plateformes grand public&nbsp;;
- ne pas prévoir la suppression, de préférence automatique, des fichiers déposés sur une plateforme de transfert.

Le second est facile à oublier. Une fois le fichier récupéré, le lien peut rester actif si personne n’a prévu sa fin.

## Cinq vérifications avant d’appuyer sur «&nbsp;Envoyer&nbsp;»

Ces étapes sont nos suggestions, pas le texte de la CNIL.

1. **Le contenu.** Ouvrez le fichier une dernière fois&nbsp;: colonnes inutiles, onglets masqués, commentaires libres contenant des noms.
2. **Le canal.** Demandez à la DSI quelle plateforme est autorisée, plutôt que d’accepter le lien proposé par le fournisseur.
3. **Le destinataire.** Vérifiez l’adresse et le nom de la personne par un contact déjà connu, pas par l’e-mail qui demande le fichier.
4. **Le secret.** Décidez qui transmet le mot de passe, et par quel autre moyen.
5. **La fin.** Notez la date de suppression du dépôt et demandez au fournisseur une confirmation écrite de la réception.

Gardez une trace simple&nbsp;: date, contenu, destinataire, canal, date de suppression. Une ligne dans un tableau suffit, et elle sera utile si une question se pose plus tard.

## À retenir

- Chiffrer avant d’envoyer, et transmettre le mot de passe par un autre canal.
- Les messageries et plateformes grand public ne conviennent pas à des données personnelles en clair.
- Prévoir la suppression du fichier déposé dès le jour de l’envoi.
- Ces informations sont générales et ne constituent pas un avis juridique&nbsp;; vérifiez avec votre délégué à la protection des données (DPO) et votre DSI.

*Sources&nbsp;: [CNIL, «&nbsp;Sécurité&nbsp;: Sécuriser les échanges avec l’extérieur&nbsp;»](https://www.cnil.fr/fr/securite-securiser-les-echanges-avec-lexterieur), fiche datée du 14 mars 2024&nbsp;; consultée le 1er janvier 2027.*
