/* Popote — appli de comptage pour téléphone (étape 2c). Écran plein, sans menu latéral. */
(function () {
  const ZONES = ['Réserve', 'Chambre froide', 'Légumes', 'Congélateur'];
  const LISTE = [['Beurre', 'besoin 2,4 kg · dernier 3 kg', '3', 'ok'], ['Crème végétale', 'besoin 6 L · dernier 2 L', '2', 'manque'], ['Feta', 'besoin 1,8 kg · DLC courte', '2', 'ok'],
    ['Lait de coco', 'besoin 46 boîtes · dernier 9', '12', 'manque'], ['Ricotta', 'besoin 2,9 kg · dernier 3 kg', '3', 'ok'], ['Tofu ferme', 'besoin 4 kg · non compté', '—', 'vide'], ['Tofu soyeux', 'besoin 0,4 kg · épuisé', '0', 'manque']];
  const BORD = { ok: 'var(--vert)', manque: 'var(--rouge)', vide: 'var(--trait-fort)' };
  const BESOIN = 46, KG_PAR_BOITE = 0.4;
  const COUL = { ok: ['var(--vert-fond)', 'var(--vert)'], accent: ['#FDEBDD', '#A14B12'], attention: ['var(--orange-fond)', '#7A5600'], '': ['#EEF0F2', '#4A535C'] };

  Popote.ecran('comptage', {
    titre: 'Comptage',
    nav: 'inventaire',
    sansNav: true,
    formes: [['scan', 'Scan'], ['liste', 'Liste']],
    etat: () => ({ popup: true, sem: null, zone: 'Chambre froide', qte: 12, kg: false, attente: 12, epuise: false }),
    actions: {
      ouvrir(e) { e.popup = true; },
      semaine(e, d) { e.sem = d.num; },
      fermer(e) { e.popup = false; },
      zone(e, d) { e.zone = d.zone; },
      unite(e) { e.kg = !e.kg; },
      moins(e) { e.qte = Math.max(0, e.qte - 1); e.epuise = false; },
      plus(e) { e.qte += 1; e.epuise = false; },
      saisie(e, d) {
        const v = parseFloat(String(d.valeur).replace(',', '.'));
        if (!Number.isNaN(v) && v >= 0) e.qte = e.kg ? Math.round(v / KG_PAR_BOITE) : Math.round(v);
        e.epuise = false;
      },
      epuise(e, d, el, ev, P) { e.qte = 0; e.epuise = true; P.message('Lait de coco noté épuisé (0, pas « non compté »).'); },
      enregistrer(e, d, el, ev, P) { e.attente += 1; P.message('Enregistré sur le téléphone — à synchroniser.'); },
      note(e, d, el, ev, P) { P.message('Démo : une note (post-it) serait ajoutée à ce produit.'); return false; },
      synchroniser(e, d, el, ev, P) {
        const n = e.attente; e.attente = 0;
        P.message(n ? n + ' saisies envoyées. Seuls les produits comptés sont remplacés.' : 'Rien à synchroniser.');
      }
    },
    rendu(e, P) {
      const h = P.h;
      const semaines = P.D.semaines || [];
      const num = e.sem || P.semaine().num;
      const sem = semaines.find(s => s.num === num) || semaines[0] || { num, dates: '' };
      const scan = P.forme('comptage') !== 'liste';

      const valeur = e.kg ? String(Math.round(e.qte * KG_PAR_BOITE * 10) / 10).replace('.', ',') : String(e.qte);
      const manque = BESOIN - e.qte;
      const verdict = manque > 0
        ? `<div style="background: #FDECEA; color: var(--rouge); border-radius: 6px; padding: 8px 10px; font-weight: 700; text-align: center">Manque ${manque} boîtes</div>`
        : `<div style="background: var(--vert-fond); color: var(--vert); border-radius: 6px; padding: 8px 10px; font-weight: 700; text-align: center">Couvre le besoin</div>`;
      const btnRond = (act, lib, signe) => `<button type="button" data-action="${act}" aria-label="${lib}" style="width: 52px; height: 52px; border-radius: 8px; border: 1.5px solid var(--ardoise); background: #fff; font-size: 26px; font-weight: 700; cursor: pointer">${signe}</button>`;

      const corpsScan = `<div style="flex: 1; min-height: 0; padding: 14px; display: flex; flex-direction: column; gap: 12px">
        <div style="background: #fff; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; gap: 10px; border-top: 4px solid var(--accent)">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px">
            <span style="font-family: var(--titre); font-weight: 700; font-size: 22px">Lait de coco</span>
            <button type="button" data-action="note" aria-label="Ajouter une note" style="width: 44px; height: 44px; border-radius: 6px; border: 1px solid var(--trait-fort); background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E2329" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></button>
          </div>
          <span style="font-size: 13px; color: var(--gris)">besoin ${BESOIN} boîtes · dernier comptage 9 boîtes</span>
          <div style="display: flex; align-items: center; justify-content: center; gap: 14px">
            ${btnRond('moins', 'Moins un', '−')}
            <label style="display: flex; flex-direction: column; align-items: center"><input value="${h(valeur)}" inputmode="decimal" aria-label="Quantité comptée" data-change="saisie" style="width: 110px; text-align: center; font-family: var(--titre); font-size: 36px; font-weight: 700; border: 0; border-bottom: 3px solid var(--ardoise); background: transparent"><span style="font-size: 12px; color: var(--gris)">${e.kg ? 'kg (1 boîte ≈ 0,4 kg)' : 'boîtes de 400 ml'}</span></label>
            ${btnRond('plus', 'Plus un', '+')}
          </div>
          ${verdict}
          <div style="display: flex; gap: 6px; flex-wrap: wrap"><span style="background: #FDE7D3; color: var(--orange); font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px">DLC courte</span><span style="background: #EEF0F2; color: #3C444C; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px">Carton entamé</span>${e.epuise ? '<span style="background: #FDECEA; color: var(--rouge); font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px">Épuisé</span>' : ''}</div>
          <div style="display: flex; gap: 8px">
            <button type="button" data-action="epuise" style="flex: 1; min-height: 48px; border-radius: 8px; border: 1.5px solid var(--rouge); background: #fff; color: var(--rouge); font-weight: 700; cursor: pointer">Épuisé</button>
            <button type="button" data-action="enregistrer" style="flex: 2; min-height: 48px; border-radius: 8px; border: 0; background: var(--ardoise); color: #fff; font-weight: 700; cursor: pointer">Enregistrer</button>
          </div>
        </div>
      </div>`;

      const corpsListe = `<div style="flex: 1; min-height: 0; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; overflow-y: auto">${LISTE.map(l => `
        <div style="background: #fff; border-left: 4px solid ${BORD[l[3]]}; border-radius: 8px; padding: 9px 12px; display: grid; grid-template-columns: minmax(0, 1fr) 74px; gap: 8px; align-items: center">
          <div style="display: flex; flex-direction: column"><span style="font-weight: 600">${h(l[0])}</span><span style="font-size: 12px; color: var(--gris)">${h(l[1])}</span></div>
          <span style="text-align: center; font-family: var(--titre); font-size: 20px; font-weight: 700; border-bottom: 2px solid var(--trait-fort)">${h(l[0] === 'Lait de coco' ? String(e.qte) : l[2])}</span>
        </div>`).join('')}</div>`;

      const popup = e.popup ? `<div style="position: absolute; inset: 0; background: rgba(30, 35, 41, .6); display: flex; align-items: flex-end">
        <section role="dialog" aria-modal="true" aria-labelledby="titre-semaine" style="width: 100%; background: #fff; border-radius: 16px 16px 0 0; padding: 20px 16px 18px; display: flex; flex-direction: column; gap: 12px">
          <div style="display: flex; flex-direction: column; gap: 2px">
            <h2 id="titre-semaine" style="font-size: 20px">Quelle semaine comptes-tu ?</h2>
            <span style="font-size: 13px; color: var(--gris)">Le comptage sert à calculer les besoins de cette semaine.</span>
          </div>
          <div role="radiogroup" aria-label="Semaine à compter" style="display: flex; flex-direction: column; gap: 8px">${semaines.map(s => {
            const on = s.num === sem.num;
            const et = (P.D.etatsSemaine || {})[s.etat] || [s.etiquette, ''];
            const c = COUL[et[1]] || COUL[''];
            return `<button type="button" role="radio" aria-checked="${on}" data-action="semaine" data-num="${h(s.num)}" style="min-height: 56px; text-align: left; color: var(--encre); background: ${on ? 'var(--fond)' : '#fff'}; border: ${on ? '2px solid var(--ardoise)' : '1px solid var(--trait-fort)'}; border-radius: 8px; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px; cursor: pointer">
              <span style="display: flex; flex-direction: column"><span style="font-family: var(--titre); font-weight: 700; font-size: 17px">${h(s.num)}</span><span style="font-size: 13px; color: var(--gris)">${h(s.dates)}</span></span>
              <span style="font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: ${c[0]}; color: ${c[1]}; white-space: nowrap">${h(et[0])}</span>
            </button>`;
          }).join('')}</div>
          <button type="button" data-action="fermer" style="min-height: 50px; background: var(--ardoise); color: #fff; border: 0; border-radius: 8px; font-weight: 700; cursor: pointer">Compter la semaine ${h(sem.num)}</button>
        </section>
      </div>` : '';

      return `
      <a href="#/inventaire" style="align-self: center; width: 100%; max-width: 390px; font-size: 13px; color: var(--gris)">← Retour à Popote</a>
      <div style="position: relative; width: 100%; max-width: 390px; height: 844px; max-height: calc(100vh - 120px); min-height: 620px; background: var(--fond); color: var(--encre); font-size: 15px; line-height: 1.35; display: flex; flex-direction: column; overflow: hidden; border-radius: 24px; border: 8px solid var(--ardoise); box-shadow: 0 10px 40px rgba(0,0,0,.18)">
        <div style="background: var(--ardoise); color: #fff; padding: 16px 16px 0; display: flex; flex-direction: column; gap: 10px">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
            <div style="display: flex; flex-direction: column"><span style="font-family: var(--titre); font-weight: 700; font-size: 19px">Popote · Comptage</span><span style="font-size: 12px; color: #A9B1B9">142 / 188 comptés</span></div>
            <button type="button" data-action="unite" aria-pressed="${e.kg}" style="background: transparent; color: #fff; border: 1px solid #5A636C; border-radius: 6px; padding: 0 10px; min-height: 44px; font-size: 13px; font-weight: 600; cursor: pointer">${e.kg ? 'en kg' : 'en boîtes'}</button>
          </div>
          <button type="button" data-action="ouvrir" aria-label="Semaine à compter : ${h(sem.num)}, changer" style="font-weight: 600; color: #fff; background: var(--ardoise-2); border: 1px solid var(--ardoise-trait); border-radius: 6px; padding: 0 10px; min-height: 44px; display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; cursor: pointer"><span>${h(sem.num)} · ${h(sem.dates)}</span><span style="font-size: 13px; color: #A9B1B9">Changer</span></button>
          <nav aria-label="Zones" style="display: flex; overflow-x: auto">${ZONES.map(z => {
            const on = z === e.zone;
            return `<button type="button" data-action="zone" data-zone="${h(z)}" aria-pressed="${on}" style="background: none; border: 0; border-bottom: 3px solid ${on ? 'var(--accent)' : 'transparent'}; color: ${on ? '#fff' : '#A9B1B9'}; font-weight: ${on ? 700 : 400}; padding: 10px; font-size: 14px; white-space: nowrap; cursor: pointer">${h(z)}</button>`;
          }).join('')}</nav>
        </div>
        ${scan ? corpsScan : corpsListe}
        <div style="background: #fff; border-top: 1px solid var(--trait); padding: 10px 14px 14px; display: flex; flex-direction: column; gap: 4px">
          <button type="button" data-action="synchroniser" style="min-height: 50px; background: var(--accent); color: var(--ardoise); border: 0; border-radius: 8px; font-weight: 700; cursor: pointer">Synchroniser (${e.attente} en attente)</button>
          <span style="font-size: 12px; color: var(--gris); text-align: center">Hors ligne : les saisies restent sur le téléphone.</span>
        </div>
        ${popup}
      </div>`;
    }
  });
})();
