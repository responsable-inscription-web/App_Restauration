/* Popote — données de démonstration, entièrement fictives.
 * Nombres de repas : laissés en « [N] » tant qu'ils ne viennent pas de KBS2.
 * Prénoms : « Prénom » ou noms marqués (fictif).
 */
window.POPOTE_DONNEES = {
  semaineParDefaut: '51/26',

  /* Les semaines ouvertes en même temps. fait = nombre d'étapes du cycle terminées (sur 13). */
  semaines: [
    { num: '50/26', etiquette: 'semaine en cours', etat: 'service', dates: '11 → 17 déc.', fait: 13 },
    { num: '51/26', etiquette: 'en préparation', etat: 'prepa', dates: '18 → 24 déc.', fait: 6 },
    { num: '52/26', etiquette: 'menu en cours', etat: 'menu', dates: '25 → 31 déc.', fait: 2 },
    { num: '01/27', etiquette: 'pas commencée', etat: 'vide', dates: '1 → 7 janv.', fait: 0 }
  ],
  etatsSemaine: {
    service: ['Semaine en cours', 'ok'], prepa: ['En préparation', 'accent'],
    menu: ['Menu en cours', 'attention'], vide: ['Pas commencée', '']
  },

  /* Cycle de la semaine : numéro d'étape, libellé court. */
  etapes: [['0', 'Nouvelle semaine'], ['1', 'Listes'], ['1b', 'Aléatoire'], ['2b', 'Repas'], ['2', 'Valider'], ['2c', 'Inventaire'],
    ['3', 'Besoins'], ['4', 'Courses'], ['5', 'Drive Hyper U'], ['6', 'Mme Ledru'], ['7', 'Cadencier'], ['7b', 'Gmail'], ['8', 'Imprimer']],

  /* Semaine de production : vendredi → jeudi. */
  jours: ['Ven. 18', 'Sam. 19', 'Dim. 20', 'Lun. 21', 'Mar. 22', 'Mer. 23', 'Jeu. 24'],
  themes: ['', '', '', '', '', '', 'Réveillon'],

  /* Menu de la semaine 51/26 : [haut, bas] ; « Repas complet » en haut = une seule recette. */
  menu: {
    midi: [['Velouté de potimarron', 'Dahl de lentilles corail'], ['Repas complet', 'Couscous de légumes'], ['Houmous, crudités', 'Gratin dauphinois'],
      ['Salade de lentilles', 'Chili sin carne'], ['Repas complet', 'Pizza maison'], ['Taboulé', 'Falafels, tahini'], ['Œufs mimosa', 'Hachis parmentier végétal']],
    soir: [['Carottes au cumin', 'Lasagnes aux épinards'], ['Soupe de pois chiches', 'Tajine de légumes'], ['Velouté de poireaux', 'Risotto aux champignons'],
      ['Crème de courgettes', 'Pâtes au pesto'], ['Minestrone', 'Polenta, légumes rôtis'], ['Soupe à l’oignon', 'Tarte aux poireaux'], ['Velouté de châtaignes', 'Wellington de légumes']]
  },
  /* Chefs lus dans la ROTA (lundi soir : personne). */
  chefs: { midi: ['Prénom', 'Prénom', 'Prénom', 'Prénom', 'Prénom', 'Prénom', 'Prénom'], soir: ['Prénom', 'Prénom', 'Prénom', '', 'Prénom', 'Prénom', 'Prénom'] },

  /* Recettes validées proposées quand on change une case. */
  recettesValidees: ['Curry vert de légumes', 'Gnocchis à la sauge', 'Moussaka végétale', 'Chakchouka', 'Gratin de chou-fleur',
    'Soupe de lentilles', 'Salade de betteraves', 'Riz cantonais aux légumes', 'Dahl de lentilles corail', 'Lasagnes aux épinards'],

  /* Fournisseurs, dans l'ordre de passage des commandes. */
  fournisseurs: [
    { id: 'drive', ordre: '5', nom: 'Drive Hyper U', mode: 'Liste PDF à cocher' },
    { id: 'ledru', ordre: '6', nom: 'Mme Ledru', mode: 'SMS + QR code' },
    { id: 'cadencier', ordre: '7', nom: 'Cadencier Hyper U', mode: 'Bon PDF + brouillon Gmail' },
    { id: 'promocash', ordre: '', nom: 'Promocash', mode: 'Bon PDF' },
    { id: 'manjushri', ordre: '', nom: 'Manjushri', mode: 'Manuel' },
    { id: 'sans', ordre: '', nom: 'Sans fournisseur', mode: 'Lignes à classer' }
  ],

  /* Les 14 allergènes réglementaires. */
  allergenes: ['Gluten', 'Crustacés', 'Œufs', 'Poissons', 'Arachides', 'Soja', 'Lait', 'Fruits à coque', 'Céleri', 'Moutarde', 'Sésame', 'Sulfites', 'Lupin', 'Mollusques']
};
