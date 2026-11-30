// Carlcare · assistant après-vente WhatsApp
(function () {
  'use strict';
  var I = window.ico;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // icônes posées dans le HTML
  $$('i[data-i]').forEach(function (n) {
    var c = n.getAttribute('class');
    n.outerHTML = I(n.getAttribute('data-i'), c || '');
  });

  /* ---------- vues ---------- */
  function vue() {
    var h = location.hash.slice(1);
    if (h !== 'carlcare') h = 'conversation';
    $('#v-conversation').hidden = h !== 'conversation';
    $('#v-carlcare').hidden = h !== 'carlcare';
    $$('#tabs a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-v') === h); });
    if (h === 'carlcare') tableau();
  }
  window.addEventListener('hashchange', function () { vue(); window.scrollTo(0, 0); });

  /* ---------- conversation ---------- */
  var chat = $('#chat'), st = $('#wa-st');
  var AUTO = /[?&]auto=1/.test(location.search);
  var run = 0, horloge;

  function hhmm() {
    var m = horloge.getMinutes();
    return horloge.getHours() + ':' + (m < 10 ? '0' : '') + m;
  }
  function avance(min) { horloge = new Date(horloge.getTime() + (min || 0) * 60000); }
  function bas() { chat.scrollTop = chat.scrollHeight; }
  function attend(ms, id) {
    return new Promise(function (ok, ko) { setTimeout(function () { id === run ? ok() : ko('stop'); }, AUTO ? 0 : ms); });
  }
  function bulle(cote, html) {
    var d = document.createElement('div');
    d.className = 'm ' + cote;
    d.innerHTML = html + '<span class="tm">' + hhmm() + (cote === 'out' ? I('check-check') : '') + '</span>';
    chat.appendChild(d); bas();
  }
  function sys(t) { var d = document.createElement('div'); d.className = 'm sys'; d.innerHTML = t; chat.appendChild(d); bas(); }

  function client(html, id, ms) {
    return attend(ms == null ? 900 : ms, id).then(function () { avance(0); bulle('out', html); });
  }
  function bot(html, id, ms) {
    return attend(450, id).then(function () {
      st.textContent = 'en train d\u2019écrire\u2026';
      var t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<span></span><span></span><span></span>';
      chat.appendChild(t); bas();
      return attend(ms || 1100, id).then(function () { t.remove(); st.textContent = 'en ligne'; bulle('in', html); });
    });
  }
  function choix(liste, id) {
    return attend(350, id).then(function () {
      return new Promise(function (ok) {
        var w = document.createElement('div'); w.className = 'chips';
        liste.forEach(function (c, k) {
          var b = document.createElement('button');
          b.innerHTML = (c.i ? I(c.i) : '') + c.t;
          b.addEventListener('click', function () {
            if (w.classList.contains('done')) return;
            w.classList.add('done'); b.classList.add('pick');
            $('#hint').textContent = 'Touchez les choix proposés dans la conversation.';
            ok({ k: k, c: c });
          });
          w.appendChild(b);
        });
        chat.appendChild(w); bas();
        $('#hint').textContent = 'À vous : touchez une réponse dans la conversation.';
        if (AUTO) w.querySelector('button').click();
      });
    }).then(function (r) { if (id !== run) throw 'stop'; avance(1); bulle('out', r.c.r || r.c.t); return r; });
  }

  var CARTE = function (rows, tot) {
    return '<div class="card-w">' + rows.map(function (r) { return '<div class="r"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') +
      (tot ? '<div class="r tot"><span>' + tot[0] + '</span><b>' + tot[1] + '</b></div>' : '') + '</div>';
  };
  var PHOTO = '<div class="photo"><svg viewBox="0 0 200 150"><rect x="62" y="12" width="76" height="126" rx="10" fill="#0b0f14" stroke="#566577" stroke-width="2"/>' +
    '<rect x="67" y="20" width="66" height="110" rx="4" fill="#1e2a38"/><g stroke="#cfd8e3" stroke-width="1.2" fill="none" opacity=".9">' +
    '<path d="M104 58 L80 30 M104 58 L128 36 M104 58 L72 76 M104 58 L130 84 M104 58 L96 122 M104 58 L118 120 M90 42 L84 50 M120 70 L128 64"/></g>' +
    '<circle cx="104" cy="58" r="3" fill="#cfd8e3"/></svg></div>';
  var VOIX = function (d) {
    var b = ''; for (var k = 0; k < 28; k++) { b += '<i style="height:' + (5 + Math.round(Math.abs(Math.sin(k * 1.7)) * 15)) + 'px"></i>'; }
    return '<div class="voice"><span class="pl">' + I('play') + '</span><span class="wv">' + b + '</span><span class="du">' + d + '</span></div>';
  };

  var CENTRES = [
    { t: 'Treichville · Carlcare Abidjan', i: 'map-pin', r: 'Treichville', a: 'Centre commercial Kobeissi, Bloc D, mezzanine, ex-gare de Bassam' },
    { t: 'Yopougon · Double Phone', i: 'map-pin', r: 'Yopougon', a: 'Yopougon Score, au marché Wakouboué' },
    { t: 'Adjamé · Double Phone', i: 'map-pin', r: 'Adjamé', a: 'Adjamé Mosquée, face à Côte d\u2019Ivoire Télécom' },
    { t: 'Cocody · ETS Sitcom', i: 'map-pin', r: 'Cocody Riviera 2', a: 'Rond-point de la Riviera 2' }
  ];

  var SCEN = {
    ecran: function (id) {
      var centre;
      return client('Bonsoir, l\u2019écran de mon TECNO SPARK 20 est cassé. Ça coûte combien pour changer ?', id, 500)
        .then(function () { return client(PHOTO + 'Voilà la photo', id, 700); })
        .then(function () { return bot('Bonsoir ! Désolé pour votre téléphone. Sur la photo, la vitre est fêlée depuis le haut : c\u2019est l\u2019écran complet qui se change.<span class="sm">Pour vérifier la garantie, envoyez-moi l\u2019IMEI : tapez <b>*#06#</b> sur le téléphone, ou regardez sur la boîte.</span>', id, 1500); })
        .then(function () { return client('35 829 611 047 362 8', id, 1400); })
        .then(function () {
          return bot('Merci. Voici ce que je trouve :' + CARTE([
            ['Modèle', 'TECNO SPARK 20 · 128 Go + 8 Go'], ['Acheté le', '14/03/2026'], ['Garantie', 'jusqu\u2019au 14/04/2027']
          ]) + '<span class="badge-ok">' + I('check') + 'Téléphone sous garantie</span> mais un écran cassé par un choc n\u2019est pas couvert par la garantie. La réparation est donc payante :' +
            CARTE([['Écran avec cadre', '7 000 à 9 500 F'], ['Main-d\u2019œuvre', '2 000 F']], ['Total indicatif', '9 000 à 11 500 F']) +
            '<span class="sm">Le prix exact est confirmé par le technicien au centre, avant toute réparation.</span>', id, 1800);
        })
        .then(function () { return bot('Vous voulez déposer le téléphone dans quel centre ?', id, 700); })
        .then(function () { return choix(CENTRES.concat([{ t: 'Autre commune', i: 'search', r: 'Autre commune' }]), id); })
        .then(function (r) {
          if (r.k === 4) {
            return bot('Pas de souci. Dites-moi votre commune, je vous indique le point Carlcare le plus proche.', id)
              .then(function () { return client('Je suis à Treichville finalement', id); })
              .then(function () { centre = CENTRES[0]; });
          }
          centre = r.c;
        })
        .then(function () { return bot('Très bien : <b>' + centre.r + '</b>, ' + centre.a + '.<br>Je vous propose ces créneaux :', id); })
        .then(function () { return choix([{ t: 'Demain mardi · 9 h 30', i: 'calendar-clock' }, { t: 'Demain mardi · 14 h 00', i: 'calendar-clock' }, { t: 'Mercredi · 10 h 00', i: 'calendar-clock' }, { t: 'Autre moment', i: 'calendar-days' }], id); })
        .then(function (r) {
          var cr = r.k === 3 ? 'Jeudi · 11 h 00' : r.c.t;
          var p = r.k === 3 ? bot('D\u2019accord. Le prochain créneau libre après mercredi est <b>jeudi à 11 h 00</b>. Je le garde pour vous ?', id).then(function () { return client('Oui c\u2019est bon', id); }) : Promise.resolve();
          return p.then(function () {
            return bot('C\u2019est noté ! ' + I('circle-check-big') + CARTE([['Rendez-vous', cr], ['Centre', centre.r], ['Réparation', 'Écran SPARK 20'], ['Référence', 'RDV-ABJ-58214']]) +
              'À apporter : le téléphone, son chargeur et la facture d\u2019achat. Je vous envoie un rappel la veille. Bonne soirée !', id, 1400);
          });
        })
        .then(function () { return client('Merci beaucoup', id, 1200); });
    },

    suivi: function (id) {
      return client('Bonjour, je veux savoir où en est mon téléphone. Ticket RT2611280153', id, 500)
        .then(function () {
          return bot('Bonjour ! Votre Infinix HOT 40i est bien chez nous, au centre de Treichville. Voici où on en est :' +
            '<ul class="steps"><li class="ok"><span class="d"></span>Déposé le 28/11 à 10 h 12</li><li class="ok"><span class="d"></span>Diagnostic : connecteur de charge</li>' +
            '<li class="ok"><span class="d"></span>Pièce reçue le 29/11</li><li class="now"><span class="d"></span>Réparation en cours</li><li><span class="d"></span>Prêt à récupérer</li></ul>' +
            'Il devrait être prêt <b>demain à partir de 14 h</b>. Réparation sous garantie : <b>0 F</b> à payer.', id, 1700);
        })
        .then(function () { return bot('Je vous préviens ici dès qu\u2019il est prêt ?', id, 600); })
        .then(function () { return choix([{ t: 'Oui, prévenez-moi', i: 'bell-ring' }, { t: 'Quelqu\u2019un d\u2019autre va le récupérer', i: 'user-round' }, { t: 'Parler à un conseiller', i: 'headset' }], id); })
        .then(function (r) {
          if (r.k === 0) return bot('C\u2019est entendu, je vous écris dès que c\u2019est prêt. Pensez à apporter le reçu de dépôt.', id);
          if (r.k === 1) return bot('Pas de problème. La personne présente le reçu de dépôt et sa pièce d\u2019identité, avec une copie de la vôtre. Je vous préviens ici dès que c\u2019est prêt.', id);
          return bot('Je vous mets en relation avec un conseiller du centre de Treichville. Il a déjà votre dossier, vous n\u2019aurez rien à répéter.', id)
            .then(function () { sys(I('headset') + ' Conversation transmise à un conseiller'); });
        })
        .then(function () {
          avance(1260);
          return attend(1500, id).then(function () {
            var d = document.createElement('div'); d.className = 'day'; d.textContent = 'DEMAIN'; chat.appendChild(d); bas();
          });
        })
        .then(function () { return bot('Bonne nouvelle : votre Infinix HOT 40i est <b>prêt</b> ' + I('circle-check-big') + '<br>Centre de Treichville, Kobeissi Bloc D. Le technicien a testé la charge : tout est en ordre.', id, 1200); });
    },

    vocal: function (id) {
      return client(VOIX('0:19') + '<span class="trans">« Bonjour, mon itel là, la batterie finit trop vite. Le matin je charge, à midi c\u2019est déjà fini. Je l\u2019ai acheté y a pas longtemps hein. »</span>', id, 500)
        .then(function () { return bot('Bonjour ! J\u2019ai bien écouté votre message : la batterie de votre itel se vide en une demi-journée. On va regarder ça.<span class="sm">Envoyez-moi l\u2019IMEI (tapez <b>*#06#</b>), je vérifie la garantie.</span>', id, 1500); })
        .then(function () { return client('86 042 307 115 893 4', id, 1300); })
        .then(function () {
          return bot(CARTE([['Modèle', 'itel A70 · 128 Go'], ['Acheté le', '02/07/2026'], ['Garantie', 'jusqu\u2019au 02/08/2027']]) +
            '<span class="badge-ok">' + I('check') + 'Sous garantie</span> La batterie a la même garantie que le téléphone. Si le technicien confirme un défaut, le changement est <b>sans frais</b>.', id, 1600);
        })
        .then(function () { return bot('En attendant, deux réglages qui aident souvent :<span class="sm">1. Paramètres › Batterie › activez l\u2019économie d\u2019énergie.<br>2. Fermez les applications qui tournent en arrière-plan.</span>Vous voulez passer au centre pour un contrôle ?', id, 1300); })
        .then(function () { return choix([{ t: 'Oui, prendre rendez-vous', i: 'calendar-clock' }, { t: 'Je teste d\u2019abord les réglages', i: 'refresh-cw' }], id); })
        .then(function (r) {
          if (r.k === 1) return bot('Très bien. Si rien ne change d\u2019ici 2 jours, écrivez-moi « batterie » et je vous réserve un créneau directement.', id);
          return bot('Quel centre vous arrange ?', id).then(function () { return choix(CENTRES.slice(0, 3).concat([{ t: 'Autre commune', i: 'search' }]), id); })
            .then(function (c) {
              var n = c.k === 3 ? CENTRES[0] : c.c;
              return bot('Réservé ' + I('circle-check-big') + CARTE([['Rendez-vous', 'Demain · 10 h 30'], ['Centre', n.r], ['Motif', 'Contrôle batterie itel A70'], ['Référence', 'RDV-ABJ-58231']]) + 'Apportez le téléphone et la facture. Contrôle sous garantie : rien à payer.', id, 1300);
            });
        });
    },

    colere: function (id) {
      return client('C\u2019est la 3e fois que je dépose mon Infinix chez vous pour le même problème !! Il s\u2019éteint encore tout seul. Vous vous foutez de moi ou quoi ???', id, 500)
        .then(function () { return bot('Je comprends votre colère, et vous avez raison d\u2019être fâché : trois dépôts pour la même panne, ce n\u2019est pas normal. Je vous passe tout de suite à un conseiller, avec votre dossier complet. Vous n\u2019aurez rien à répéter.', id, 1500); })
        .then(function () { return bot('Pour qu\u2019il vous rappelle au bon moment :', id, 600); })
        .then(function () { return choix([{ t: 'Écrire ici, maintenant', i: 'message-circle' }, { t: 'Être rappelé dans l\u2019heure', i: 'phone' }], id); })
        .then(function (r) {
          sys(I('headset') + ' Transmis à un conseiller · priorité haute');
          return attend(900, id).then(function () {
            bulle('in', '<b>Résumé transmis au conseiller</b>' + CARTE([['Téléphone', 'Infinix HOT 40i'], ['Historique', '3 dépôts : 12/09, 21/10, 18/11'], ['Panne', 's\u2019éteint seul (redémarrages)'], ['Garantie', 'valide jusqu\u2019au 05/06/2027'], ['Humeur', 'très mécontent'], ['Souhait', r.k === 0 ? 'réponse écrite immédiate' : 'rappel dans l\u2019heure']]));
          });
        })
        .then(function () { avance(2); return bot('Bonsoir, ici Aïssata, conseillère Carlcare. J\u2019ai votre dossier sous les yeux, toutes nos excuses. On ne va pas refaire la même réparation : je demande au chef d\u2019atelier d\u2019examiner votre téléphone en priorité, et je reviens vers vous ce soir avec une solution.', id, 1900); })
        .then(function () { return client('Ok merci, j\u2019attends', id, 1300); });
    }
  };

  var courant = 'ecran';
  function joue(s) {
    courant = s; run++; var id = run;
    horloge = new Date(2026, 10, 30, 18, 42);
    chat.innerHTML = '<div class="day">AUJOURD\u2019HUI</div>';
    st.textContent = 'compte professionnel';
    $$('#scen button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === s); });
    $('#hint').textContent = 'Touchez les choix proposés dans la conversation.';
    SCEN[s](id).then(function () { if (id === run) { st.textContent = 'en ligne'; $('#hint').textContent = 'Scénario terminé. Essayez-en un autre.'; } })
      .catch(function (e) { if (e !== 'stop') throw e; });
  }
  $$('#scen button').forEach(function (b) { b.addEventListener('click', function () { joue(b.getAttribute('data-s')); }); });
  $('#replay').addEventListener('click', function () { joue(courant); });

  /* ---------- tableau Carlcare ---------- */
  var fait = false;
  function tableau() {
    if (fait) return; fait = true;
    var L = [
      ['Kouadio A.', '07 •• •• 12 48', 'TECNO', 'SPARK 20', 'Écran cassé', 'rdv', 'RDV pris', '3 s'],
      ['Mariam T.', '05 •• •• 77 03', 'Infinix', 'HOT 40i', 'Suivi réparation', 'ok', 'Réglé', '2 s'],
      ['Yao K.', '01 •• •• 40 19', 'itel', 'A70', 'Batterie', 'rdv', 'RDV pris', '4 s'],
      ['Fatou D.', '07 •• •• 98 52', 'Infinix', 'HOT 40i', 'Panne répétée', 'wait', 'En attente', '5 s'],
      ['Serge B.', '05 •• •• 21 66', 'TECNO', 'CAMON 30', 'Garantie', 'ok', 'Réglé', '3 s'],
      ['Aya N.', '07 •• •• 63 30', 'itel', 'S24', 'Prix d\u2019une pièce', 'ok', 'Réglé', '2 s'],
      ['Ibrahim C.', '01 •• •• 05 87', 'TECNO', 'POVA 6', 'Remboursement', 'hum', 'Conseiller', '4 s'],
      ['Adjoua M.', '05 •• •• 49 14', 'Infinix', 'NOTE 40', 'Centre le plus proche', 'ok', 'Réglé', '3 s'],
      ['Koffi E.', '07 •• •• 30 71', 'TECNO', 'SPARK 20', 'Écran cassé', 'rdv', 'RDV pris', '3 s'],
      ['Bintou S.', '01 •• •• 82 25', 'itel', 'A70', 'Ne charge plus', 'hum', 'Conseiller', '6 s']
    ];
    var h = ['18:41', '18:38', '18:33', '18:31', '18:26', '18:20', '18:17', '18:12', '18:05', '17:58'];
    $('#tbl').innerHTML = '<thead><tr><th>Client</th><th>Appareil</th><th>Motif</th><th>Statut</th><th>1re réponse</th><th>Heure</th></tr></thead><tbody>' +
      L.map(function (r, k) {
        return '<tr><td class="cl"><b>' + r[0] + '</b><small>+225 ' + r[1] + '</small></td><td>' + r[3] + '<span class="br ' + r[2] + '">' + r[2] + '</span></td><td>' + r[4] +
          '</td><td><span class="st ' + r[5] + '">' + r[6] + '</span></td><td>' + r[7] + '</td><td>' + h[k] + '</td></tr>';
      }).join('') + '</tbody>';

    var Q = [
      { n: 'Fatou D.', m: 'Infinix HOT 40i · Treichville', w: 'attend depuis 4 min', hot: 1, s: '<b>3e dépôt</b> pour la même panne (s\u2019éteint seul). Très mécontente. Souhaite une réponse écrite ce soir.' },
      { n: 'Ibrahim C.', m: 'TECNO POVA 6 · Yopougon', w: 'attend depuis 2 min', s: 'Demande un <b>remboursement</b> : téléphone acheté il y a 9 jours, écran qui clignote. Facture jointe.' },
      { n: 'Bintou S.', m: 'itel A70 · Adjamé', w: 'attend depuis 1 min', s: 'Ne charge plus après une chute dans l\u2019eau. <b>Hors garantie</b> (contact liquide), veut un devis.' }
    ];
    $('#qn').textContent = '6 en attente · 3 affichés';
    $('#queue').innerHTML = Q.map(function (q) {
      return '<div class="q' + (q.hot ? ' hot' : '') + '"><div class="qh"><b>' + q.n + '</b><span class="qw">' + I('clock') + q.w + '</span></div><div class="qm">' + q.m +
        '</div><div class="qs">' + q.s + '</div><div class="qa"><span class="p">' + I('message-circle') + 'Répondre</span><span>' + I('phone') + 'Rappeler</span></div></div>';
    }).join('');

    var M = [['Écran cassé', 398], ['Batterie, charge', 257], ['Garantie', 193], ['Suivi de réparation', 167], ['Centre, horaires', 141], ['Prix d\u2019une pièce', 77], ['Autre', 51]];
    $('#ch-motifs').innerHTML = M.map(function (r) {
      return '<div class="hb"><span class="lb">' + r[0] + '</span><span class="tr"><i style="width:' + (r[1] / 398 * 100).toFixed(1) + '%"></i></span><span class="vl">' + Math.round(r[1] / 1284 * 100) + ' %</span></div>';
    }).join('');

    var D = [['< 10 s', 71], ['10 s-1 min', 6], ['1-5 min', 11], ['5-15 min', 9], ['> 15 min', 3]];
    var col = ['#0B63CE', '#4C8FE0', '#8DB8EE', '#F7B955', '#F04438'];
    $('#ch-delais').innerHTML = '<div class="vb">' + D.map(function (r, k) {
      return '<div class="c"><b>' + r[1] + ' %</b><i style="height:' + (r[1] / 71 * 82 + 4).toFixed(0) + '%;background:' + col[k] + '"></i></div>';
    }).join('') + '</div><div class="vbl">' + D.map(function (r) { return '<span>' + r[0] + '</span>'; }).join('') + '</div>';

    var C = [['Treichville', 162], ['Yopougon', 118], ['Adjamé', 96], ['Cocody Riviera 2', 54]];
    $('#ch-centres').innerHTML = C.map(function (r) {
      return '<div class="hb"><span class="lb">' + r[0] + '</span><span class="tr"><i style="width:' + (r[1] / 162 * 100).toFixed(1) + '%;background:#1BA35A"></i></span><span class="vl">' + r[1] + '</span></div>';
    }).join('');

    var S = [['Très satisfait', 251, '#12B76A'], ['Satisfait', 109, '#6CE9A6'], ['Neutre', 33, '#D0D5DD'], ['Pas satisfait', 25, '#F04438']];
    var tot = 418, a = 0, R = 52, P = 2 * Math.PI * R, arcs = '';
    S.forEach(function (s) {
      var l = s[1] / tot * P;
      arcs += '<circle cx="75" cy="75" r="' + R + '" fill="none" stroke="' + s[2] + '" stroke-width="20" stroke-dasharray="' + l.toFixed(2) + ' ' + (P - l).toFixed(2) + '" stroke-dashoffset="' + (-a).toFixed(2) + '" transform="rotate(-90 75 75)"/>';
      a += l;
    });
    $('#ch-satis').innerHTML = '<div class="donut"><svg viewBox="0 0 150 150">' + arcs + '<text x="75" y="72" text-anchor="middle" font-size="26" font-weight="700" fill="#101828" font-family="Inter,sans-serif">86 %</text><text x="75" y="92" text-anchor="middle" font-size="11" fill="#667085" font-family="Inter,sans-serif">satisfaits</text></svg><div class="lg">' +
      S.map(function (s) { return '<div><i style="background:' + s[2] + '"></i>' + s[0] + '<b>' + Math.round(s[1] / tot * 100) + ' %</b></div>'; }).join('') + '</div></div>';
  }

  vue();
  joue('ecran');
})();
