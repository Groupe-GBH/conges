/* Mon espace GBH — réglages.
   api : adresse de l'application Notes de frais (Apps Script) du nouveau classeur GBH (V10), sans rien après « /exec ». L'adresse de l'outil des heures n'est pas ici :
         le serveur la donne à chaque salarié qui a la case « Pointage heures » cochée (lien signé, comme « Mes heures » aujourd'hui).
   simulation : true = MODE TEST — tout est contrôlé par les serveurs, mais RIEN n'est enregistré ni envoyé
         (ni heures écrites, ni arrêt envoyé, ni demande de congés). Passer à false pour la mise en service. */
window.CONFIG = {
  api: 'https://script.google.com/macros/s/AKfycbxUhhDekRGjrBGgAg1HmRK5yZAQpdu6uzCeMu8xjiOE2AZV1g8VCdRfDp9LAs9fmBfMxA/exec',   // adresse /exec de l'application Notes de frais du NOUVEAU classeur GBH
  version: 'V3',
  simulation: false
};
