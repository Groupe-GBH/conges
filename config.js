/* Adresse de l'application Notes de frais (Apps Script), sans rien après « /exec ».
   C'est le même déploiement que l'appli actuelle : la V9.6 (Code.gs) y ajoute la petite API utilisée ici. */
window.CONFIG = {
  api: 'https://script.google.com/macros/s/AKfycbzANCUFLFXbfMkHLZsgrWgVh7FT81AcCMFfmzs526D3AD6U7-2dqalQLNbna0BRaqcqXQ/exec',
  version: 'test-1',
  /* true = MODE TEST : la demande est vérifiée et son PDF fabriqué sur le serveur, mais rien n'est enregistré ni envoyé
     (ni ligne dans le classeur, ni mail au responsable, ni récapitulatif à Virginia). Passer à false pour la mise en service. */
  simulation: true
};
