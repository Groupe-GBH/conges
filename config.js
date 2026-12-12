/* Mon espace GBH — réglages.
   api : adresse de l'application Notes de frais (Apps Script) du nouveau classeur GBH (V10), sans rien après « /exec ». L'adresse de l'outil des heures n'est pas ici :
         le serveur la donne à chaque salarié qui a la case « Pointage heures » cochée (lien signé, comme « Mes heures » aujourd'hui).
   simulation : true = MODE TEST — tout est contrôlé par les serveurs, mais RIEN n'est enregistré ni envoyé
         (ni heures écrites, ni arrêt envoyé, ni demande de congés). Passer à false pour la mise en service. */
window.CONFIG = {
  api: 'COLLER_ICI_L_ADRESSE_DU_NOUVEAU_CLASSEUR_GBH',   // adresse /exec de l'application Notes de frais du NOUVEAU classeur GBH
  version: 'V3',
  simulation: false
};
