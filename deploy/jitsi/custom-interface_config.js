// Habillage « LMS SAAS » de l'interface Jitsi. Ajouté à interface_config.js au démarrage de jitsi-web
// (monté en /config/custom-interface_config.js par docker-compose.jitsi.yml).
interfaceConfig.APP_NAME = 'LMS SAAS';
interfaceConfig.NATIVE_APP_NAME = 'LMS SAAS';
interfaceConfig.PROVIDER_NAME = 'LMS SAAS';
// Retire le logo et le lien Jitsi du coin de l'écran.
interfaceConfig.SHOW_JITSI_WATERMARK = false;
interfaceConfig.SHOW_BRAND_WATERMARK = false;
interfaceConfig.SHOW_WATERMARK_FOR_GUESTS = false;
interfaceConfig.JITSI_WATERMARK_LINK = '';
interfaceConfig.DEFAULT_REMOTE_DISPLAY_NAME = 'Participant';
interfaceConfig.DEFAULT_LOCAL_DISPLAY_NAME = 'moi';
// Pas de publicité pour l'application mobile Jitsi.
interfaceConfig.MOBILE_APP_PROMO = false;
