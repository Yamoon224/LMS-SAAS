# Conformité : points hors code

Ces points ne se règlent pas par du développement. Ils sont listés avec la personne qui doit les porter. Rien ici n'a été fait ni validé par le dépôt.

| Point | Qui | Quand | Ce qu'il faut obtenir |
| --- | --- | --- | --- |
| **Test d'intrusion** | Responsable sécurité, avec un prestataire indépendant | Avant l'ouverture à de vrais paiements, puis chaque année et après toute évolution majeure | Rapport signé, plan de correction, contre-test après correction. Périmètre : les trois fronts, l'API, le stockage, Traefik, l'hôte. Prévoir un environnement de recette dédié et un accord écrit d'autorisation. |
| **Validation juridique BCEAO / UEMOA** | Juriste ou cabinet spécialisé en droit financier de la zone | Avant la mise en production des reversements aux entreprises | Avis écrit sur le statut de la plateforme (simple apporteur d'affaires, agrégateur, établissement de paiement), la détention de fonds clients (portefeuille, rétention, reversement), les obligations de LCB-FT, et la nécessité d'un agrément ou d'un partenariat avec un établissement agréé. |
| **CGU, CGV, politique de confidentialité, mentions légales** | Juriste | Avant l'ouverture publique | Textes validés par pays visés, y compris la politique de remboursement (7 jours, moins de 20 %) et les clauses sur les contenus générés par IA. Le code affiche des textes versionnés ; le contenu juridique reste à valider. |
| **Protection des données personnelles** | Délégué à la protection des données ou juriste | Avant l'ouverture publique | Déclaration ou autorisation auprès de l'autorité nationale de chaque pays concerné, registre des traitements, contrats de sous-traitance (hébergeur, e-mail, paiement, IA). |
| **Fiscalité de la TVA** | Expert-comptable local | Avant d'activer la TVA dans l'Admin | Taux, régime, seuils de franchise, mentions obligatoires par pays. À saisir ensuite dans « Conformité » de l'Admin (le code ne revendique aucun taux par défaut). |
| **Facturation électronique (DGI)** | Expert-comptable et responsable technique | Selon le calendrier d'obligation de chaque pays | Voir [facturation-electronique.md](facturation-electronique.md). |
| **Sous-traitants IA** | Responsable conformité | Avant d'activer la génération IA pour des clients | Confirmer ce qui est envoyé au fournisseur de modèle (titres, descriptions, contenus), la rétention, et l'information des entreprises. |
| **Plan de continuité et sauvegardes** | Responsable technique | Avant l'ouverture publique | Sauvegardes testées (base, volume `uploads_data`), procédure de restauration, procédure d'incident et de notification. |
| **Rotation des secrets exposés** | Propriétaire du projet | Immédiat | Révoquer la clé OpenRouter collée dans une conversation et toute clé ou mot de passe partagé hors des fichiers `.env` du serveur. |
