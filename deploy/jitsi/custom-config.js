// Ajouté à config.js au démarrage de jitsi-web (monté en /config/custom-config.js).
// Pas de page « installez l'application mobile Jitsi » : on reste dans le navigateur.
config.disableDeepLinking = true;
config.defaultLogoUrl = 'images/watermark.svg';
// Accueil : pas de formulaire « Démarrer la conférence » (il permettrait à n'importe qui de créer une salle) ;
// on renvoie vers la page d'accueil de la plateforme.
config.welcomePage = { disabled: false };
// Couleurs de la charte (boutons, liens, focus) de l'écran de connexion et de la salle.
config.dynamicBrandingUrl = '/static/lms/branding.json';
