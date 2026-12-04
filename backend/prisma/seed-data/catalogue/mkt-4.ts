import { vf, type SeedCourse, type SeedLesson, type SeedModule, type SeedQuestion } from "../types";

/** Question à choix unique : `correct` est l'indice de la bonne option. */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => {
  // Rotation déterministe pour varier la position de la bonne réponse.
  const shift = statement.length % 4;
  const rotated = options.map((_, i) => options[(i + shift) % 4] as string);
  const newCorrect = (correct - shift + 4) % 4;
  return {
    statement,
    options: rotated.map((label, i) => ({ label, correct: i === newCorrect })),
    explanation,
  };
};

/** Question à choix multiples : `correct` liste les indices des bonnes options. */
const mc = (
  statement: string,
  options: [string, string, string, string],
  correct: number[],
  explanation?: string,
): SeedQuestion => ({
  kind: "MULTIPLE_CHOICE",
  statement,
  options: options.map((label, i) => ({ label, correct: correct.includes(i) })),
  explanation,
});

const lesson = (title: string, html: string): SeedLesson => ({ title, html });

const mod = (
  title: string,
  description: string,
  minutes: number,
  lessons: [SeedLesson, SeedLesson],
  quiz: [SeedQuestion, SeedQuestion, SeedQuestion],
): SeedModule => ({ title, description, minutes, lessons, quiz });

const SHOPIFY: SeedCourse = {
  title: "Shopify : configurer et lancer sa boutique",
  subtitle: "De l'ouverture du compte à la première commande, étape par étape",
  description:
    "Une formation pratique pour ouvrir une boutique Shopify de A à Z : choix du thème, fiches produits, paiement, livraison et pages légales. Vous repartez avec une boutique prête à recevoir ses premières commandes.",
  category: "Marketing",
  level: "beginner",
  minutes: 210,
  price: 18000,
  compareAtPrice: 24000,
  objectives: [
    "Créer et paramétrer une boutique Shopify",
    "Choisir et personnaliser un thème adapté à son offre",
    "Rédiger des fiches produits qui donnent envie d'acheter",
    "Organiser les produits en collections et menus de navigation",
    "Configurer les moyens de paiement et les zones de livraison",
    "Vérifier la boutique avant son lancement",
  ],
  requirements: ["Savoir naviguer sur Internet", "Avoir une idée de produits à vendre"],
  modules: [
    mod(
      "Poser les bases de la boutique",
      "Créer le compte, choisir un thème et définir l'identité visuelle.",
      70,
      [
        lesson(
          "Créer son compte et comprendre l'interface",
          `<h3>Un outil tout-en-un</h3>
<p>Shopify est une plateforme hébergée : vous louez un abonnement mensuel et l'éditeur gère les serveurs, la sécurité technique et les mises à jour. Vous vous concentrez sur le catalogue et les ventes.</p>
<h3>Le tableau de bord</h3>
<p>Le menu de gauche regroupe les rubriques essentielles :</p>
<ul>
<li><strong>Commandes</strong> pour suivre les achats et les expéditions.</li>
<li><strong>Produits</strong> pour gérer le catalogue, les stocks et les collections.</li>
<li><strong>Clients</strong> pour consulter les fiches et l'historique d'achat.</li>
<li><strong>Boutique en ligne</strong> pour les thèmes, les pages et la navigation.</li>
<li><strong>Paramètres</strong> pour le paiement, la livraison, les taxes et le domaine.</li>
</ul>
<h3>Premiers réglages</h3>
<p>Renseignez dès le départ le nom de la boutique, l'adresse de l'entreprise, la devise et le fuseau horaire. Ces informations apparaissent sur les factures et déterminent les calculs de taxes. Choisissez un nom court, facile à épeler et disponible comme nom de domaine.</p>`,
        ),
        lesson(
          "Choisir et personnaliser un thème",
          `<h3>Le thème, c'est la vitrine</h3>
<p>Un thème définit la structure des pages et le style général : couleurs, polices, disposition des produits. Les thèmes gratuits suffisent largement pour démarrer ; les thèmes payants offrent plus de sections prêtes à l'emploi.</p>
<h3>Critères de choix</h3>
<ol>
<li><strong>Lisibilité sur mobile</strong> : la majorité des visiteurs achètent depuis un téléphone.</li>
<li><strong>Adaptation au catalogue</strong> : peu de produits à fort visuel ou beaucoup de références à filtrer.</li>
<li><strong>Vitesse de chargement</strong> : évitez les thèmes surchargés d'animations.</li>
</ol>
<h3>Personnaliser sans casser</h3>
<p>L'éditeur de thème permet de modifier chaque section sans coder. Gardez une palette de deux ou trois couleurs, un logo net et une seule famille de polices.</p>
<blockquote>Avant toute modification importante, dupliquez le thème : vous pourrez revenir en arrière en un clic.</blockquote>
<p>Testez toujours l'aperçu mobile avant de publier.</p>`,
        ),
      ],
      [
        sc(
          "Qui s'occupe de l'hébergement technique d'une boutique Shopify ?",
          ["Le propriétaire de la boutique", "Shopify, via l'abonnement", "Le transporteur", "La banque du commerçant"],
          1,
        ),
        sc(
          "Quelle précaution prendre avant une modification importante du thème ?",
          ["Supprimer le thème actuel", "Désactiver la boutique", "Dupliquer le thème", "Changer de nom de domaine"],
          2,
          "La copie permet de revenir à la version précédente.",
        ),
        vf(
          "Un thème payant est indispensable pour ouvrir une boutique Shopify.",
          false,
          "Les thèmes gratuits suffisent pour démarrer.",
        ),
      ],
    ),
    mod(
      "Construire le catalogue",
      "Fiches produits, variantes, collections et navigation.",
      70,
      [
        lesson(
          "Rédiger des fiches produits efficaces",
          `<h3>Une fiche = un vendeur silencieux</h3>
<p>En ligne, le client ne peut ni toucher ni essayer. La fiche produit doit donc lever toutes ses hésitations.</p>
<h3>Les éléments indispensables</h3>
<ul>
<li><strong>Un titre clair</strong> qui nomme le produit et sa caractéristique principale.</li>
<li><strong>Des photos nettes</strong> sur fond neutre, sous plusieurs angles, avec une photo en situation.</li>
<li><strong>Une description orientée bénéfices</strong> : à quoi sert le produit, pour qui, avec quelle matière ou quelles dimensions.</li>
<li><strong>Le prix et la disponibilité</strong> affichés sans ambiguïté.</li>
<li><strong>Les informations pratiques</strong> : délais, retours, entretien.</li>
</ul>
<h3>Les variantes</h3>
<p>Taille, couleur ou matière sont gérées comme des <strong>variantes</strong> d'un même produit, chacune pouvant avoir son stock, son prix et son code de référence (SKU).</p>
<p>Évitez de copier les textes du fournisseur : ils sont identiques chez vos concurrents et pénalisent votre référencement.</p>`,
        ),
        lesson(
          "Collections, menus et navigation",
          `<h3>Aider le visiteur à trouver</h3>
<p>Une <strong>collection</strong> est un regroupement de produits : par catégorie (robes, sacs), par occasion (cadeaux) ou par statut (nouveautés, promotions).</p>
<h3>Deux types de collections</h3>
<ol>
<li><strong>Manuelle</strong> : vous choisissez chaque produit un par un.</li>
<li><strong>Automatique</strong> : les produits rejoignent la collection selon des règles, par exemple une étiquette ou un prix inférieur à un seuil.</li>
</ol>
<h3>Le menu principal</h3>
<p>Limitez le menu à cinq ou six entrées. Un visiteur doit atteindre n'importe quel produit en trois clics au plus. Placez les collections les plus vendues en premier et ajoutez un champ de recherche visible.</p>
<p>Pensez aussi au pied de page : il accueille les liens utiles comme la livraison, les retours, le contact et les mentions légales.</p>`,
        ),
      ],
      [
        sc(
          "À quoi servent les variantes d'un produit ?",
          ["À créer des promotions", "À gérer des déclinaisons comme la taille ou la couleur", "À changer de thème", "À calculer les taxes"],
          1,
        ),
        mc(
          "Quels éléments doit contenir une bonne fiche produit ?",
          ["Des photos nettes", "Le prix et la disponibilité", "Uniquement le texte du fournisseur", "Les informations de livraison et de retour"],
          [0, 1, 3],
          "Copier le texte du fournisseur nuit au référencement.",
        ),
        sc(
          "Dans une collection automatique, comment les produits sont-ils ajoutés ?",
          ["Selon des règles définies, comme une étiquette", "Par le transporteur", "Par les clients", "Par tirage au sort"],
          0,
        ),
      ],
    ),
    mod(
      "Paiement, livraison et lancement",
      "Régler les paiements, les frais d'expédition et vérifier la boutique.",
      70,
      [
        lesson(
          "Paiement et livraison",
          `<h3>Les moyens de paiement</h3>
<p>Dans les paramètres de paiement, vous activez les passerelles disponibles dans votre pays : carte bancaire, portefeuilles mobiles, paiement à la livraison via des applications dédiées. La disponibilité de chaque solution varie selon les pays ; vérifiez-la avant de choisir votre modèle.</p>
<h3>Les zones et tarifs de livraison</h3>
<p>Définissez des <strong>zones</strong> (ville, pays, international) et un tarif pour chacune :</p>
<ul>
<li><strong>Tarif fixe</strong> : simple et rassurant pour le client.</li>
<li><strong>Tarif selon le poids ou le montant</strong> : plus juste pour les produits lourds.</li>
<li><strong>Livraison offerte au-delà d'un seuil</strong> : un levier efficace pour augmenter le panier moyen.</li>
</ul>
<h3>Transparence</h3>
<p>Les frais surprise découverts à la dernière étape sont la première cause d'abandon de panier. Affichez les délais et tarifs sur les fiches produits et dans une page dédiée.</p>`,
        ),
        lesson(
          "Pages légales et check-list de lancement",
          `<h3>Les pages obligatoires</h3>
<p>Une boutique sérieuse affiche des <strong>conditions générales de vente</strong>, une politique de confidentialité, une politique de retour et des mentions légales avec l'identité du vendeur. Elles rassurent le client et vous protègent en cas de litige.</p>
<h3>La check-list avant l'ouverture</h3>
<ol>
<li>Passer une <strong>commande test</strong> complète, du panier à la confirmation.</li>
<li>Vérifier l'affichage sur téléphone et sur ordinateur.</li>
<li>Relire les e-mails automatiques envoyés au client.</li>
<li>Contrôler les prix, les stocks et les photos.</li>
<li>Connecter un nom de domaine personnalisé.</li>
<li>Installer un outil de suivi des visites.</li>
</ol>
<h3>Après le lancement</h3>
<p>Ne cherchez pas la perfection : lancez, observez où les visiteurs quittent la boutique, puis améliorez.</p>
<p>Gardez une trace de chaque réglage et de chaque test effectué : en cas de problème après l'ouverture, cette liste vous fera gagner un temps précieux.</p>`,
        ),
      ],
      [
        sc(
          "Quelle est la première cause d'abandon de panier mentionnée ?",
          ["Un logo trop petit", "Les frais découverts à la dernière étape", "Un menu trop court", "Un thème gratuit"],
          1,
        ),
        sc(
          "Quel test est essentiel avant l'ouverture de la boutique ?",
          ["Une commande test complète", "Un changement de thème", "La suppression des produits", "L'envoi d'une facture au transporteur"],
          0,
        ),
        vf(
          "Les pages légales protègent aussi le vendeur en cas de litige.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Quel est l'avantage principal d'une plateforme hébergée comme Shopify ?",
      ["Elle supprime le besoin de produits", "Elle gère l'hébergement et la maintenance technique", "Elle garantit des ventes", "Elle fournit des clients"],
      1,
    ),
    sc(
      "Pourquoi tester d'abord l'aperçu mobile d'un thème ?",
      ["Parce que le mobile est interdit", "Parce que la majorité des visiteurs achètent depuis un téléphone", "Parce que les thèmes ne fonctionnent que sur mobile", "Parce que le mobile coûte moins cher"],
      1,
    ),
    mc(
      "Quels éléments améliorent une fiche produit ?",
      ["Des photos sous plusieurs angles", "Une description orientée bénéfices", "Un texte identique à celui des concurrents", "Les dimensions et la matière"],
      [0, 1, 3],
    ),
    sc(
      "Combien d'entrées le menu principal devrait-il comporter environ ?",
      ["Plus de vingt", "Une seule", "Cinq ou six", "Aucune"],
      2,
    ),
    sc(
      "Quel levier pousse le client à ajouter des articles au panier ?",
      ["La livraison offerte au-delà d'un seuil", "La suppression du paiement", "Un menu plus long", "Un logo animé"],
      0,
      "Elle augmente le panier moyen.",
    ),
    vf(
      "Copier la description du fournisseur est recommandé pour le référencement.",
      false,
      "Un texte dupliqué chez les concurrents pénalise le référencement.",
    ),
    sc(
      "Quelle collection regroupe les produits selon des règles ?",
      ["La collection manuelle", "La collection automatique", "La collection fermée", "La collection légale"],
      1,
    ),
    sc(
      "Que faut-il faire après le lancement ?",
      ["Ne plus toucher à la boutique", "Observer le comportement des visiteurs et améliorer", "Supprimer les pages légales", "Fermer la boutique"],
      1,
    ),
  ],
};

const WOOCOMMERCE: SeedCourse = {
  title: "WooCommerce : créer sa boutique avec WordPress",
  subtitle: "Installer, sécuriser et faire évoluer une boutique en toute indépendance",
  description:
    "Apprenez à transformer un site WordPress en boutique complète avec WooCommerce : installation, produits, paiements, livraison, sécurité et performance. Vous gardez la maîtrise totale de votre site et de vos données.",
  category: "Marketing",
  level: "intermediate",
  minutes: 270,
  price: 22000,
  objectives: [
    "Installer WordPress et activer l'extension WooCommerce",
    "Créer des produits simples et variables",
    "Paramétrer les paiements, les taxes et la livraison",
    "Choisir des extensions utiles sans alourdir le site",
    "Sécuriser la boutique et planifier des sauvegardes",
  ],
  requirements: ["Être à l'aise avec l'outil informatique", "Disposer d'un hébergement web ou d'un environnement de test"],
  modules: [
    mod(
      "Installer et configurer WooCommerce",
      "Hébergement, installation et assistant de démarrage.",
      90,
      [
        lesson(
          "WordPress, WooCommerce et hébergement",
          `<h3>Deux briques complémentaires</h3>
<p><strong>WordPress</strong> est un système de gestion de contenu libre ; <strong>WooCommerce</strong> est une extension gratuite qui lui ajoute les fonctions de vente : panier, commande, paiement, stocks.</p>
<h3>Ce que cela implique</h3>
<p>Contrairement à une solution hébergée, vous êtes responsable de l'hébergement, des mises à jour et de la sécurité. En échange, vous contrôlez tout : le code, les données et les coûts.</p>
<h3>Bien choisir son hébergement</h3>
<ul>
<li>Serveurs proches de vos clients pour réduire le temps de chargement.</li>
<li>Certificat <strong>HTTPS</strong> inclus, indispensable pour les paiements.</li>
<li>Sauvegardes automatiques et support réactif.</li>
<li>Ressources suffisantes pour supporter les pics de visites.</li>
</ul>
<p>Un hébergement mutualisé très bon marché peut suffire pour un petit catalogue, mais devient vite un frein quand le trafic augmente.</p>`,
        ),
        lesson(
          "L'assistant de démarrage et les réglages clés",
          `<h3>Après l'activation</h3>
<p>L'assistant de configuration vous guide : adresse du magasin, secteur d'activité, types de produits, devise. Vous pouvez le refaire plus tard dans les réglages.</p>
<h3>Les pages créées automatiquement</h3>
<p>WooCommerce crée la <strong>boutique</strong>, le <strong>panier</strong>, la <strong>validation de commande</strong> et le <strong>compte client</strong>. Ne les supprimez jamais : le fonctionnement de la vente en dépend.</p>
<h3>Réglages à vérifier</h3>
<ol>
<li><strong>Devise et format des prix</strong>, par exemple le franc CFA sans décimales.</li>
<li><strong>Pays de vente et de livraison</strong>.</li>
<li><strong>Taxes</strong> : prix saisis avec ou sans taxe, selon la réglementation locale.</li>
<li><strong>E-mails de commande</strong> : personnalisez l'expéditeur et le logo.</li>
</ol>
<p>Faites une commande test avant de présenter la boutique au public.</p>`,
        ),
      ],
      [
        sc(
          "Qu'apporte WooCommerce à WordPress ?",
          ["Un hébergement gratuit", "Les fonctions de vente en ligne", "Un nom de domaine", "Des clients"],
          1,
        ),
        sc(
          "Quelle protection est indispensable pour accepter des paiements ?",
          ["Un thème sombre", "Un certificat HTTPS", "Un menu à dix entrées", "Un forum"],
          1,
        ),
        vf(
          "Les pages panier et validation de commande peuvent être supprimées sans conséquence.",
          false,
          "Le fonctionnement de la vente dépend de ces pages.",
        ),
      ],
    ),
    mod(
      "Produits, paiements et livraison",
      "Types de produits, passerelles de paiement et frais d'expédition.",
      90,
      [
        lesson(
          "Produits simples, variables et groupés",
          `<h3>Choisir le bon type</h3>
<p>WooCommerce propose plusieurs types de produits selon votre offre.</p>
<ul>
<li><strong>Produit simple</strong> : un article sans option, comme un livre.</li>
<li><strong>Produit variable</strong> : un article décliné en tailles ou couleurs, avec un stock et un prix par déclinaison.</li>
<li><strong>Produit groupé</strong> : plusieurs produits présentés ensemble, achetés séparément.</li>
<li><strong>Produit virtuel ou téléchargeable</strong> : service, e-book ou fichier, sans expédition.</li>
</ul>
<h3>Attributs et catégories</h3>
<p>Les <strong>catégories</strong> structurent le catalogue ; les <strong>attributs</strong> (couleur, taille, matière) permettent aux clients de filtrer. Soignez-les dès le début : les renommer plus tard sur des centaines de produits est fastidieux.</p>
<h3>Gestion des stocks</h3>
<p>Activez le suivi des stocks pour afficher « en rupture » automatiquement et éviter de vendre ce que vous n'avez plus.</p>`,
        ),
        lesson(
          "Passerelles de paiement et classes de livraison",
          `<h3>Les passerelles de paiement</h3>
<p>Une <strong>passerelle</strong> relie la boutique à l'organisme qui encaisse. WooCommerce propose le virement, le chèque, le paiement à la livraison et, via des extensions, la carte bancaire et les portefeuilles mobiles. Choisissez selon les habitudes de vos clients et les frais prélevés par commande.</p>
<h3>Zones et classes de livraison</h3>
<ol>
<li>Créez des <strong>zones</strong> géographiques avec leurs méthodes : tarif forfaitaire, livraison gratuite, retrait en magasin.</li>
<li>Utilisez des <strong>classes de livraison</strong> pour distinguer les produits volumineux ou fragiles et leur appliquer un supplément.</li>
</ol>
<h3>Bon réflexe</h3>
<p>Proposez au moins deux modes de paiement et deux modes de livraison : le client apprécie le choix, et une panne d'une solution ne bloque pas les ventes.</p>
<blockquote>Testez chaque passerelle en mode test avant de la passer en production.</blockquote>`,
        ),
      ],
      [
        sc(
          "Quel type de produit convient à un vêtement décliné en plusieurs tailles ?",
          ["Produit groupé", "Produit simple", "Produit variable", "Produit virtuel"],
          2,
        ),
        sc(
          "Que fait une passerelle de paiement ?",
          ["Elle relie la boutique à l'organisme qui encaisse", "Elle photographie les produits", "Elle livre les colis", "Elle rédige les descriptions"],
          0,
        ),
        mc(
          "Quels sont des produits sans expédition ?",
          ["Un e-book téléchargeable", "Un service en ligne", "Un meuble volumineux", "Un fichier de modèles"],
          [0, 1, 3],
        ),
      ],
    ),
    mod(
      "Extensions, sécurité et performance",
      "Étendre la boutique sans la fragiliser.",
      90,
      [
        lesson(
          "Choisir ses extensions avec discernement",
          `<h3>Un atout et un risque</h3>
<p>Les extensions ajoutent des fonctions : coupons avancés, avis, ventes croisées, comptabilité. Mais chaque extension ajoute du code qui ralentit le site et peut créer des failles ou des conflits.</p>
<h3>Règles de sélection</h3>
<ul>
<li>Vérifiez la <strong>date de dernière mise à jour</strong> et la compatibilité avec votre version.</li>
<li>Lisez les <strong>avis</strong> et le nombre d'installations actives.</li>
<li>Préférez une extension qui répond à un besoin réel plutôt qu'à une envie.</li>
<li>Évitez de cumuler plusieurs extensions aux fonctions proches.</li>
</ul>
<h3>Environnement de test</h3>
<p>Avant toute mise à jour importante, testez sur une copie du site (environnement de préproduction). Une mise à jour appliquée directement sur la boutique en production peut interrompre les ventes pendant des heures.</p>`,
        ),
        lesson(
          "Sécurité, sauvegardes et vitesse",
          `<h3>Protéger la boutique</h3>
<ol>
<li>Maintenir WordPress, le thème et les extensions <strong>à jour</strong>.</li>
<li>Utiliser des <strong>mots de passe longs et uniques</strong> et activer la double authentification.</li>
<li>Limiter les comptes administrateurs au strict nécessaire.</li>
<li>Installer un outil de protection contre les tentatives de connexion répétées.</li>
</ol>
<h3>Les sauvegardes</h3>
<p>Une sauvegarde utile est <strong>automatique</strong>, <strong>stockée hors du serveur</strong> et <strong>testée</strong> : une sauvegarde jamais restaurée peut se révéler inutilisable le jour où l'on en a besoin.</p>
<h3>Accélérer le site</h3>
<p>Compressez les images, activez un système de cache et supprimez les extensions inutilisées. Un site lent fait fuir les visiteurs et diminue le taux de conversion.</p>
<p>Planifiez un contrôle mensuel : mises à jour en attente, sauvegarde restaurable, temps de chargement mesuré sur mobile.</p>`,
        ),
      ],
      [
        sc(
          "Quel risque présente l'accumulation d'extensions ?",
          ["Elle diminue les failles", "Elle ralentit le site et crée des conflits possibles", "Elle augmente automatiquement les ventes", "Elle supprime le besoin de sauvegarde"],
          1,
        ),
        sc(
          "Où tester une mise à jour importante avant de l'appliquer ?",
          ["Directement en production", "Sur une copie du site", "Chez un concurrent", "Sur la page panier"],
          1,
        ),
        vf(
          "Une sauvegarde doit être stockée hors du serveur et testée.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Qui est responsable des mises à jour sur une boutique WooCommerce ?",
      ["Le transporteur", "Le propriétaire du site", "La banque", "Les clients"],
      1,
    ),
    sc(
      "Quel est l'intérêt d'un produit variable ?",
      ["Gérer un stock et un prix par déclinaison", "Supprimer les photos", "Éviter les taxes", "Accélérer la livraison"],
      0,
    ),
    mc(
      "Quels critères aident à choisir une extension ?",
      ["La date de dernière mise à jour", "Les avis des utilisateurs", "La couleur de son logo", "La compatibilité avec votre version"],
      [0, 1, 3],
    ),
    sc(
      "À quoi servent les classes de livraison ?",
      ["À classer les clients", "À appliquer des tarifs différents aux produits volumineux ou fragiles", "À choisir la devise", "À créer des coupons"],
      1,
    ),
    vf(
      "Un seul administrateur suffit souvent : limiter ces comptes renforce la sécurité.",
      true,
    ),
    sc(
      "Que faire pour accélérer une boutique lente ?",
      ["Ajouter des extensions", "Compresser les images et activer un cache", "Augmenter la taille des photos", "Supprimer le HTTPS"],
      1,
    ),
    sc(
      "Pourquoi proposer au moins deux modes de paiement ?",
      ["Pour compliquer la commande", "Pour offrir du choix et ne pas bloquer les ventes en cas de panne", "Pour augmenter les taxes", "Pour supprimer les stocks"],
      1,
    ),
    sc(
      "Quel mode convient à la vente d'un fichier téléchargeable ?",
      ["Produit virtuel ou téléchargeable", "Produit variable", "Classe de livraison fragile", "Retrait en magasin"],
      0,
    ),
  ],
};

const LOGISTIQUE: SeedCourse = {
  title: "Logistique e-commerce : stock, préparation et livraison",
  subtitle: "Livrer vite, au bon coût et sans erreur",
  description:
    "Maîtrisez la chaîne logistique d'une boutique en ligne : gestion des stocks, préparation des commandes, choix des transporteurs et livraison du dernier kilomètre. Vous apprendrez à réduire les erreurs, les délais et les coûts.",
  category: "Marketing",
  level: "intermediate",
  minutes: 240,
  price: 15000,
  objectives: [
    "Organiser un entrepôt ou un espace de stockage simple",
    "Calculer un stock de sécurité et un seuil de réapprovisionnement",
    "Structurer le processus de préparation des commandes",
    "Comparer des transporteurs selon le coût, le délai et la fiabilité",
    "Réduire les échecs de livraison au dernier kilomètre",
  ],
  requirements: ["Avoir déjà vendu, ou envisagé de vendre, des produits physiques"],
  modules: [
    mod(
      "Gérer les stocks",
      "Rangement, inventaire et réapprovisionnement.",
      80,
      [
        lesson(
          "Organiser et suivre son stock",
          `<h3>Un stock qui se retrouve</h3>
<p>Un produit introuvable est un produit invendable. Attribuez à chaque référence un <strong>code unique (SKU)</strong> et un emplacement précis : allée, étagère, niveau.</p>
<h3>Principes de rangement</h3>
<ul>
<li>Placez les produits les plus vendus près de la zone d'expédition.</li>
<li>Appliquez la règle <strong>FIFO</strong> (premier entré, premier sorti), surtout pour les produits périssables ou datés.</li>
<li>Séparez les retours et les produits défectueux du stock vendable.</li>
</ul>
<h3>L'inventaire</h3>
<p>Comptez régulièrement le stock physique et comparez-le au stock théorique du logiciel. L'<strong>inventaire tournant</strong> consiste à compter un petit groupe de références chaque semaine plutôt que tout fermer une fois par an.</p>
<p>Les écarts révèlent des vols, des erreurs de préparation ou des problèmes de saisie qu'il faut corriger à la source.</p>`,
        ),
        lesson(
          "Stock de sécurité et réapprovisionnement",
          `<h3>Éviter la rupture comme le surstock</h3>
<p>Trop peu de stock fait perdre des ventes ; trop de stock immobilise de l'argent et occupe de la place.</p>
<h3>Le seuil de commande</h3>
<p>Le <strong>point de commande</strong> indique à quel niveau de stock il faut repasser commande :</p>
<blockquote>Point de commande = ventes moyennes par jour × délai d'approvisionnement + stock de sécurité</blockquote>
<p>Exemple : 10 ventes par jour, 7 jours de délai et 20 unités de sécurité donnent un seuil de 10 × 7 + 20 = 90 unités.</p>
<h3>Le stock de sécurité</h3>
<p>Il protège contre les hausses de demande et les retards du fournisseur. Plus le fournisseur est irrégulier, plus il doit être élevé.</p>
<h3>Analyser ses références</h3>
<p>Une petite part des produits réalise l'essentiel du chiffre d'affaires. Surveillez-les en priorité et soldez les références qui ne tournent plus.</p>`,
        ),
      ],
      [
        sc(
          "Que signifie la règle FIFO ?",
          ["Premier entré, premier sorti", "Dernier entré, premier sorti", "Fournisseur, inventaire, facture, offre", "Fabriquer sur commande"],
          0,
        ),
        sc(
          "Avec 10 ventes par jour, 7 jours de délai et 20 unités de sécurité, quel est le point de commande ?",
          ["70 unités", "27 unités", "90 unités", "200 unités"],
          2,
          "10 × 7 + 20 = 90.",
        ),
        vf(
          "Un stock de sécurité plus élevé est utile si le fournisseur est irrégulier.",
          true,
        ),
      ],
    ),
    mod(
      "Préparer et expédier",
      "Picking, emballage et choix du transporteur.",
      80,
      [
        lesson(
          "Du clic au colis : la préparation de commande",
          `<h3>Un processus en quatre étapes</h3>
<ol>
<li><strong>Réception</strong> de la commande validée et paiement confirmé.</li>
<li><strong>Picking</strong> : prélever les articles dans le stock.</li>
<li><strong>Contrôle</strong> : vérifier références, quantités et état des produits.</li>
<li><strong>Emballage et étiquetage</strong> : protéger, joindre le bon de livraison et coller l'étiquette du transporteur.</li>
</ol>
<h3>Réduire les erreurs</h3>
<p>Le scan des codes-barres lors du picking ou du contrôle divise fortement les erreurs. Sans scanner, une liste de préparation triée par emplacement évite les allers-retours inutiles.</p>
<h3>L'emballage</h3>
<p>Un emballage adapté protège le produit, limite les casses et coûte moins cher à expédier : un carton surdimensionné augmente le poids volumétrique facturé. Soignez aussi l'ouverture : un bel emballage renforce l'image de la marque.</p>
<p>Fixez un objectif : expédier les commandes reçues avant midi le jour même.</p>`,
        ),
        lesson(
          "Choisir son transporteur",
          `<h3>Quatre critères à comparer</h3>
<ul>
<li><strong>Le coût</strong> selon le poids, le volume et la destination.</li>
<li><strong>Le délai</strong> annoncé et réellement constaté.</li>
<li><strong>La fiabilité</strong> : taux de colis perdus ou abîmés.</li>
<li><strong>Le suivi</strong> : un numéro de suivi permet de rassurer le client et de réduire les demandes au service client.</li>
</ul>
<h3>Plusieurs transporteurs, plusieurs usages</h3>
<p>Un transporteur national fiable pour la majorité des colis, un coursier local pour la livraison rapide en ville et des points relais pour réduire les coûts : combiner les solutions est courant.</p>
<h3>Négocier et contrôler</h3>
<p>Dès que vos volumes augmentent, demandez une grille tarifaire négociée. Suivez chaque mois le taux de livraison à l'heure, les litiges et le coût moyen par colis pour comparer objectivement.</p>
<p>Précisez dans le contrat les conditions d'indemnisation en cas de perte ou de casse.</p>`,
        ),
      ],
      [
        sc(
          "Quelle étape consiste à prélever les articles dans le stock ?",
          ["Le picking", "Le routage", "L'inventaire annuel", "Le retour"],
          0,
        ),
        sc(
          "Pourquoi éviter un carton surdimensionné ?",
          ["Il est interdit", "Il augmente le poids volumétrique facturé", "Il réduit le stock", "Il retarde le paiement"],
          1,
        ),
        mc(
          "Quels critères comparer entre transporteurs ?",
          ["Le coût", "Le délai constaté", "La couleur du camion", "La fiabilité"],
          [0, 1, 3],
        ),
      ],
    ),
    mod(
      "Le dernier kilomètre et les retours",
      "Livrer avec succès et gérer les retours logistiques.",
      80,
      [
        lesson(
          "Réussir la livraison du dernier kilomètre",
          `<h3>L'étape la plus coûteuse</h3>
<p>Le <strong>dernier kilomètre</strong> est le trajet entre le dernier centre de tri et le client. C'est souvent la part la plus chère et la plus risquée de la livraison.</p>
<h3>Causes d'échec fréquentes</h3>
<ul>
<li>Adresse incomplète ou imprécise.</li>
<li>Client absent ou injoignable.</li>
<li>Créneau de livraison inadapté.</li>
</ul>
<h3>Solutions concrètes</h3>
<ol>
<li>Demander à la commande un <strong>numéro de téléphone</strong> et des indications de repérage.</li>
<li>Envoyer des <strong>notifications</strong> au moment de l'expédition et le jour de la livraison.</li>
<li>Proposer des alternatives : point relais, retrait en magasin, consigne.</li>
<li>Laisser le client choisir un créneau quand c'est possible.</li>
</ol>
<p>Dans les villes où les adresses sont peu normalisées, un repère connu et une localisation partagée sur téléphone font gagner beaucoup de temps.</p>`,
        ),
        lesson(
          "La logistique des retours",
          `<h3>Les retours font partie du métier</h3>
<p>Selon les secteurs, une part notable des commandes revient, en particulier dans la mode. Un retour mal géré coûte deux fois : transport et perte de valeur du produit.</p>
<h3>Un circuit clair</h3>
<ol>
<li>Le client déclare le retour et reçoit une <strong>autorisation</strong> avec les consignes.</li>
<li>Le colis est réceptionné et <strong>inspecté</strong>.</li>
<li>Le produit est classé : <strong>remis en vente</strong>, reconditionné, déclassé ou détruit.</li>
<li>Le <strong>remboursement ou l'échange</strong> est déclenché rapidement.</li>
</ol>
<h3>Réduire le volume de retours</h3>
<p>Des guides de tailles précis, des photos fidèles et des descriptions complètes limitent les retours liés à une mauvaise information. Analysez les motifs de retour : ils indiquent quels produits ou quelles fiches corriger.</p>`,
        ),
      ],
      [
        sc(
          "Qu'appelle-t-on le dernier kilomètre ?",
          ["Le trajet du fournisseur à l'usine", "Le trajet entre le dernier centre de tri et le client", "Le trajet du client à la banque", "La distance entre deux entrepôts"],
          1,
        ),
        sc(
          "Quelle action réduit les échecs de livraison ?",
          ["Supprimer le numéro de téléphone", "Envoyer des notifications au client", "Cacher le suivi", "Changer l'adresse"],
          1,
        ),
        vf(
          "Analyser les motifs de retour aide à corriger les fiches produits.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "À quoi sert un code SKU ?",
      ["À identifier de façon unique chaque référence", "À payer le transporteur", "À calculer les taxes", "À envoyer des e-mails"],
      0,
    ),
    sc(
      "Pourquoi placer les produits les plus vendus près de la zone d'expédition ?",
      ["Pour gagner du temps de préparation", "Pour les cacher", "Pour augmenter les prix", "Pour éviter l'inventaire"],
      0,
    ),
    sc(
      "Quel est l'effet d'un surstock ?",
      ["Il immobilise de l'argent et de la place", "Il supprime les ruptures de façon gratuite", "Il augmente la fiabilité du transporteur", "Il réduit les retours"],
      0,
    ),
    mc(
      "Quelles étapes font partie de la préparation de commande ?",
      ["Le picking", "Le contrôle", "La négociation de loyer", "L'étiquetage"],
      [0, 1, 3],
    ),
    vf(
      "Un numéro de suivi réduit les demandes adressées au service client.",
      true,
    ),
    sc(
      "Combien vaut le point de commande avec 5 ventes par jour, 10 jours de délai et 15 unités de sécurité ?",
      ["50 unités", "65 unités", "30 unités", "150 unités"],
      1,
      "5 × 10 + 15 = 65.",
    ),
    sc(
      "Que faire d'un produit retourné en parfait état ?",
      ["Le détruire", "Le remettre en vente après inspection", "L'envoyer au fournisseur sans contrôle", "L'ignorer"],
      1,
    ),
    sc(
      "Quelle alternative réduit le risque de client absent ?",
      ["Le point relais ou le retrait en magasin", "La suppression du suivi", "Le doublement des frais", "L'abandon de la livraison"],
      0,
    ),
  ],
};

const MARKETPLACES: SeedCourse = {
  title: "Vendre sur les marketplaces",
  subtitle: "Gagner en visibilité en s'appuyant sur les grandes places de marché",
  description:
    "Découvrez comment fonctionnent les places de marché, comment choisir celles qui conviennent à vos produits et comment optimiser vos annonces. Vous apprendrez aussi à calculer vos marges après commissions et à gérer votre réputation de vendeur.",
  category: "Marketing",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Expliquer le fonctionnement d'une place de marché",
    "Choisir les marketplaces adaptées à son offre",
    "Optimiser un titre, des photos et une description d'annonce",
    "Calculer sa marge nette après commissions et frais",
    "Protéger sa réputation de vendeur",
  ],
  requirements: ["Disposer de produits ou d'un service à vendre"],
  modules: [
    mod(
      "Comprendre les marketplaces",
      "Principe, avantages et limites des places de marché.",
      50,
      [
        lesson(
          "Comment fonctionne une place de marché",
          `<h3>Un centre commercial virtuel</h3>
<p>Une <strong>marketplace</strong> met en relation de nombreux vendeurs indépendants et des acheteurs. Elle fournit l'audience, la page produit, le paiement sécurisé et souvent un service de livraison. En échange, elle prélève une <strong>commission</strong> sur chaque vente, parfois complétée par un abonnement.</p>
<h3>Avantages</h3>
<ul>
<li>Accès immédiat à une large audience déjà habituée à acheter.</li>
<li>Confiance du client envers la plateforme.</li>
<li>Peu d'investissement technique de départ.</li>
</ul>
<h3>Limites</h3>
<ul>
<li>Commissions qui réduisent la marge.</li>
<li>Concurrence directe sur le prix, parfois avec le même produit.</li>
<li>Dépendance aux règles de la plateforme : elle peut les changer ou suspendre un compte.</li>
<li>Données clients limitées : vous ne possédez pas la relation.</li>
</ul>
<p>La marketplace est un canal de plus, pas un remplacement de votre propre site.</p>`,
        ),
        lesson(
          "Choisir les bonnes places de marché",
          `<h3>Généralistes ou spécialisées</h3>
<p>Les marketplaces <strong>généralistes</strong> offrent un trafic massif mais une concurrence forte. Les marketplaces <strong>spécialisées</strong> (artisanat, mode, produits agricoles, électronique) ont moins de visiteurs mais plus qualifiés.</p>
<h3>Grille de choix</h3>
<ol>
<li><strong>Audience</strong> : vos clients cibles y achètent-ils déjà ?</li>
<li><strong>Commissions et frais</strong> : commission par catégorie, frais de paiement, frais d'abonnement.</li>
<li><strong>Logistique</strong> : livrez-vous vous-même ou la plateforme gère-t-elle l'expédition ?</li>
<li><strong>Zones couvertes</strong> : la plateforme dessert-elle vos régions ?</li>
<li><strong>Règles</strong> : exigences sur les délais, retours et qualité.</li>
</ol>
<h3>Commencer petit</h3>
<p>Testez une ou deux plateformes avec quelques produits phares avant d'étendre. Mesurez ventes, marge et temps passé.</p>
<p>Notez vos résultats dans un tableau simple : ventes, commissions payées, retours et heures consacrées. Ces chiffres guident la décision de continuer ou d'arrêter.</p>`,
        ),
      ],
      [
        sc(
          "Comment une marketplace se rémunère-t-elle généralement ?",
          ["Par une commission sur les ventes", "Par un impôt prélevé sur les clients", "Par la revente des stocks", "Par la livraison gratuite"],
          0,
        ),
        mc(
          "Quels sont des inconvénients d'une marketplace ?",
          ["Des commissions", "Une dépendance aux règles de la plateforme", "Un accès à une audience", "Une concurrence directe sur le prix"],
          [0, 1, 3],
        ),
        vf(
          "Une marketplace spécialisée a souvent moins de visiteurs mais plus qualifiés.",
          true,
        ),
      ],
    ),
    mod(
      "Optimiser ses annonces",
      "Titres, visuels, descriptions et prix.",
      50,
      [
        lesson(
          "Des annonces qui se démarquent",
          `<h3>Le titre</h3>
<p>Il doit contenir les mots que l'acheteur tape dans la barre de recherche : produit, marque, caractéristique principale, taille ou quantité. Évitez les majuscules abusives et les mots creux comme « super » ou « promo ».</p>
<h3>Les photos</h3>
<ul>
<li>Fond blanc ou neutre pour l'image principale.</li>
<li>Plusieurs angles, des détails et une image en situation.</li>
<li>Bonne lumière, sans reflets, avec un produit net.</li>
</ul>
<h3>La description</h3>
<p>Commencez par l'essentiel : usage, matière, dimensions, contenu du colis, garantie. Utilisez des listes à puces pour la lecture rapide.</p>
<h3>Le prix</h3>
<p>Comparez avec les offres équivalentes, mais ne vous alignez pas aveuglément sur le moins cher : la fiabilité, le délai et les avis comptent autant. Respectez toujours les règles de la plateforme sur les images et les mentions interdites.</p>`,
        ),
        lesson(
          "Calculer sa marge réelle",
          `<h3>Le prix affiché n'est pas votre gain</h3>
<p>Avant de fixer un prix, déduisez tous les coûts liés à la vente :</p>
<ul>
<li>le coût d'achat ou de production du produit ;</li>
<li>la commission de la plateforme ;</li>
<li>les frais de paiement ;</li>
<li>l'emballage et la livraison ;</li>
<li>les retours et remboursements prévisibles ;</li>
<li>la publicité éventuelle sur la plateforme.</li>
</ul>
<h3>Exemple</h3>
<p>Un article vendu 10 000 XOF avec une commission de 12 % laisse 8 800 XOF. Si le coût d'achat est 5 000 XOF et la livraison 1 500 XOF, la marge nette est de 8 800 - 5 000 - 1 500 = 2 300 XOF, soit 23 % du prix de vente.</p>
<blockquote>Une vente sans marge n'est pas une vente : c'est du chiffre d'affaires qui coûte de l'argent.</blockquote>`,
        ),
      ],
      [
        sc(
          "Que doit contenir en priorité le titre d'une annonce ?",
          ["Des mots creux comme « super »", "Les mots que l'acheteur recherche", "Uniquement le nom du vendeur", "Une longue histoire"],
          1,
        ),
        sc(
          "Un article vendu 10 000 XOF avec 12 % de commission rapporte combien avant autres coûts ?",
          ["8 800 XOF", "9 880 XOF", "1 200 XOF", "12 000 XOF"],
          0,
          "10 000 - 1 200 = 8 800.",
        ),
        vf(
          "Il faut toujours s'aligner sur le prix le plus bas de la plateforme.",
          false,
          "La fiabilité, le délai et les avis comptent aussi.",
        ),
      ],
    ),
    mod(
      "Réputation et croissance",
      "Avis, performance du vendeur et diversification.",
      50,
      [
        lesson(
          "Protéger sa note de vendeur",
          `<h3>La réputation conditionne la visibilité</h3>
<p>Les algorithmes de nombreuses plateformes favorisent les vendeurs bien notés, qui expédient vite et ont peu de litiges. Une mauvaise série d'avis peut faire chuter vos ventes ou entraîner une suspension.</p>
<h3>Les indicateurs surveillés</h3>
<ul>
<li>Taux d'expédition dans les délais.</li>
<li>Taux d'annulation par le vendeur.</li>
<li>Taux de litiges et de retours.</li>
<li>Note moyenne et rapidité de réponse aux messages.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Ne vendez que ce que vous avez réellement en stock.</li>
<li>Annoncez des délais réalistes, plutôt que flatteurs.</li>
<li>Répondez aux messages rapidement et poliment.</li>
<li>Traitez un avis négatif en proposant une solution publique et courtoise.</li>
</ol>
<p>Consultez vos indicateurs chaque semaine : un seul retard ou une seule annulation peut suffire à faire reculer votre visibilité dans les résultats.</p>`,
        ),
        lesson(
          "Au-delà de la marketplace : bâtir son propre canal",
          `<h3>Ne pas mettre tous ses œufs dans le même panier</h3>
<p>Une marketplace peut modifier ses commissions ou ses règles du jour au lendemain. Pour réduire cette dépendance, construisez progressivement votre propre canal.</p>
<h3>Comment faire</h3>
<ul>
<li>Créez votre <strong>boutique en ligne</strong> et vos comptes sur les réseaux sociaux.</li>
<li>Glissez dans le colis une carte de remerciement avec vos coordonnées, dans le respect des règles de la plateforme qui interdisent souvent de détourner la clientèle.</li>
<li>Constituez une liste de contacts auprès des clients directs, avec leur accord.</li>
</ul>
<h3>Le bon équilibre</h3>
<p>Utilisez la marketplace pour acquérir de la visibilité et tester des produits, puis orientez les clients fidèles vers vos propres canaux, où la marge est meilleure et où vous maîtrisez la relation.</p>
<p>Mesurez chaque trimestre la part de vos ventes réalisée hors plateforme : c'est un bon indicateur de votre indépendance commerciale.</p>`,
        ),
      ],
      [
        sc(
          "Quel indicateur est souvent surveillé par les plateformes ?",
          ["Le taux d'expédition dans les délais", "La couleur du logo", "Le nombre de pages du site", "Le prix du loyer"],
          0,
        ),
        sc(
          "Quelle attitude face à un avis négatif est recommandée ?",
          ["L'ignorer", "Répondre avec une solution courtoise", "Insulter l'acheteur", "Supprimer le produit"],
          1,
        ),
        vf(
          "Dépendre d'une seule marketplace ne présente aucun risque.",
          false,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Qu'apporte principalement une marketplace à un petit vendeur ?",
      ["Un accès rapide à une audience", "La propriété des données clients", "L'absence de concurrence", "Un salaire fixe"],
      0,
    ),
    sc(
      "Quelle marketplace attire un public plus ciblé ?",
      ["Une marketplace spécialisée", "Une marketplace qui ne vend rien", "Une marketplace sans acheteurs", "Aucune"],
      0,
    ),
    mc(
      "Quels critères entrent dans le choix d'une plateforme ?",
      ["L'audience", "Les commissions", "La couleur du site", "Les zones couvertes"],
      [0, 1, 3],
    ),
    sc(
      "Un article à 20 000 XOF avec 10 % de commission, 9 000 XOF de coût d'achat et 2 000 XOF de livraison laisse quelle marge nette ?",
      ["7 000 XOF", "9 000 XOF", "11 000 XOF", "2 000 XOF"],
      0,
      "20 000 - 2 000 - 9 000 - 2 000 = 7 000.",
    ),
    vf(
      "Vendre un article non disponible en stock peut dégrader sa réputation de vendeur.",
      true,
    ),
    sc(
      "Que contient idéalement la photo principale d'une annonce ?",
      ["Un produit net sur fond neutre", "Un texte promotionnel couvrant l'image", "Un paysage sans produit", "Une photo floue"],
      0,
    ),
    sc(
      "Pourquoi construire son propre canal de vente ?",
      ["Pour réduire la dépendance à la plateforme", "Pour payer plus de commissions", "Pour supprimer les clients", "Pour éviter de vendre"],
      0,
    ),
    sc(
      "Quelle pratique est recommandée pour les délais de livraison ?",
      ["Annoncer des délais réalistes", "Annoncer les délais les plus courts possible même irréalistes", "Ne rien annoncer", "Les changer chaque jour"],
      0,
    ),
  ],
};

const DROPSHIPPING: SeedCourse = {
  title: "Dropshipping : modèle, risques et rentabilité",
  subtitle: "Vendre sans stock, mais pas sans méthode",
  description:
    "Comprenez le fonctionnement réel du dropshipping, ses avantages et ses pièges. Vous apprendrez à sélectionner produits et fournisseurs, à calculer la rentabilité et à protéger la relation avec vos clients.",
  category: "Marketing",
  level: "beginner",
  minutes: 160,
  price: 12000,
  compareAtPrice: 18000,
  objectives: [
    "Décrire le circuit d'une commande en dropshipping",
    "Évaluer les avantages et les risques du modèle",
    "Sélectionner un produit et un fournisseur fiables",
    "Calculer le coût d'acquisition et la marge nette par commande",
    "Gérer les délais, les retours et la communication client",
  ],
  requirements: ["Notions de base du commerce en ligne"],
  modules: [
    mod(
      "Comprendre le modèle",
      "Fonctionnement, avantages et limites.",
      55,
      [
        lesson(
          "Le circuit d'une commande en dropshipping",
          `<h3>Vendre sans détenir de stock</h3>
<p>En <strong>dropshipping</strong>, le vendeur présente des produits sur sa boutique mais ne les stocke pas. Lorsqu'un client commande, le vendeur transmet la commande à un fournisseur qui expédie directement au client.</p>
<h3>Le circuit</h3>
<ol>
<li>Le client commande et paie au prix de la boutique.</li>
<li>Le vendeur règle le fournisseur au prix de gros.</li>
<li>Le fournisseur prépare et expédie le colis.</li>
<li>Le vendeur conserve la différence, moins ses frais.</li>
</ol>
<h3>Avantages</h3>
<ul>
<li>Faible investissement de départ : pas de stock à acheter.</li>
<li>Large catalogue testable rapidement.</li>
<li>Gestion de l'entreprise depuis n'importe où.</li>
</ul>
<h3>Limites</h3>
<p>Marges souvent faibles, délais de livraison parfois longs, peu de contrôle sur la qualité et l'emballage, et un service client qui reste votre responsabilité même quand l'erreur vient du fournisseur.</p>`,
        ),
        lesson(
          "Sélectionner produits et fournisseurs",
          `<h3>Choisir un produit</h3>
<p>Les meilleurs candidats résolvent un problème précis, ne sont pas disponibles partout et permettent une marge suffisante pour couvrir publicité et retours. Évitez les produits fragiles, réglementés ou de marque protégée : vendre des contrefaçons est illégal.</p>
<h3>Évaluer un fournisseur</h3>
<ul>
<li><strong>Commandez un échantillon</strong> pour juger la qualité et mesurer le délai réel.</li>
<li>Testez la rapidité et la clarté de ses réponses.</li>
<li>Vérifiez sa politique de retour et de remplacement.</li>
<li>Demandez si les colis peuvent être envoyés sans mention de prix ni de coordonnées d'un tiers.</li>
</ul>
<h3>Prévoir un plan B</h3>
<p>Dépendre d'un unique fournisseur est risqué : une rupture de stock ou un retard bloque toute votre activité. Identifiez dès le départ une alternative pour vos produits principaux.</p>`,
        ),
      ],
      [
        sc(
          "Qui expédie le colis au client final en dropshipping ?",
          ["Le vendeur depuis son salon", "Le fournisseur", "La banque", "Le client lui-même"],
          1,
        ),
        sc(
          "Quel est l'avantage principal du dropshipping ?",
          ["Un faible investissement de départ", "Des marges toujours élevées", "Une qualité garantie", "Aucune responsabilité"],
          0,
        ),
        vf(
          "Vendre des contrefaçons est autorisé tant que le prix est bas.",
          false,
          "C'est illégal.",
        ),
      ],
    ),
    mod(
      "Rentabilité et acquisition",
      "Calculer ses marges et son coût d'acquisition.",
      55,
      [
        lesson(
          "Calculer la marge d'une commande",
          `<h3>Tous les coûts comptent</h3>
<p>La marge brute (prix de vente moins prix fournisseur) est trompeuse. La marge nette soustrait aussi :</p>
<ul>
<li>les frais de paiement ;</li>
<li>les frais de livraison s'ils ne sont pas inclus ;</li>
<li>le coût de la publicité ;</li>
<li>les remboursements et retours ;</li>
<li>l'abonnement à la plateforme et aux outils.</li>
</ul>
<h3>Exemple</h3>
<p>Un produit vendu 15 000 XOF, acheté 8 000 XOF au fournisseur, avec 700 XOF de frais de paiement et 4 000 XOF de publicité par vente : 15 000 - 8 000 - 700 - 4 000 = 2 300 XOF de marge nette.</p>
<h3>Le seuil de rentabilité publicitaire</h3>
<p>Le <strong>coût d'acquisition client</strong> (CAC) ne doit jamais dépasser la marge disponible avant publicité. Ici, la marge avant publicité est de 6 300 XOF : dépenser plus de 6 300 XOF pour obtenir une vente fait perdre de l'argent.</p>`,
        ),
        lesson(
          "Trouver ses premiers clients",
          `<h3>Attirer sans se ruiner</h3>
<p>La publicité payante sur les réseaux sociaux est la voie la plus courante, mais elle demande des tests : plusieurs visuels, plusieurs cibles, un petit budget par test.</p>
<h3>Méthode</h3>
<ol>
<li>Définir un <strong>client cible</strong> précis.</li>
<li>Créer de courtes vidéos ou photos montrant le produit en action.</li>
<li>Lancer plusieurs variantes avec un budget limité.</li>
<li>Couper ce qui ne convertit pas, renforcer ce qui fonctionne.</li>
</ol>
<h3>Construire une audience propre</h3>
<p>Collectez des adresses e-mail ou des contacts de messagerie avec l'accord du client. Une liste vous permet de relancer sans payer à chaque fois.</p>
<h3>Rassurer</h3>
<p>Une boutique anonyme inspire peu confiance : affichez une adresse de contact, des conditions claires et des avis authentiques.</p>`,
        ),
      ],
      [
        sc(
          "Un produit vendu 15 000 XOF, acheté 8 000 XOF, avec 700 XOF de frais et 4 000 XOF de publicité, laisse quelle marge nette ?",
          ["7 000 XOF", "2 300 XOF", "3 000 XOF", "11 000 XOF"],
          1,
          "15 000 - 8 000 - 700 - 4 000 = 2 300.",
        ),
        sc(
          "Que mesure le CAC ?",
          ["Le coût d'acquisition d'un client", "Le coût d'achat des cartons", "Le chiffre d'affaires du client", "Les charges annuelles"],
          0,
        ),
        vf(
          "Dépenser plus en publicité que la marge disponible pour une vente fait perdre de l'argent.",
          true,
        ),
      ],
    ),
    mod(
      "Relation client et risques",
      "Délais, litiges et protection de l'activité.",
      50,
      [
        lesson(
          "Gérer les délais et la communication",
          `<h3>Le point faible du modèle</h3>
<p>Les délais d'expédition depuis des fournisseurs lointains peuvent atteindre plusieurs semaines. Un client qui n'a pas été prévenu s'impatiente, ouvre un litige et laisse un avis négatif.</p>
<h3>Règles d'or</h3>
<ul>
<li>Affichez <strong>honnêtement</strong> le délai de livraison sur la fiche produit et au panier.</li>
<li>Envoyez automatiquement la confirmation, l'expédition et le numéro de suivi.</li>
<li>Répondez aux messages dans les 24 heures.</li>
<li>Prévenez proactivement en cas de retard.</li>
</ul>
<h3>Raccourcir les délais</h3>
<p>Choisissez des fournisseurs situés dans la zone de livraison de vos clients, ou qui disposent d'un entrepôt local. Un délai plus court justifie un prix plus élevé.</p>
<p>Même si le fournisseur est responsable de l'erreur, c'est votre boutique que le client tient pour responsable : traitez le problème en priorité.</p>`,
        ),
        lesson(
          "Retours, litiges et aspects légaux",
          `<h3>Prévoir les retours</h3>
<p>Négociez avec le fournisseur une politique claire de remplacement ou de remboursement en cas de produit défectueux ou non conforme. Sans accord écrit, c'est vous qui supportez la perte.</p>
<h3>Aspects légaux à ne pas négliger</h3>
<ol>
<li><strong>Immatriculer</strong> l'activité selon la réglementation locale.</li>
<li>Respecter les règles de <strong>protection du consommateur</strong> : information claire, droit de retour selon la loi applicable.</li>
<li>Déclarer ses revenus et, selon le cas, la <strong>taxe</strong> sur les ventes.</li>
<li>Vérifier les règles d'importation et de douane pour les produits expédiés depuis l'étranger.</li>
</ol>
<h3>Réduire les risques</h3>
<p>Limitez les achats publicitaires avant d'avoir validé le produit, gardez une trésorerie de secours et diversifiez les fournisseurs et les produits.</p>
<blockquote>Le dropshipping est un métier de commerçant, pas un raccourci pour gagner de l'argent sans effort.</blockquote>`,
        ),
      ],
      [
        sc(
          "Que faut-il afficher sur la fiche produit concernant la livraison ?",
          ["Un délai honnête", "Un délai deux fois plus court que la réalité", "Aucune information", "Le nom du fournisseur"],
          0,
        ),
        sc(
          "Qui le client tient-il généralement pour responsable d'une erreur du fournisseur ?",
          ["La boutique où il a acheté", "Le transporteur uniquement", "La banque", "Personne"],
          0,
        ),
        mc(
          "Quelles démarches légales sont à prévoir ?",
          ["Immatriculer l'activité", "Déclarer ses revenus", "Ignorer les douanes", "Respecter la protection du consommateur"],
          [0, 1, 3],
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Dans quel cas la marge brute est-elle trompeuse ?",
      ["Quand elle ne déduit ni publicité, ni frais, ni retours", "Quand elle est calculée en XOF", "Quand le produit est livré", "Jamais"],
      0,
    ),
    sc(
      "Quel est un inconvénient du dropshipping ?",
      ["Peu de contrôle sur la qualité et l'emballage", "Un stock énorme à financer", "L'obligation d'avoir un entrepôt", "L'absence de clients"],
      0,
    ),
    mc(
      "Que vérifier chez un fournisseur ?",
      ["La qualité via un échantillon", "Sa politique de retour", "Son nom de famille", "Sa réactivité"],
      [0, 1, 3],
    ),
    sc(
      "Pourquoi avoir un second fournisseur ?",
      ["Pour limiter le risque de rupture ou de retard", "Pour doubler le prix", "Pour éviter les clients", "Pour supprimer la publicité"],
      0,
    ),
    vf(
      "Un test publicitaire à petit budget permet d'identifier ce qui convertit.",
      true,
    ),
    sc(
      "Quelle marge avant publicité avec un prix de 20 000 XOF, un achat à 11 000 XOF et 1 000 XOF de frais ?",
      ["8 000 XOF", "9 000 XOF", "10 000 XOF", "31 000 XOF"],
      0,
      "20 000 - 11 000 - 1 000 = 8 000.",
    ),
    sc(
      "Quelle bonne pratique réduit les litiges liés aux délais ?",
      ["Envoyer le numéro de suivi automatiquement", "Ne pas répondre aux messages", "Cacher le délai", "Supprimer la confirmation"],
      0,
    ),
    sc(
      "Que peut-on constituer pour relancer des clients sans payer à chaque fois ?",
      ["Une liste de contacts avec leur accord", "Une base de données achetée sans accord", "Un faux avis", "Un second site identique"],
      0,
    ),
  ],
};

const PAIEMENT: SeedCourse = {
  title: "Paiement en ligne et lutte contre la fraude",
  subtitle: "Encaisser en sécurité et limiter les impayés et les rétrofacturations",
  description:
    "Comprenez les moyens de paiement en ligne, leur fonctionnement et leurs coûts, puis apprenez à sécuriser vos encaissements. Vous verrez comment repérer les commandes suspectes et réagir à une contestation de paiement.",
  category: "Marketing",
  level: "intermediate",
  minutes: 220,
  price: 25000,
  objectives: [
    "Comparer les moyens de paiement en ligne : carte, portefeuille mobile, virement",
    "Expliquer le rôle d'une passerelle et d'un prestataire de paiement",
    "Optimiser l'étape de paiement pour réduire les abandons",
    "Identifier les signaux d'une commande frauduleuse",
    "Répondre à une contestation de paiement avec les bonnes preuves",
  ],
  requirements: ["Connaître le fonctionnement d'une boutique en ligne"],
  modules: [
    mod(
      "Les moyens de paiement",
      "Panorama, acteurs et coûts.",
      75,
      [
        lesson(
          "Cartes, portefeuilles mobiles et autres solutions",
          `<h3>Un paysage varié</h3>
<p>Les habitudes de paiement diffèrent beaucoup d'un pays à l'autre. Dans de nombreux marchés d'Afrique de l'Ouest, les portefeuilles mobiles sont plus utilisés que la carte bancaire.</p>
<h3>Les principales solutions</h3>
<ul>
<li><strong>La carte bancaire</strong> : pratique et familière aux acheteurs internationaux, avec des frais de commission.</li>
<li><strong>Le portefeuille mobile</strong> : paiement depuis un compte lié au numéro de téléphone, très répandu localement.</li>
<li><strong>Le virement</strong> : peu coûteux mais plus lent et sans automatisation.</li>
<li><strong>Le paiement à la livraison</strong> : rassurant pour le client mais source de refus de colis et de frais de retour pour le vendeur.</li>
</ul>
<h3>Que choisir ?</h3>
<p>Interrogez vos clients : proposer le moyen qu'ils utilisent déjà est l'un des leviers de conversion les plus puissants. Un moyen de paiement absent signifie une vente perdue.</p>`,
        ),
        lesson(
          "Passerelles, prestataires et frais",
          `<h3>Qui fait quoi ?</h3>
<p>Un <strong>prestataire de services de paiement</strong> (PSP) encaisse l'argent pour votre compte et le reverse sur votre compte. Une <strong>passerelle de paiement</strong> est l'interface technique qui transmet de façon sécurisée les données entre votre boutique et le prestataire.</p>
<h3>Les frais à comparer</h3>
<ol>
<li>Un <strong>pourcentage</strong> du montant de chaque transaction.</li>
<li>Parfois des <strong>frais fixes</strong> par transaction.</li>
<li>Des <strong>frais d'abonnement</strong> ou d'ouverture.</li>
<li>Des <strong>frais de retrait</strong> ou de conversion de devise.</li>
</ol>
<h3>Autres critères</h3>
<p>Le délai de versement des fonds, les pays couverts, la qualité de la documentation technique et la compatibilité avec votre plateforme comptent autant que le tarif.</p>
<blockquote>Un taux légèrement plus bas ne compense pas un versement tardif ou des comptes bloqués sans préavis.</blockquote>`,
        ),
      ],
      [
        sc(
          "Quel est le rôle d'un prestataire de paiement ?",
          ["Encaisser pour le compte du vendeur", "Fabriquer les produits", "Photographier les articles", "Livrer le colis"],
          0,
        ),
        sc(
          "Quel inconvénient a le paiement à la livraison pour le vendeur ?",
          ["Il est trop rapide", "Il peut provoquer des refus de colis", "Il supprime les ventes", "Il coûte toujours plus cher que la carte"],
          1,
        ),
        vf(
          "Proposer le moyen de paiement déjà utilisé par les clients favorise la conversion.",
          true,
        ),
      ],
    ),
    mod(
      "Optimiser et sécuriser le paiement",
      "Réduire les abandons et protéger les données.",
      70,
      [
        lesson(
          "Un paiement fluide et rassurant",
          `<h3>Chaque étape en trop fait perdre des clients</h3>
<p>Beaucoup de paniers sont abandonnés à l'étape du paiement. Les causes fréquentes sont les frais cachés, un formulaire trop long, l'obligation de créer un compte et le manque de confiance.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Proposer la <strong>commande en tant qu'invité</strong>.</li>
<li>Limiter les champs aux informations strictement nécessaires.</li>
<li>Afficher le <strong>total complet</strong> (livraison et taxes comprises) dès le panier.</li>
<li>Afficher les logos des moyens de paiement acceptés et le cadenas de sécurité.</li>
<li>Prévoir un affichage soigné sur téléphone.</li>
</ul>
<h3>Rassurer</h3>
<p>Un lien visible vers les conditions de retour, un numéro de contact et des avis clients réduisent le doute au moment de payer. Mesurez le taux d'abandon à chaque étape pour savoir où agir.</p>`,
        ),
        lesson(
          "Sécurité des données de paiement",
          `<h3>Ce que vous ne devez jamais faire</h3>
<p>Ne stockez jamais vous-même les numéros de carte complets ni les codes de sécurité. Ce sont des données sensibles soumises à une norme internationale, <strong>PCI DSS</strong>, très exigeante.</p>
<h3>Comment rester dans les clous</h3>
<ol>
<li>Utiliser une <strong>page de paiement hébergée</strong> par le prestataire ou des champs sécurisés intégrés : les données ne transitent pas par votre serveur.</li>
<li>Servir toute la boutique en <strong>HTTPS</strong>.</li>
<li>Utiliser l'<strong>authentification forte</strong> lorsqu'elle est proposée, comme la validation par code envoyé au client.</li>
<li>Protéger les accès administrateur par double authentification.</li>
</ol>
<h3>Pourquoi c'est important</h3>
<p>Une fuite de données détruit la confiance, peut entraîner des sanctions et des amendes, et coûte cher à réparer.</p>`,
        ),
      ],
      [
        mc(
          "Quelles pratiques réduisent l'abandon au paiement ?",
          ["Commande en tant qu'invité", "Total complet affiché dès le panier", "Formulaire très long", "Logos des moyens de paiement visibles"],
          [0, 1, 3],
        ),
        sc(
          "Que signifie PCI DSS ?",
          ["Une norme de sécurité des données de cartes", "Un transporteur", "Un réseau social", "Un type de carte cadeau"],
          0,
        ),
        vf(
          "Un commerçant peut stocker librement les codes de sécurité des cartes de ses clients.",
          false,
          "C'est interdit et dangereux.",
        ),
      ],
    ),
    mod(
      "Prévenir la fraude et gérer les litiges",
      "Repérer les commandes suspectes et répondre aux contestations.",
      75,
      [
        lesson(
          "Repérer les signaux de fraude",
          `<h3>Des commandes à examiner</h3>
<p>La fraude consiste généralement à payer avec des moyens volés ou à contester un achat légitime. Certains signaux doivent déclencher un contrôle manuel.</p>
<h3>Les signaux d'alerte</h3>
<ul>
<li>Adresse de facturation différente de l'adresse de livraison, surtout vers l'étranger.</li>
<li>Commande inhabituellement élevée, avec de nombreuses unités des mêmes produits de valeur.</li>
<li>Plusieurs tentatives de paiement échouées successives.</li>
<li>Adresse e-mail récente ou aléatoire, ou plusieurs commandes depuis un même appareil avec des identités différentes.</li>
<li>Demande de livraison express pour un premier achat.</li>
</ul>
<h3>Que faire ?</h3>
<p>Un signal isolé ne prouve rien. Contactez le client par téléphone ou par e-mail pour confirmer, demandez au besoin un justificatif, et n'expédiez qu'après vérification. Les prestataires de paiement proposent aussi des outils de détection automatique.</p>`,
        ),
        lesson(
          "Répondre à une contestation de paiement",
          `<h3>La rétrofacturation</h3>
<p>Quand un titulaire de carte conteste un débit auprès de sa banque, celle-ci peut reprendre l'argent au commerçant : c'est la <strong>rétrofacturation</strong> (chargeback). Des frais s'ajoutent souvent à la perte de la vente et du produit.</p>
<h3>Les preuves à rassembler</h3>
<ol>
<li>Confirmation de commande et facture.</li>
<li>Preuve d'expédition avec <strong>numéro de suivi</strong>.</li>
<li>Preuve de livraison, idéalement signée ou géolocalisée.</li>
<li>Échanges avec le client et conditions de vente acceptées.</li>
</ol>
<h3>Réagir vite</h3>
<p>Le délai de réponse est court. Constituez le dossier sans attendre et rédigez une explication factuelle. Pour prévenir les litiges, indiquez sur le relevé bancaire un nom de boutique reconnaissable : beaucoup de contestations viennent d'achats que le client ne reconnaît pas.</p>`,
        ),
      ],
      [
        sc(
          "Qu'est-ce qu'une rétrofacturation ?",
          ["Un remboursement volontaire du commerçant", "Une reprise des fonds suite à une contestation auprès de la banque", "Une promotion", "Un frais de livraison"],
          1,
        ),
        sc(
          "Quelle preuve est précieuse pour répondre à une contestation ?",
          ["Le numéro de suivi et la preuve de livraison", "Un message sans lien avec la commande", "Le logo du site", "La couleur du thème"],
          0,
        ),
        mc(
          "Quels sont des signaux de fraude possibles ?",
          ["Plusieurs paiements échoués successifs", "Livraison express pour un premier achat", "Client qui répond calmement à votre e-mail de vérification", "Adresses de facturation et de livraison très éloignées"],
          [0, 1, 3],
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Pourquoi interroger ses clients sur leurs moyens de paiement ?",
      ["Pour proposer ceux qu'ils utilisent déjà", "Pour supprimer la livraison", "Pour augmenter les prix", "Pour éviter les commandes"],
      0,
    ),
    sc(
      "Qu'est-ce qu'une passerelle de paiement ?",
      ["L'interface technique entre la boutique et le prestataire", "Un transporteur", "Une publicité", "Un entrepôt"],
      0,
    ),
    mc(
      "Quels frais peut-on rencontrer chez un prestataire ?",
      ["Un pourcentage par transaction", "Des frais fixes", "Des frais d'abonnement", "Le prix du carton d'emballage"],
      [0, 1, 2],
    ),
    vf(
      "Utiliser une page de paiement hébergée par le prestataire réduit l'exposition aux données de carte.",
      true,
    ),
    sc(
      "Que faire face à une commande élevée et suspecte ?",
      ["Contacter le client et vérifier avant d'expédier", "Expédier immédiatement", "Offrir la livraison", "Supprimer le compte du client sans examen"],
      0,
    ),
    sc(
      "Quelle cause fréquente d'abandon au paiement est évitable ?",
      ["Les frais découverts tardivement", "La présence du HTTPS", "Les avis clients", "Les logos de paiement"],
      0,
    ),
    sc(
      "Pourquoi un nom de boutique reconnaissable sur le relevé bancaire est-il utile ?",
      ["Il réduit les contestations d'achats non reconnus", "Il supprime la TVA", "Il accélère la livraison", "Il remplace la facture"],
      0,
    ),
    sc(
      "Que faut-il surveiller pour savoir où agir dans le tunnel d'achat ?",
      ["Le taux d'abandon à chaque étape", "La météo", "Le nombre de photos de profil", "Le nom du livreur"],
      0,
    ),
  ],
};

const MARKETING_LOCAL: SeedCourse = {
  title: "Marketing local et commerce de proximité",
  subtitle: "Attirer les clients de votre quartier et de votre ville",
  description:
    "Apprenez à rendre votre commerce visible auprès des clients proches de lui : fiche en ligne locale, bouche-à-oreille, partenariats et fidélisation. Des méthodes simples, peu coûteuses et immédiatement applicables.",
  category: "Marketing",
  level: "beginner",
  minutes: 130,
  price: 0,
  objectives: [
    "Définir sa zone de chalandise et ses clients locaux",
    "Créer et animer une fiche d'établissement en ligne",
    "Mettre en place des actions de proximité à faible coût",
    "Encourager les avis et le bouche-à-oreille",
    "Construire un programme de fidélité simple",
  ],
  requirements: ["Avoir un commerce, un service local ou un projet de commerce"],
  modules: [
    mod(
      "Connaître sa zone et ses clients",
      "Zone de chalandise et positionnement local.",
      40,
      [
        lesson(
          "La zone de chalandise",
          `<h3>D'où viennent vos clients ?</h3>
<p>La <strong>zone de chalandise</strong> est le territoire dont proviennent la plupart de vos clients. Pour un commerce de proximité, elle correspond souvent à quelques minutes de marche ou de transport.</p>
<h3>La délimiter</h3>
<ol>
<li>Demandez à vos clients leur quartier ou dessinez une carte avec des repères.</li>
<li>Notez les axes de passage, les écoles, les marchés et les bureaux voisins.</li>
<li>Repérez les <strong>concurrents</strong> et les commerces complémentaires.</li>
</ol>
<h3>Comprendre les habitants</h3>
<p>Âge, revenus, habitudes d'achat, horaires de passage : ces éléments guident l'offre, les horaires d'ouverture et les prix. Un commerce situé près d'un lycée n'a pas les mêmes attentes qu'un autre près d'un quartier de bureaux.</p>
<p>Adaptez votre message à ceux qui vous entourent : parler de la proximité, de la rapidité et du service personnalisé est un atout face aux grandes enseignes.</p>`,
        ),
        lesson(
          "Se différencier localement",
          `<h3>Ce que les grandes enseignes ne peuvent pas offrir</h3>
<p>Un commerce local gagne par la <strong>relation</strong>, la connaissance des clients et la souplesse. Il peut conseiller, mettre de côté un article, livrer à vélo ou accepter une commande spéciale.</p>
<h3>Formuler sa promesse</h3>
<p>Une proposition de valeur locale tient en une phrase : pour qui, quoi, pourquoi vous. Exemples : « le pain chaud avant 7 heures » ou « la réparation de téléphone en 30 minutes ».</p>
<h3>Rendre cette promesse visible</h3>
<ul>
<li>Une <strong>enseigne lisible</strong> depuis la rue.</li>
<li>Une vitrine soignée avec les offres du jour.</li>
<li>Des horaires affichés et respectés.</li>
<li>Un accueil chaleureux et des clients appelés par leur prénom lorsque c'est possible.</li>
</ul>
<p>La cohérence entre la promesse et l'expérience en magasin fait la réputation.</p>`,
        ),
      ],
      [
        sc(
          "Qu'est-ce que la zone de chalandise ?",
          ["Le territoire d'où proviennent la plupart des clients", "La zone de stockage", "La liste des fournisseurs", "Un type de publicité"],
          0,
        ),
        sc(
          "Quel atout un commerce local a-t-il sur les grandes enseignes ?",
          ["La relation personnalisée", "Un budget publicitaire plus grand", "Un catalogue infini", "Un site mondial"],
          0,
        ),
        vf(
          "Tous les commerces ont les mêmes clients quel que soit leur emplacement.",
          false,
        ),
      ],
    ),
    mod(
      "Être visible près de chez soi",
      "Fiche en ligne, avis et actions de proximité.",
      45,
      [
        lesson(
          "La fiche d'établissement en ligne",
          `<h3>La vitrine numérique du commerce</h3>
<p>Quand une personne cherche « boulangerie près de moi », les moteurs de recherche et les cartes affichent des <strong>fiches d'établissement</strong>. Une fiche complète et à jour est gratuite et très efficace.</p>
<h3>Ce qu'il faut renseigner</h3>
<ul>
<li>Nom, adresse précise et numéro de téléphone <strong>identiques partout</strong> sur Internet.</li>
<li>Horaires d'ouverture, y compris les jours fériés.</li>
<li>Catégorie d'activité et description des produits ou services.</li>
<li>Photos de l'extérieur, de l'intérieur et des produits.</li>
<li>Lien vers le site ou la page sociale.</li>
</ul>
<h3>L'animer</h3>
<p>Publiez régulièrement des nouveautés ou des offres, répondez aux questions des visiteurs et corrigez immédiatement toute information devenue fausse. Un client qui se déplace pour trouver porte close ne reviendra pas.</p>`,
        ),
        lesson(
          "Avis clients et bouche-à-oreille",
          `<h3>La recommandation, premier moteur local</h3>
<p>Le bouche-à-oreille reste très puissant dans la proximité, et les avis en ligne en sont la version numérique.</p>
<h3>Obtenir des avis</h3>
<ol>
<li>Demandez-les après un achat réussi, à l'oral ou sur un petit support avec un code à scanner.</li>
<li>Rendez le dépôt simple : un lien direct, en quelques secondes.</li>
<li>Ne payez ni n'inventez jamais d'avis : c'est trompeur et peut être sanctionné.</li>
</ol>
<h3>Répondre à tous les avis</h3>
<p>Remerciez pour un avis positif. Face à un avis négatif, restez calme, reconnaissez le problème et proposez une solution. Les futurs clients lisent aussi vos réponses.</p>
<h3>Faire parler de soi</h3>
<p>Participez aux marchés, associations, fêtes de quartier et sponsorisez une petite équipe sportive : votre nom devient familier.</p>`,
        ),
      ],
      [
        sc(
          "Quelle information doit être identique partout en ligne ?",
          ["Nom, adresse et téléphone", "Le prix de chaque article", "La couleur de l'enseigne", "Le nom du livreur"],
          0,
        ),
        sc(
          "Comment faciliter le dépôt d'avis ?",
          ["Par un lien direct ou un code à scanner", "Par un formulaire de dix pages", "Par une obligation d'achat", "En évitant d'en parler"],
          0,
        ),
        vf(
          "Inventer des avis positifs est une bonne pratique locale.",
          false,
          "C'est trompeur et peut être sanctionné.",
        ),
      ],
    ),
    mod(
      "Fidéliser et collaborer",
      "Fidélité, partenariats et offres locales.",
      45,
      [
        lesson(
          "Fidéliser avec un programme simple",
          `<h3>Garder coûte moins cher qu'acquérir</h3>
<p>Il coûte généralement moins cher de faire revenir un client existant que d'en trouver un nouveau. La fidélisation est donc rentable.</p>
<h3>Formules simples</h3>
<ul>
<li><strong>La carte à tampons</strong> : au dixième achat, un produit offert.</li>
<li><strong>Les points</strong> : chaque dépense donne des points échangeables.</li>
<li><strong>Les avantages réservés</strong> : avant-premières, petits cadeaux d'anniversaire.</li>
</ul>
<h3>Règles de réussite</h3>
<ol>
<li>La récompense doit être <strong>atteignable rapidement</strong>.</li>
<li>Le mécanisme se comprend en dix secondes.</li>
<li>Le coût de l'avantage reste inférieur à la marge supplémentaire attendue.</li>
</ol>
<p>Notez les coordonnées des clients volontaires pour les prévenir d'une offre ou d'un arrivage par message.</p>
<p>Testez d'abord la formule pendant deux mois, comptez le nombre de cartes complétées et ajustez la récompense si elle est trop rare ou trop coûteuse.</p>`,
        ),
        lesson(
          "Partenariats et offres de proximité",
          `<h3>S'allier avec ses voisins</h3>
<p>Les commerces voisins ne sont pas toujours des concurrents. Un salon de coiffure et un magasin de vêtements peuvent s'échanger des clients.</p>
<h3>Idées d'actions communes</h3>
<ul>
<li>Un <strong>coupon croisé</strong> : un bon d'achat chez le voisin remis avec chaque achat.</li>
<li>Une animation collective de rue lors d'une fête ou d'une journée spéciale.</li>
<li>Une distribution de flyers dans les commerces partenaires.</li>
</ul>
<h3>Mesurer pour progresser</h3>
<p>Pour chaque action, notez le coût et le nombre de clients venus. Un code promotionnel propre à l'opération, ou la question « comment nous avez-vous connus ? », suffit.</p>
<blockquote>Gardez ce qui rapporte, arrêtez ce qui ne vous apporte aucun client.</blockquote>
<p>Choisissez des partenaires dont la clientèle ressemble à la vôtre et dont l'image est compatible avec la vôtre, afin que l'échange profite aux deux commerces.</p>`,
        ),
      ],
      [
        sc(
          "Pourquoi fidéliser un client est-il rentable ?",
          ["Il coûte généralement moins cher que d'en acquérir un nouveau", "Il supprime toute dépense", "Il évite de vendre", "Il n'a aucun coût"],
          0,
        ),
        sc(
          "Qu'est-ce qu'un coupon croisé ?",
          ["Un bon d'achat chez un commerce partenaire", "Un coupon barré", "Un abonnement bancaire", "Un tampon de livraison"],
          0,
        ),
        mc(
          "Comment mesurer l'efficacité d'une action de proximité ?",
          ["Un code promotionnel propre à l'action", "La question « comment nous avez-vous connus ? »", "Ne rien noter", "Noter le coût et le nombre de clients venus"],
          [0, 1, 3],
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Que définit la proposition de valeur locale ?",
      ["Pour qui, quoi et pourquoi vous", "Le nombre d'employés", "Le prix du loyer", "La date d'ouverture"],
      0,
    ),
    sc(
      "Pourquoi tenir à jour les horaires de sa fiche en ligne ?",
      ["Pour ne pas décevoir un client qui se déplace", "Pour changer de nom", "Pour supprimer la concurrence", "Pour éviter les photos"],
      0,
    ),
    mc(
      "Quelles actions renforcent la visibilité locale ?",
      ["Participer aux marchés et fêtes de quartier", "Compléter sa fiche d'établissement", "Fermer sans prévenir", "Obtenir des avis authentiques"],
      [0, 1, 3],
    ),
    vf(
      "La récompense d'un programme de fidélité doit pouvoir être obtenue rapidement.",
      true,
    ),
    sc(
      "Comment répondre à un avis négatif ?",
      ["Reconnaître le problème et proposer une solution", "L'ignorer", "Accuser le client", "Le supprimer en payant"],
      0,
    ),
    sc(
      "Quel est un exemple de partenariat de proximité ?",
      ["Échanger des bons d'achat avec un commerce voisin", "Fermer son magasin", "Copier la vitrine d'un concurrent", "Baisser tous ses prix à zéro"],
      0,
    ),
    sc(
      "Que montre la zone de chalandise ?",
      ["D'où viennent les clients", "Les impôts à payer", "Le salaire des employés", "Le nombre de produits"],
      0,
    ),
    sc(
      "Quel signal rassure un client près d'un commerce ?",
      ["Des horaires affichés et respectés", "Des horaires changeant chaque jour", "Une enseigne illisible", "Une vitrine vide"],
      0,
    ),
  ],
};

const EVENEMENTIEL: SeedCourse = {
  title: "Marketing événementiel : pop-up stores, salons et activations",
  subtitle: "Créer des événements commerciaux qui marquent et qui rapportent",
  description:
    "Apprenez à concevoir, budgétiser et animer un événement commercial : boutique éphémère, stand de salon, journée de lancement. Vous verrez comment fixer des objectifs mesurables et calculer le retour sur investissement.",
  category: "Marketing",
  level: "intermediate",
  minutes: 200,
  price: 9500,
  objectives: [
    "Choisir le format d'événement adapté à un objectif commercial",
    "Établir un budget et un rétroplanning",
    "Concevoir un stand ou une boutique éphémère attractif",
    "Animer l'événement et collecter des contacts qualifiés",
    "Mesurer le retour sur investissement et assurer le suivi",
  ],
  requirements: ["Notions de base en marketing ou en vente"],
  modules: [
    mod(
      "Concevoir l'événement",
      "Objectifs, formats et budget.",
      70,
      [
        lesson(
          "Objectifs et formats d'événement",
          `<h3>Commencer par l'objectif</h3>
<p>Un événement n'est pas une fin en soi. Il doit servir un objectif précis : vendre, faire connaître une marque, lancer un produit, recruter des contacts ou fidéliser.</p>
<h3>Formuler un objectif SMART</h3>
<p>Un objectif <strong>SMART</strong> est spécifique, mesurable, atteignable, réaliste et limité dans le temps. Exemple : « collecter 150 contacts qualifiés et réaliser 600 000 XOF de ventes en deux jours ».</p>
<h3>Les formats courants</h3>
<ul>
<li><strong>La boutique éphémère (pop-up store)</strong> : un point de vente temporaire pour tester un marché ou créer l'événement.</li>
<li><strong>Le stand de salon</strong> : rencontrer de nombreux prospects en peu de temps.</li>
<li><strong>L'activation de marque</strong> : une animation en lieu public pour faire essayer un produit.</li>
<li><strong>L'événement de lancement</strong> : réunir clients, presse et partenaires.</li>
</ul>
<p>Choisissez le format selon l'objectif et le public, pas selon l'effet de mode.</p>`,
        ),
        lesson(
          "Budget et rétroplanning",
          `<h3>Chiffrer avant de décider</h3>
<p>Listez tous les postes de dépense, y compris les moins visibles :</p>
<ul>
<li>location de l'emplacement ou du stand ;</li>
<li>conception, fabrication et transport du mobilier ;</li>
<li>personnel, formation et restauration des équipes ;</li>
<li>communication avant et pendant l'événement ;</li>
<li>assurances, autorisations et sécurité ;</li>
<li>cadeaux, échantillons et animations.</li>
</ul>
<p>Prévoyez une <strong>réserve de 10 à 15 %</strong> pour les imprévus.</p>
<h3>Le rétroplanning</h3>
<p>Partez de la date de l'événement et remontez dans le temps : réservation de l'emplacement, commande du matériel, communication, répétition de l'équipe. Notez qui fait quoi et pour quand.</p>
<blockquote>Les événements échouent rarement par manque d'idées, souvent par manque d'organisation.</blockquote>
<p>Comparez à la fin de l'événement les dépenses réelles au budget prévu : cet écart améliore vos prévisions la fois suivante.</p>`,
        ),
      ],
      [
        sc(
          "Que doit toujours servir un événement commercial ?",
          ["Un objectif précis", "Un effet de mode", "Un budget illimité", "Un seul invité"],
          0,
        ),
        sc(
          "Que signifie le « M » de SMART ?",
          ["Mesurable", "Maximal", "Marchand", "Mobile"],
          0,
        ),
        vf(
          "Il est conseillé de prévoir une réserve budgétaire pour les imprévus.",
          true,
        ),
      ],
    ),
    mod(
      "Attirer, accueillir et vendre",
      "Communication, aménagement et animation.",
      65,
      [
        lesson(
          "Communiquer avant l'événement",
          `<h3>Faire venir les bonnes personnes</h3>
<p>Un événement sans visiteurs est un échec, même parfaitement organisé. La communication commence plusieurs semaines avant.</p>
<h3>Les leviers</h3>
<ol>
<li><strong>Les invitations directes</strong> aux clients et prospects, par message ou par e-mail, avec une raison précise de venir.</li>
<li><strong>Les réseaux sociaux</strong> : annonces, coulisses de la préparation, compte à rebours.</li>
<li><strong>Les partenaires</strong> et influenceurs locaux qui relaient l'événement à leur communauté.</li>
<li><strong>L'affichage et les flyers</strong> dans les lieux de passage de la cible.</li>
</ol>
<h3>Donner une raison de venir</h3>
<p>Une offre de bienvenue, une démonstration, une rencontre avec un expert ou un produit en avant-première créent l'urgence. Précisez toujours la date, l'heure, le lieu et le moyen de s'inscrire.</p>`,
        ),
        lesson(
          "Aménager le stand et animer",
          `<h3>Attirer l'œil en quelques secondes</h3>
<p>Dans un salon, un visiteur passe devant des dizaines de stands. Le vôtre doit exprimer en un regard ce que vous proposez : message clair, couleurs de la marque, produit visible, éclairage soigné.</p>
<h3>Aménager</h3>
<ul>
<li>Une entrée <strong>ouverte</strong>, sans table en barrière devant le passage.</li>
<li>Un espace de démonstration ou d'essai.</li>
<li>Un coin d'échange pour discuter au calme.</li>
<li>Des produits stratégiques à hauteur des yeux.</li>
</ul>
<h3>L'équipe</h3>
<p>Elle doit être briefée, identifiable (tenue commune), debout et souriante, avec une phrase d'accroche préparée. Évitez les téléphones, les bras croisés et les regroupements entre collègues.</p>
<h3>Capter les contacts</h3>
<p>Proposez un jeu, un tirage ou une offre en échange de coordonnées, avec accord explicite pour être recontacté.</p>`,
        ),
      ],
      [
        sc(
          "Quand commencer la communication d'un événement ?",
          ["Plusieurs semaines avant", "Le jour même uniquement", "Après l'événement", "Jamais"],
          0,
        ),
        sc(
          "Quelle disposition rend un stand accueillant ?",
          ["Une entrée ouverte sans barrière", "Une table bloquant l'accès", "Une équipe assise au téléphone", "Un stand sans produit"],
          0,
        ),
        mc(
          "Que doit contenir une invitation efficace ?",
          ["Une raison de venir", "La date et l'heure", "Le lieu", "Aucune information pratique"],
          [0, 1, 2],
        ),
      ],
    ),
    mod(
      "Mesurer et capitaliser",
      "Retour sur investissement et suivi des contacts.",
      65,
      [
        lesson(
          "Mesurer le retour sur investissement",
          `<h3>Des indicateurs concrets</h3>
<p>Comparez les résultats aux objectifs fixés au départ. Indicateurs utiles :</p>
<ul>
<li>nombre de visiteurs et de contacts qualifiés collectés ;</li>
<li>chiffre d'affaires réalisé sur place ;</li>
<li>nombre de ventes générées dans les semaines suivantes ;</li>
<li>retombées médias et publications des visiteurs ;</li>
<li>satisfaction des participants.</li>
</ul>
<h3>Le calcul du ROI</h3>
<blockquote>ROI = (gains - coûts) ÷ coûts × 100</blockquote>
<p>Exemple : un événement coûte 500 000 XOF et génère 800 000 XOF de marge. Le ROI est (800 000 - 500 000) ÷ 500 000 × 100 = 60 %.</p>
<h3>Penser au-delà de la vente immédiate</h3>
<p>Un événement de notoriété peut avoir un ROI faible à court terme mais renforcer l'image de marque. Fixez cela dans les objectifs dès le départ pour juger correctement.</p>`,
        ),
        lesson(
          "Le suivi après l'événement",
          `<h3>Là où se joue la rentabilité</h3>
<p>De nombreux contacts collectés restent inexploités. C'est un gaspillage : l'essentiel de la valeur d'un événement arrive dans les jours qui suivent.</p>
<h3>Les bons réflexes</h3>
<ol>
<li><strong>Remercier</strong> les participants dans les 48 heures, avec un message personnalisé.</li>
<li><strong>Trier</strong> les contacts : chauds (prêts à acheter), tièdes (à nourrir) et froids.</li>
<li><strong>Relancer</strong> les contacts chauds par téléphone ou rendez-vous.</li>
<li><strong>Partager</strong> photos et temps forts sur les réseaux.</li>
</ol>
<h3>Faire le bilan</h3>
<p>Réunissez l'équipe pour noter ce qui a bien fonctionné, ce qui a coûté trop cher et ce qui manquait. Consignez ces leçons pour préparer plus facilement le prochain événement.</p>
<p>Fixez dès le départ qui relance quels contacts et avant quelle date, sinon personne ne s'en charge une fois la fatigue de l'événement passée.</p>`,
        ),
      ],
      [
        sc(
          "Un événement coûte 500 000 XOF et génère 800 000 XOF de marge. Quel est son ROI ?",
          ["30 %", "60 %", "160 %", "300 %"],
          1,
          "(800 000 - 500 000) ÷ 500 000 = 0,6.",
        ),
        sc(
          "Dans quel délai remercier les participants ?",
          ["Dans les 48 heures", "Dans un an", "Jamais", "Seulement s'ils achètent"],
          0,
        ),
        vf(
          "Un événement de notoriété peut avoir un ROI faible à court terme.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Quel format est un point de vente temporaire ?",
      ["La boutique éphémère", "Le séminaire interne", "Le portail client", "La facture"],
      0,
    ),
    sc(
      "Pourquoi un rétroplanning est-il utile ?",
      ["Il organise les tâches à partir de la date de l'événement", "Il remplace le budget", "Il fixe les prix", "Il choisit le thème"],
      0,
    ),
    mc(
      "Quels sont des postes du budget ?",
      ["La location de l'emplacement", "Le personnel", "Les assurances et autorisations", "La météo de l'an dernier"],
      [0, 1, 2],
    ),
    sc(
      "Que contient un objectif SMART ?",
      ["Un chiffre et une échéance", "Une intention vague", "Un budget secret", "Un slogan"],
      0,
    ),
    vf(
      "Les contacts collectés doivent être relancés après l'événement.",
      true,
    ),
    sc(
      "Que faire d'un contact « chaud » ?",
      ["Le relancer rapidement par téléphone ou rendez-vous", "L'oublier", "Le supprimer", "Lui envoyer dix messages par heure"],
      0,
    ),
    sc(
      "Comment attirer l'œil sur un stand ?",
      ["Un message clair et un produit visible", "Un stand surchargé de textes illisibles", "Un stand vide", "Une lumière éteinte"],
      0,
    ),
    sc(
      "Que faire après l'événement pour préparer le suivant ?",
      ["Faire un bilan avec l'équipe", "Ne rien noter", "Détruire les données", "Supprimer les photos"],
      0,
    ),
  ],
};

const MERCHANDISING: SeedCourse = {
  title: "Merchandising : vitrine, rayons et mise en valeur des produits",
  subtitle: "Aménager son point de vente pour faire acheter davantage",
  description:
    "Apprenez les principes du merchandising pour organiser un magasin ou un stand : implantation, présentation des produits, vitrine, prix et signalétique. Des techniques concrètes pour augmenter le panier moyen et la satisfaction des clients.",
  category: "Marketing",
  level: "beginner",
  minutes: 150,
  price: 7500,
  compareAtPrice: 10000,
  objectives: [
    "Concevoir un plan d'implantation et un parcours client logique",
    "Repérer les zones chaudes et froides d'un magasin",
    "Présenter les produits selon des règles éprouvées",
    "Réaliser une vitrine qui attire et raconte une histoire",
    "Utiliser la signalétique et l'affichage des prix efficacement",
  ],
  requirements: ["Aucun prérequis"],
  modules: [
    mod(
      "Organiser l'espace de vente",
      "Parcours client, zones chaudes et implantation.",
      50,
      [
        lesson(
          "Le parcours client et les zones du magasin",
          `<h3>Guider sans contraindre</h3>
<p>Le <strong>merchandising</strong> est l'ensemble des techniques qui rendent un point de vente agréable et incitent à acheter. Il commence par l'organisation de l'espace.</p>
<h3>Le sens de circulation</h3>
<p>La plupart des clients tournent naturellement vers la droite en entrant. Placez les produits d'attraction à cet endroit et prévoyez une <strong>zone de décompression</strong> à l'entrée, libre d'obstacles, où le client s'adapte à l'ambiance.</p>
<h3>Zones chaudes et zones froides</h3>
<ul>
<li>Les <strong>zones chaudes</strong> (entrée, caisse, bout de rayon, circulation principale) attirent beaucoup de regards : mettez-y promotions et produits à forte marge.</li>
<li>Les <strong>zones froides</strong> (fond, angles, zones peu éclairées) reçoivent moins de visites : y placer des produits d'appel ou de besoin, que le client ira chercher volontairement, l'oblige à traverser le magasin.</li>
</ul>
<p>Prévoyez des allées assez larges pour circuler confortablement.</p>`,
        ),
        lesson(
          "Implantation des rayons et des familles de produits",
          `<h3>Classer pour comprendre</h3>
<p>Regroupez les produits par <strong>univers de besoin</strong> plutôt que par fournisseur : tout ce qui sert au petit déjeuner ensemble, tout ce qui sert à un mariage ensemble. Le client trouve plus vite et découvre des achats complémentaires.</p>
<h3>Les ventes complémentaires</h3>
<p>Placez à proximité les articles qui vont ensemble : des piles près des lampes, des housses près des téléphones. Cette technique augmente le <strong>panier moyen</strong> sans insister.</p>
<h3>Rythme et variété</h3>
<ol>
<li>Alternez produits de grande taille et petits pour casser la monotonie.</li>
<li>Prévoyez des points d'arrêt avec des présentoirs.</li>
<li>Changez régulièrement certains espaces pour renouveler l'intérêt des clients fidèles.</li>
</ol>
<p>Un magasin propre, bien éclairé et bien rangé est le fondement de tout le reste.</p>`,
        ),
      ],
      [
        sc(
          "Où se trouve la zone de décompression ?",
          ["À l'entrée du magasin", "Dans l'arrière-boutique", "Au fond du rayon", "Au plafond"],
          0,
        ),
        sc(
          "Que met-on dans les zones chaudes ?",
          ["Des promotions et des produits à forte marge", "Des produits abîmés", "Rien", "Des cartons vides"],
          0,
        ),
        vf(
          "Regrouper les produits par univers de besoin facilite la recherche du client.",
          true,
        ),
      ],
    ),
    mod(
      "Présenter les produits",
      "Règles de mise en rayon et vitrine.",
      50,
      [
        lesson(
          "Les règles de présentation en rayon",
          `<h3>La hauteur compte</h3>
<p>Les niveaux de présentation ne se valent pas :</p>
<ul>
<li><strong>Niveau des yeux</strong> : le plus vendeur, pour les produits à promouvoir.</li>
<li><strong>Niveau des mains</strong> : très accessible, pour les produits courants.</li>
<li><strong>Niveau du sol et des hauteurs</strong> : moins visibles, pour les produits lourds, encombrants ou de réserve.</li>
</ul>
<h3>Quelques principes</h3>
<ol>
<li><strong>Un rayon plein</strong> : une étagère vide inquiète le client et laisse penser que le produit est en rupture.</li>
<li><strong>Un produit, une place</strong> : chaque référence a un emplacement stable.</li>
<li><strong>Les couleurs en dégradé</strong> pour un effet harmonieux.</li>
<li><strong>Les étiquettes face au client</strong>.</li>
</ol>
<h3>Trier les ventes</h3>
<p>Observez les produits qui se vendent le mieux et donnez-leur plus d'espace. Retirez ceux qui ne se vendent pas et occupent une place de choix.</p>`,
        ),
        lesson(
          "Réussir sa vitrine",
          `<h3>Le premier vendeur du magasin</h3>
<p>La vitrine est la première rencontre avec le client potentiel. Elle a trois missions : attirer le regard, informer sur l'univers du magasin et donner envie d'entrer.</p>
<h3>Les ingrédients d'une bonne vitrine</h3>
<ul>
<li><strong>Un thème</strong> unique et clair : saison, fête, nouveauté.</li>
<li><strong>Peu de produits</strong>, bien choisis, plutôt qu'un entassement.</li>
<li><strong>Un point focal</strong> qui attire l'œil, souvent un produit vedette légèrement surélevé.</li>
<li><strong>Un éclairage soigné</strong>, également le soir.</li>
<li><strong>Une vitre propre</strong> et sans affiches défraîchies.</li>
</ul>
<h3>Rythme de renouvellement</h3>
<p>Changez la vitrine régulièrement, par exemple toutes les deux à quatre semaines, pour montrer que le magasin est vivant. Vérifiez toujours l'effet depuis la rue, à distance et en passant.</p>`,
        ),
      ],
      [
        sc(
          "Quel niveau de rayon est généralement le plus vendeur ?",
          ["Le niveau des yeux", "Le sol", "Le plafond", "Le dessous du comptoir"],
          0,
        ),
        sc(
          "Que peut laisser penser un rayon vide ?",
          ["Une rupture de stock", "Une promotion", "Un nouvel arrivage", "Une réduction"],
          0,
        ),
        mc(
          "Quels sont des ingrédients d'une bonne vitrine ?",
          ["Un thème clair", "Un point focal", "Un entassement de produits", "Un éclairage soigné"],
          [0, 1, 3],
        ),
      ],
    ),
    mod(
      "Prix, signalétique et ambiance",
      "Communiquer dans le magasin.",
      50,
      [
        lesson(
          "Affichage des prix et signalétique",
          `<h3>Un prix lisible</h3>
<p>Tout produit doit avoir un prix clairement visible. L'absence de prix donne l'impression que l'article est cher ou que le vendeur négociera, et pousse les clients timides à s'abstenir.</p>
<h3>Les règles d'affichage</h3>
<ul>
<li>Étiquette <strong>lisible</strong>, proche du produit, de format homogène.</li>
<li>Même emplacement pour toutes les étiquettes.</li>
<li>Prix barré et nouveau prix côte à côte pour une promotion, avec la date de fin si elle est limitée.</li>
<li>Prix par unité de mesure pour comparer facilement quand c'est pertinent.</li>
</ul>
<h3>La signalétique</h3>
<p>Panneaux de rayons, flèches, messages sur les promotions et les services : ils permettent au client de s'orienter sans demander. Gardez des messages courts, des polices lisibles et un style cohérent avec l'identité du magasin.</p>
<blockquote>Trop d'affiches tuent l'affichage : privilégiez une promotion clairement mise en avant à dix messages concurrents.</blockquote>`,
        ),
        lesson(
          "L'ambiance : lumière, musique et propreté",
          `<h3>Une expérience pour tous les sens</h3>
<p>L'ambiance du magasin influence la durée de la visite et la perception de la qualité.</p>
<h3>Les leviers</h3>
<ul>
<li><strong>La lumière</strong> : un éclairage suffisant et orienté vers les produits, avec des spots sur les points d'intérêt.</li>
<li><strong>La musique</strong> : un volume modéré et un style adapté à la clientèle. Respectez les règles de droits musicaux applicables.</li>
<li><strong>Les odeurs</strong> : une senteur discrète et agréable peut renforcer l'identité du lieu.</li>
<li><strong>La propreté et l'ordre</strong> : indispensables ; un sol sale ou des cartons dans les allées donnent une mauvaise image.</li>
<li><strong>La température</strong> : un magasin trop chaud ou trop froid fait fuir.</li>
</ul>
<h3>Le personnel</h3>
<p>Le sourire, la disponibilité sans harcèlement et la connaissance des produits font partie du merchandising : ils transforment un lieu en expérience.</p>`,
        ),
      ],
      [
        sc(
          "Que peut provoquer l'absence de prix sur un produit ?",
          ["Une impression que l'article est cher", "Des ventes systématiques", "Une meilleure lisibilité", "Une réduction automatique"],
          0,
        ),
        sc(
          "Que faire d'une promotion limitée dans le temps ?",
          ["Indiquer la date de fin", "Ne rien dire", "L'afficher à l'envers", "La cacher"],
          0,
        ),
        vf(
          "Un grand nombre d'affiches concurrentes améliore la lisibilité des promotions.",
          false,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Que désigne le merchandising ?",
      ["Les techniques qui rendent un point de vente attractif et incitent à acheter", "La comptabilité du magasin", "La livraison", "Le recrutement"],
      0,
    ),
    sc(
      "Que place-t-on dans une zone froide ?",
      ["Des produits que le client ira chercher volontairement", "Uniquement les promotions", "Rien du tout", "La caisse"],
      0,
    ),
    mc(
      "Quelles sont des zones chaudes ?",
      ["L'entrée", "La caisse", "Un angle sombre du fond", "Le bout de rayon"],
      [0, 1, 3],
    ),
    sc(
      "Pourquoi placer des articles complémentaires à proximité ?",
      ["Pour augmenter le panier moyen", "Pour compliquer la recherche", "Pour supprimer des produits", "Pour baisser les prix"],
      0,
    ),
    vf(
      "Un thème unique rend la vitrine plus claire.",
      true,
    ),
    sc(
      "À quelle fréquence peut-on renouveler une vitrine ?",
      ["Toutes les deux à quatre semaines environ", "Jamais", "Chaque heure", "Une fois tous les dix ans"],
      0,
    ),
    sc(
      "Quel est un élément de l'ambiance du magasin ?",
      ["La lumière", "La date de fondation", "Le nom du fournisseur", "Le compte bancaire"],
      0,
    ),
    sc(
      "Quelle position convient aux produits lourds en rayon ?",
      ["Le niveau du sol", "Le niveau des yeux", "La vitrine", "La caisse"],
      0,
    ),
  ],
};

const OMNICANAL: SeedCourse = {
  title: "Vente omnicanale : unifier magasin, site et réseaux",
  subtitle: "Offrir un parcours d'achat continu quel que soit le canal",
  description:
    "Comprenez la différence entre multicanal et omnicanal, puis apprenez à unifier stocks, prix, données clients et parcours entre magasin, site web, application et réseaux sociaux. Une formation stratégique pour les commerçants qui veulent grandir.",
  category: "Marketing",
  level: "advanced",
  minutes: 300,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Distinguer les approches monocanal, multicanal et omnicanal",
    "Cartographier le parcours client à travers les canaux",
    "Unifier stocks, prix et catalogue entre les points de contact",
    "Déployer des services comme le clic et collecte et le retour en magasin",
    "Mesurer la performance globale avec des indicateurs adaptés",
    "Construire une feuille de route de déploiement progressive",
  ],
  requirements: [
    "Expérience de la vente en magasin ou en ligne",
    "Connaissances de base du marketing digital",
  ],
  modules: [
    mod(
      "Comprendre l'omnicanal",
      "Définitions, enjeux et parcours client.",
      100,
      [
        lesson(
          "Multicanal ou omnicanal ?",
          `<h3>Deux logiques différentes</h3>
<p>Une entreprise <strong>multicanale</strong> vend par plusieurs canaux (magasin, site, réseaux) mais chacun fonctionne de façon séparée : stocks, prix, équipes et données distincts.</p>
<p>Une entreprise <strong>omnicanale</strong> place le client au centre : il passe d'un canal à l'autre sans rupture, et l'entreprise le reconnaît partout.</p>
<h3>Ce que le client attend</h3>
<ul>
<li>Voir en ligne si un produit est <strong>disponible</strong> en magasin.</li>
<li>Retrouver son panier sur le téléphone après l'avoir commencé sur l'ordinateur.</li>
<li>Payer en ligne et retirer en magasin, ou acheter en magasin et se faire livrer.</li>
<li>Retourner en boutique un article acheté sur le site.</li>
</ul>
<h3>L'enjeu pour l'entreprise</h3>
<p>Les clients qui utilisent plusieurs canaux dépensent généralement davantage et sont plus fidèles. Mais l'omnicanal exige une organisation et des outils communs : il ne se réduit pas à ouvrir un site.</p>`,
        ),
        lesson(
          "Cartographier le parcours client",
          `<h3>Du besoin à la fidélisation</h3>
<p>Le <strong>parcours client</strong> décrit toutes les étapes entre la naissance du besoin et la relation après l'achat : découverte, recherche d'informations, comparaison, achat, livraison, usage, service après-vente, réachat.</p>
<h3>Comment le cartographier</h3>
<ol>
<li>Lister les <strong>points de contact</strong> : publicité, réseaux, site, magasin, appel, e-mail, livraison.</li>
<li>Pour chaque étape, noter l'objectif du client, son émotion et les obstacles rencontrés.</li>
<li>Identifier les <strong>points de rupture</strong> : informations contradictoires, produit indisponible, attente excessive.</li>
<li>Prioriser les ruptures qui coûtent le plus de ventes ou d'insatisfaction.</li>
</ol>
<h3>S'appuyer sur des faits</h3>
<p>Entretiens avec des clients, analyse des avis, données du site et retours des vendeurs en magasin valent mieux que des suppositions. Un parcours dessiné sans client est souvent trop optimiste.</p>`,
        ),
      ],
      [
        sc(
          "Quelle est la différence essentielle entre multicanal et omnicanal ?",
          ["En omnicanal, les canaux sont intégrés autour du client", "L'omnicanal vend moins", "Le multicanal n'a pas de magasin", "Il n'y a aucune différence"],
          0,
        ),
        sc(
          "Qu'est-ce qu'un point de rupture du parcours ?",
          ["Un moment où l'expérience client se dégrade", "Une panne d'électricité", "Un type de promotion", "Un prix barré"],
          0,
        ),
        vf(
          "Ouvrir un site web suffit pour être omnicanal.",
          false,
          "L'omnicanal exige une intégration des stocks, données et services.",
        ),
      ],
    ),
    mod(
      "Unifier l'opération",
      "Stocks, données, prix et services.",
      100,
      [
        lesson(
          "Un stock, un catalogue, un prix",
          `<h3>La condition technique de l'omnicanal</h3>
<p>Si le site affiche un produit disponible alors que le magasin l'a vendu depuis le matin, le client est déçu. Il faut une <strong>vision unique du stock</strong>, mise à jour en temps réel ou presque.</p>
<h3>Les briques à partager</h3>
<ul>
<li><strong>Le stock</strong> : visible par tous les canaux, avec stock de sécurité par canal si nécessaire.</li>
<li><strong>Le catalogue</strong> : mêmes fiches produits, références et visuels partout.</li>
<li><strong>Les prix et promotions</strong> : cohérents, ou différences justifiées et expliquées.</li>
<li><strong>Les commandes</strong> : un système central qui les reçoit quel que soit le canal.</li>
</ul>
<h3>Les outils</h3>
<p>Un logiciel de caisse connecté à la boutique en ligne, un système de gestion des commandes (OMS) ou un ERP assurent cette synchronisation. Commencez par un périmètre simple, par exemple les produits phares, puis élargissez.</p>`,
        ),
        lesson(
          "La donnée client unique",
          `<h3>Reconnaître le client partout</h3>
<p>Pour personnaliser la relation, l'entreprise doit relier les actions d'un même client dans les différents canaux : achat en magasin, visite du site, réaction à un message. On parle de <strong>profil client unifié</strong>.</p>
<h3>Comment le construire</h3>
<ol>
<li>Choisir un <strong>identifiant commun</strong>, par exemple l'adresse e-mail ou le numéro de téléphone.</li>
<li>Collecter les données en caisse avec le <strong>consentement</strong> du client.</li>
<li>Centraliser dans un outil de gestion de la relation client (CRM).</li>
<li>Utiliser ces données pour des messages pertinents : réassort d'un produit consommable, suggestion complémentaire.</li>
</ol>
<h3>Responsabilité</h3>
<p>Informez les clients de l'usage de leurs données, collectez le strict nécessaire et protégez-les. La confiance est un actif fragile : un usage abusif des données la détruit rapidement. Respectez la réglementation locale de protection des données.</p>`,
        ),
      ],
      [
        sc(
          "Pourquoi une vision unique du stock est-elle nécessaire ?",
          ["Pour éviter d'afficher des produits indisponibles", "Pour supprimer les magasins", "Pour baisser les prix", "Pour éviter les clients"],
          0,
        ),
        sc(
          "Que signifie CRM ?",
          ["Gestion de la relation client", "Contrôle des ressources marchandes", "Canal de réception mobile", "Centre de réparation des machines"],
          0,
        ),
        mc(
          "Que faut-il partager entre les canaux ?",
          ["Le stock", "Le catalogue", "Les promesses contradictoires", "Les prix et promotions"],
          [0, 1, 3],
        ),
      ],
    ),
    mod(
      "Services et pilotage",
      "Clic et collecte, retours, mesure et déploiement.",
      100,
      [
        lesson(
          "Clic et collecte, retours et services croisés",
          `<h3>Relier le digital et le physique</h3>
<p>Les services croisés tirent parti de vos magasins comme de points logistiques et de contact.</p>
<ul>
<li><strong>Clic et collecte</strong> : commande en ligne, retrait en magasin. Le client évite les frais de livraison et vient dans le magasin, où il peut acheter d'autres articles.</li>
<li><strong>Retour en magasin</strong> d'un achat en ligne : rassurant pour le client et occasion d'un échange ou d'un conseil.</li>
<li><strong>Expédition depuis le magasin</strong> : les stocks du point de vente servent à livrer un client en ligne.</li>
<li><strong>Vente en magasin d'un produit absent</strong> : le vendeur commande sur le site pour le client.</li>
</ul>
<h3>Conditions de réussite</h3>
<ol>
<li>Former les équipes : elles doivent maîtriser les outils et connaître l'offre en ligne.</li>
<li>Prévoir un espace de retrait identifié et un délai clair.</li>
<li>Aligner les objectifs et la rémunération pour que le vendeur ne perde pas une vente transférée au site.</li>
</ol>`,
        ),
        lesson(
          "Mesurer, piloter et déployer par étapes",
          `<h3>Dépasser les indicateurs par canal</h3>
<p>Mesurer chaque canal séparément peut tromper : le site peut préparer des ventes réalisées en magasin, et inversement. Il faut des indicateurs globaux.</p>
<h3>Indicateurs utiles</h3>
<ul>
<li><strong>Chiffre d'affaires par client</strong>, tous canaux confondus.</li>
<li><strong>Taux de clients multicanaux</strong> et leur panier moyen.</li>
<li><strong>Taux de rupture perçue</strong> et délai moyen de retrait.</li>
<li><strong>Satisfaction</strong> mesurée après chaque canal et score de recommandation.</li>
<li><strong>Marge</strong> complète après coûts logistiques.</li>
</ul>
<h3>Une feuille de route progressive</h3>
<ol>
<li>Fiabiliser le stock partagé et le catalogue.</li>
<li>Lancer un premier service croisé, par exemple le clic et collecte.</li>
<li>Unifier les données clients.</li>
<li>Personnaliser puis étendre les services.</li>
</ol>
<p>Chaque étape doit être mesurée avant de passer à la suivante.</p>`,
        ),
      ],
      [
        sc(
          "Quel est l'avantage du clic et collecte pour le magasin ?",
          ["Le client vient en magasin et peut acheter autre chose", "Il supprime la caisse", "Il élimine les stocks", "Il remplace le site"],
          0,
        ),
        sc(
          "Quel point est essentiel pour réussir les services croisés ?",
          ["Former les équipes et aligner les objectifs", "Cacher l'offre en ligne", "Éviter tout suivi", "Supprimer les magasins"],
          0,
        ),
        vf(
          "Mesurer chaque canal séparément peut conduire à des conclusions trompeuses.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Qu'attend le client d'une expérience omnicanale ?",
      ["Un parcours continu entre les canaux", "Des prix différents à chaque contact", "Aucun service", "Un seul canal"],
      0,
    ),
    sc(
      "Que décrit le parcours client ?",
      ["Les étapes du besoin à la relation après l'achat", "Le plan du magasin", "Le calendrier fiscal", "La liste des salariés"],
      0,
    ),
    mc(
      "Quels sont des services omnicanaux ?",
      ["Le clic et collecte", "Le retour en magasin d'un achat en ligne", "L'expédition depuis le magasin", "Le blocage des retours"],
      [0, 1, 2],
    ),
    sc(
      "Pourquoi collecter des données avec consentement ?",
      ["Pour respecter les clients et la réglementation", "Pour les vendre en cachette", "Pour supprimer le CRM", "Pour doubler les prix"],
      0,
    ),
    vf(
      "Un profil client unifié relie les actions d'un même client entre canaux.",
      true,
    ),
    sc(
      "Quelle est la première étape de la feuille de route proposée ?",
      ["Fiabiliser le stock partagé et le catalogue", "Lancer cinq services à la fois", "Supprimer le site", "Cesser de mesurer"],
      0,
    ),
    sc(
      "Que peut produire un parcours dessiné sans interroger de clients ?",
      ["Une vision trop optimiste", "Une certitude parfaite", "Aucun risque", "Un meilleur CRM automatiquement"],
      0,
    ),
    sc(
      "Quel indicateur illustre l'approche omnicanale ?",
      ["Le chiffre d'affaires par client tous canaux confondus", "Le nombre de cartons", "La couleur de l'enseigne", "Le nombre d'affiches"],
      0,
    ),
  ],
};

const SAV: SeedCourse = {
  title: "Service après-vente en ligne : retours, litiges et fidélisation",
  subtitle: "Transformer un problème de commande en occasion de fidéliser",
  description:
    "Organisez un service après-vente efficace pour une boutique en ligne : canaux de contact, politique de retour, remboursements, gestion des réclamations et mesure de la satisfaction. Un bon SAV est un puissant levier de réputation.",
  category: "Marketing",
  level: "beginner",
  minutes: 120,
  price: 0,
  objectives: [
    "Définir une politique de retour et de remboursement claire",
    "Choisir et organiser les canaux de contact client",
    "Répondre à une réclamation avec empathie et efficacité",
    "Traiter un litige de livraison ou de produit défectueux",
    "Mesurer la satisfaction et améliorer le service",
  ],
  requirements: ["Aucun prérequis"],
  modules: [
    mod(
      "Organiser le service après-vente",
      "Politique de retour et canaux de contact.",
      40,
      [
        lesson(
          "Une politique de retour claire",
          `<h3>Rassurer avant l'achat</h3>
<p>Un acheteur en ligne ne peut pas toucher le produit. Une politique de retour simple et visible réduit la crainte d'acheter et augmente les ventes.</p>
<h3>Les éléments à préciser</h3>
<ul>
<li>Le <strong>délai</strong> pour demander un retour.</li>
<li>L'<strong>état</strong> exigé : produit non utilisé, emballage d'origine, étiquettes.</li>
<li>Les produits <strong>exclus</strong> : articles personnalisés, produits d'hygiène ouverts.</li>
<li>Qui paie le <strong>transport</strong> du retour.</li>
<li>Le choix entre <strong>remboursement, échange ou avoir</strong>, et le délai de traitement.</li>
</ul>
<h3>Où l'afficher ?</h3>
<p>Sur les fiches produits, dans le panier, dans le pied de page et dans l'e-mail de confirmation. Rédigez-la en langage simple et conforme à la réglementation locale de protection du consommateur.</p>
<blockquote>Une politique généreuse coûte parfois en retours, mais rapporte souvent plus en confiance et en ventes.</blockquote>`,
        ),
        lesson(
          "Les canaux de contact",
          `<h3>Être joignable là où sont les clients</h3>
<p>Les clients n'aiment pas chercher comment vous contacter. Proposez au moins deux canaux et indiquez les horaires de réponse.</p>
<h3>Les principaux canaux</h3>
<ul>
<li><strong>L'e-mail</strong> : traçable, adapté aux demandes détaillées.</li>
<li><strong>La messagerie instantanée</strong> : rapide, très utilisée localement.</li>
<li><strong>Le téléphone</strong> : idéal pour les situations urgentes ou sensibles.</li>
<li><strong>La foire aux questions (FAQ)</strong> : répond aux questions courantes à toute heure et soulage l'équipe.</li>
</ul>
<h3>Organisation</h3>
<ol>
<li>Fixer un <strong>délai de réponse</strong> : par exemple moins de 24 heures.</li>
<li>Centraliser les messages dans un outil unique pour ne rien perdre.</li>
<li>Préparer des modèles de réponses à personnaliser.</li>
<li>Noter chaque demande et son issue pour repérer les problèmes récurrents.</li>
</ol>`,
        ),
      ],
      [
        sc(
          "Que réduit une politique de retour claire et visible ?",
          ["La crainte d'acheter", "Le nombre de produits", "Le nombre de photos", "La vitesse du site"],
          0,
        ),
        sc(
          "À quoi sert une FAQ ?",
          ["Répondre aux questions courantes à toute heure", "Remplacer les produits", "Fixer les prix", "Livrer les colis"],
          0,
        ),
        vf(
          "Il est préférable de n'offrir qu'un seul canal de contact caché dans le site.",
          false,
        ),
      ],
    ),
    mod(
      "Traiter les demandes et les litiges",
      "Réclamations, colis perdus et produits défectueux.",
      40,
      [
        lesson(
          "Répondre à une réclamation",
          `<h3>Une réclamation est un cadeau</h3>
<p>Un client qui se plaint vous donne une chance de corriger. Celui qui part en silence ne vous dit rien, mais en parle autour de lui.</p>
<h3>La méthode en quatre temps</h3>
<ol>
<li><strong>Écouter</strong> sans interrompre ni se justifier.</li>
<li><strong>Reconnaître</strong> le désagrément : « Je comprends que ce retard soit gênant. »</li>
<li><strong>Proposer une solution</strong> concrète, avec un délai.</li>
<li><strong>Vérifier</strong> que le client est satisfait.</li>
</ol>
<h3>Le ton à l'écrit</h3>
<ul>
<li>Saluer par le nom du client.</li>
<li>Employer des phrases courtes et positives.</li>
<li>Éviter le jargon et les formules sèches.</li>
<li>Relire avant d'envoyer.</li>
</ul>
<p>Même quand le client a tort, restez courtois : discuter pour gagner un argument fait perdre un client.</p>`,
        ),
        lesson(
          "Colis perdu, retard ou produit défectueux",
          `<h3>Les trois cas fréquents</h3>
<p>Chacun appelle une réponse adaptée.</p>
<ul>
<li><strong>Retard de livraison</strong> : vérifiez le suivi, prévenez le client, donnez une nouvelle date et, si le retard est long, proposez un geste commercial.</li>
<li><strong>Colis perdu</strong> : ouvrez une enquête auprès du transporteur, mais ne faites pas attendre le client ; renvoyez ou remboursez rapidement, puis demandez l'indemnisation au transporteur.</li>
<li><strong>Produit défectueux ou non conforme</strong> : demandez une photo, puis remplacez ou remboursez sans exiger de preuves excessives.</li>
</ul>
<h3>Le principe de réparation</h3>
<p>Réglez d'abord le problème du client, puis cherchez le responsable. Un client rassuré rapidement pardonne souvent l'erreur et peut devenir un ambassadeur.</p>
<h3>Garder des preuves</h3>
<p>Conservez messages, photos et suivis pour vos échanges avec le transporteur ou le fournisseur.</p>`,
        ),
      ],
      [
        sc(
          "Quelle est la première étape pour répondre à une réclamation ?",
          ["Écouter sans interrompre", "Se justifier", "Fermer le dossier", "Bloquer le client"],
          0,
        ),
        sc(
          "En cas de colis perdu, que faire d'abord pour le client ?",
          ["Renvoyer ou rembourser rapidement", "Attendre l'enquête sans rien dire", "Accuser le client", "Ignorer"],
          0,
        ),
        mc(
          "Quels sont de bons réflexes d'écriture ?",
          ["Saluer par le nom", "Phrases courtes et positives", "Jargon technique", "Relire avant d'envoyer"],
          [0, 1, 3],
        ),
      ],
    ),
    mod(
      "Mesurer et fidéliser",
      "Satisfaction et amélioration continue.",
      40,
      [
        lesson(
          "Mesurer la satisfaction",
          `<h3>Ne pas deviner, mesurer</h3>
<p>Pour savoir si le SAV est bon, demandez l'avis des clients et suivez des indicateurs.</p>
<h3>Indicateurs courants</h3>
<ul>
<li><strong>Délai de première réponse</strong> et délai de résolution.</li>
<li><strong>Taux de résolution dès le premier contact</strong>.</li>
<li><strong>Score de satisfaction (CSAT)</strong> : « êtes-vous satisfait de notre réponse ? » sur une échelle.</li>
<li><strong>Net Promoter Score (NPS)</strong> : probabilité de recommander la boutique, de 0 à 10.</li>
<li><strong>Taux de retour</strong> et motifs.</li>
</ul>
<h3>Comment poser la question</h3>
<p>Envoyez un court questionnaire juste après la clôture de la demande, de une à trois questions. Laissez un champ libre : les commentaires contiennent les meilleures idées.</p>
<blockquote>Un indicateur n'a de valeur que s'il déclenche une action.</blockquote>`,
        ),
        lesson(
          "Améliorer en continu et fidéliser",
          `<h3>Remonter à la source</h3>
<p>Chaque demande est un symptôme. Classez-les par motif : retard de livraison, taille inadaptée, produit abîmé, information manquante. Les motifs les plus fréquents indiquent où agir : fiche produit, emballage, transporteur, fournisseur.</p>
<h3>Le cycle d'amélioration</h3>
<ol>
<li>Analyser les demandes du mois.</li>
<li>Choisir <strong>un ou deux problèmes</strong> prioritaires.</li>
<li>Mettre en place une correction.</li>
<li>Vérifier que le nombre de demandes diminue.</li>
</ol>
<h3>Fidéliser grâce au SAV</h3>
<ul>
<li>Un <strong>geste commercial</strong> bien dosé après un incident, comme un code de réduction.</li>
<li>Un <strong>suivi proactif</strong> : prévenir avant que le client n'écrive.</li>
<li>Remercier les clients qui laissent des avis, même critiques.</li>
</ul>
<p>Un incident bien résolu laisse souvent une meilleure impression qu'une commande sans histoire.</p>`,
        ),
      ],
      [
        sc(
          "Que mesure le NPS ?",
          ["La probabilité de recommander la boutique", "Le nombre de colis", "Le coût de l'emballage", "Le temps de chargement du site"],
          0,
        ),
        sc(
          "Que faire pour réduire des retours liés à la taille ?",
          ["Améliorer les guides de tailles sur les fiches", "Supprimer les retours", "Cacher les tailles", "Augmenter les prix"],
          0,
        ),
        vf(
          "Un indicateur est utile s'il déclenche une action d'amélioration.",
          true,
        ),
      ],
    ),
  ],
  exam: [
    sc(
      "Pourquoi une politique de retour doit-elle être visible ?",
      ["Pour rassurer le client avant l'achat", "Pour décourager les commandes", "Pour supprimer le SAV", "Pour réduire le catalogue"],
      0,
    ),
    mc(
      "Quels éléments préciser dans une politique de retour ?",
      ["Le délai de demande", "L'état exigé du produit", "Les produits exclus", "Le secret de la formule du fournisseur"],
      [0, 1, 2],
    ),
    sc(
      "Quel délai de réponse est souvent fixé comme objectif ?",
      ["Moins de 24 heures", "Un mois", "Une année", "Aucun délai"],
      0,
    ),
    sc(
      "Que signifie reconnaître le désagrément du client ?",
      ["Montrer qu'on comprend sa situation", "Lui donner tort", "Ignorer son message", "Le bloquer"],
      0,
    ),
    vf(
      "Réparer d'abord le problème du client puis chercher le responsable est une bonne approche.",
      true,
    ),
    sc(
      "Pour un produit défectueux, que demander simplement au client ?",
      ["Une photo", "Un certificat notarié", "Un paiement supplémentaire", "Rien du tout jamais"],
      0,
    ),
    sc(
      "À quoi sert le classement des demandes par motif ?",
      ["À repérer où agir pour réduire les problèmes", "À supprimer les clients", "À cacher les erreurs", "À augmenter les retards"],
      0,
    ),
    sc(
      "Quel est un exemple de suivi proactif ?",
      ["Prévenir d'un retard avant que le client n'écrive", "Attendre la plainte", "Ne pas communiquer", "Retirer le numéro de suivi"],
      0,
    ),
  ],
};

export const MKT_4_COURSES: SeedCourse[] = [
  SHOPIFY,
  WOOCOMMERCE,
  LOGISTIQUE,
  MARKETPLACES,
  DROPSHIPPING,
  PAIEMENT,
  MARKETING_LOCAL,
  EVENEMENTIEL,
  MERCHANDISING,
  OMNICANAL,
  SAV,
];
