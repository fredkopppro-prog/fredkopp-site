/* Les messages du formulaire arrivent sur fred.kopp.pro@gmail.com via Web3Forms (clé publique, sans secret). */
var FORM_ENDPOINT = 'https://api.web3forms.com/submit';
var FORM_KEY = 'd5e2c262-f07e-46d2-806e-05a1443e6813';
function sendForm(form) {
  var d = Object.fromEntries(new FormData(form));
  var p = { access_key: FORM_KEY, subject: d._subject || 'Nouveau message depuis fredkopp.com', from_name: 'fredkopp.com' };
  Object.keys(d).forEach(function (k) { if (k.charAt(0) !== '_') { p[k] = d[k]; } });
  if (d.email) { p.replyto = d.email; }
  if (d._honey) { p.botcheck = true; }
  return fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(p) })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) { throw new Error(); } return j; }); });
}

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

  /* Compteurs : la valeur finale est déjà dans la page, l'animation ne fait que la rejouer. */
  var counters = document.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window && counters.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var el = en.target;
        io.unobserve(el);
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var t0 = performance.now(), d = 1900;
        var step = function (t) {
          var p = Math.min(1, (t - t0) / d);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(Math.round(target * e)) + suffix;
          if (p < 1) { requestAnimationFrame(step); }
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* Formulaire : envoyé par Netlify Forms une fois en ligne ; en aperçu, simple message. */
  var form = document.getElementById('contact-form');
  if (form) {
    var live = /fredkopp\.(com|fr)$|github\.io$/.test(location.hostname);
    var msg = document.getElementById('form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!live) {
        msg.textContent = 'Aperçu : le formulaire sera actif une fois le site en ligne.';
        return;
      }
      sendForm(form)
        .then(function () {
          form.reset();
          msg.textContent = 'Merci, votre message est bien parti. Réponse sous 24 heures.';
        })
        .catch(function () {
          msg.textContent = "L'envoi n'a pas abouti. Écrivez directement à fred@fredkopp.com.";
        });
    });
  }

  var y = document.getElementById('year');
  if (y) { y.textContent = new Date().getFullYear(); }
})();

/* Pop-up « Démarrer un projet » : la page recule en 3D, la fenêtre arrive en pivotant. */
(function () {
  var EMAIL = 'fred@fredkopp.com';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); };
  var live = /fredkopp\.(com|fr)$|github\.io$/.test(location.hostname);

  /* La page entière dans un conteneur qui pourra reculer */
  var world = document.createElement('div');
  world.className = 'world';
  [].slice.call(document.body.children).forEach(function (el) {
    if (el.tagName !== 'SCRIPT') { world.appendChild(el); }
  });
  document.body.insertBefore(world, document.body.firstChild);

  var scrim = document.createElement('div'); scrim.className = 'p-scrim'; scrim.hidden = true;
  var pop = document.createElement('div');
  pop.className = 'pop'; pop.hidden = true; pop.tabIndex = -1;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'pop-t');
  pop.innerHTML =
    '<span class="glare" aria-hidden="true"></span>' +
    '<button class="pop-close" type="button" aria-label="Fermer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<form class="in form" id="pop-form" name="contact" novalidate>' +
      '<input type="hidden" name="_subject" value="Nouveau projet depuis fredkopp.com"><input type="hidden" name="_template" value="table"><input type="hidden" name="besoin" value="Créer ou refaire mon site">' +
      '<h2 class="pop-title" id="pop-t">Parlons de votre <em>projet.</em></h2>' +
      '<p class="pop-sub">Réponse sous 24 heures. Deux projets à la fois, pas plus.</p>' +
      '<div class="pop-chips" role="group" aria-label="Votre besoin">' +
        '<button type="button" class="pop-chip" aria-pressed="false" data-v="Un audit de mon site">Un audit</button>' +
        '<button type="button" class="pop-chip" aria-pressed="true" data-v="Créer ou refaire mon site">Un site</button>' +
        '<button type="button" class="pop-chip" aria-pressed="false" data-v="Une application">Une application</button>' +
      '</div>' +
      '<label for="pop-nom">Nom<input id="pop-nom" name="nom" autocomplete="name"></label>' +
      '<label for="pop-mail">E-mail<input id="pop-mail" name="email" type="email" autocomplete="email"></label>' +
      '<label for="pop-projet">Votre projet en quelques lignes<textarea id="pop-projet" name="projet"></textarea></label>' +
      '<div class="pop-actions"><button class="btn" type="submit">Envoyer</button><button class="btn btn--ghost" type="button" id="pop-mailbtn">Ouvrir ma messagerie</button></div>' +
      '<p class="pop-hint">Ou écrivez à <b>' + EMAIL + '</b> · <a href="https://calendar.app.google/M1YHv9GtAptPy2y47" target="_blank" rel="noopener">réservez un appel de 20 min</a></p>' +
      '<p class="form-msg" id="pop-msg" role="status" aria-live="polite"></p>' +
    '</form>';
  document.body.appendChild(scrim);
  document.body.appendChild(pop);

  var form = pop.querySelector('form'), msg = pop.querySelector('#pop-msg');
  var besoin = form.querySelector('input[name="besoin"]');
  var isOpen = false, busy = false, opener = null;

  form.querySelector('.pop-chips').addEventListener('click', function (e) {
    var b = e.target.closest('.pop-chip'); if (!b) { return; }
    form.querySelectorAll('.pop-chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true'); besoin.value = b.getAttribute('data-v');
  });
  function data() { return { besoin: besoin.value, nom: form.nom.value.trim(), email: form.email.value.trim(), projet: form.projet.value.trim() }; }
  function say(t, bad) { msg.style.color = bad ? '#A3261B' : ''; msg.textContent = t; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = data();
    if (!d.nom || !/^\S+@\S+\.\S+$/.test(d.email)) { say('Indiquez votre nom et un e-mail valide.', true); return; }
    if (!live) { say('Aperçu : le formulaire sera actif une fois le site en ligne.'); return; }
    sendForm(form)
      .then(function () { form.reset(); say('Merci, votre message est bien parti. Réponse sous 24 heures.'); })
      .catch(function () { say("L'envoi n'a pas abouti. Écrivez directement à " + EMAIL + '.', true); });
  });
  pop.querySelector('#pop-mailbtn').addEventListener('click', function () {
    var d = data();
    var subject = 'Nouveau projet · ' + d.besoin;
    var body = 'Bonjour Fred,\n\n' + (d.projet || '[Décrivez votre projet en quelques lignes]') + '\n\nBesoin : ' + d.besoin + '\n' + d.nom + '\n' + d.email;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    say('Votre messagerie devrait s’ouvrir. Sinon, écrivez à ' + EMAIL + '.');
  });

  function open(btn) {
    if (isOpen || busy) { return; }
    busy = true; opener = btn; say('');
    var want = btn.getAttribute('data-besoin');
    if (want) { form.querySelectorAll('.pop-chip').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-v') === want ? 'true' : 'false'); }); besoin.value = want; }
    var pre = btn.getAttribute('data-projet');
    if (pre && !form.projet.value) { form.projet.value = pre; }
    world.style.transformOrigin = '50% ' + (window.scrollY + window.innerHeight * 0.35) + 'px';
    document.documentElement.classList.add('portal-open');
    world.classList.add('away'); world.setAttribute('aria-hidden', 'true');
    scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add('on'); });
    wait(380).then(function () {
      pop.hidden = false; pop.classList.remove('show', 'sweep');
      pop.querySelectorAll('.in > *').forEach(function (c, i) { c.style.transitionDelay = (0.06 + i * 0.05) + 's'; });
      requestAnimationFrame(function () { requestAnimationFrame(function () { pop.classList.add('show', 'sweep'); }); });
      if (!reduce && pop.animate) {
        pop.animate([
          { transform: 'translate(-50%,-50%) perspective(1200px) translateZ(-1400px) rotateY(-75deg) rotateX(20deg)', opacity: 0, filter: 'blur(10px)' },
          { opacity: 1, filter: 'blur(0)', offset: 0.5 },
          { transform: 'translate(-50%,-50%) perspective(1200px) translateZ(60px) rotateY(6deg) rotateX(-2deg)', offset: 0.78 },
          { transform: 'translate(-50%,-50%) perspective(1200px) translateZ(0) rotateY(0) rotateX(0)', opacity: 1 }
        ], { duration: 1200, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      return wait(450);
    }).then(function () { if (window.matchMedia('(pointer: fine)').matches) { pop.querySelector('#pop-nom').focus({ preventScroll: true }); } else { pop.focus({ preventScroll: true }); } busy = false; isOpen = true; });
  }
  function close() {
    if (!isOpen) { return; }
    isOpen = false; busy = true;
    var a = (!reduce && pop.animate) ? pop.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: 'translate(-50%,-50%) scale(.85)', opacity: 0, filter: 'blur(8px)' }
    ], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }) : null;
    world.classList.remove('away'); world.removeAttribute('aria-hidden'); scrim.classList.remove('on');
    wait(900).then(function () {
      pop.hidden = true; pop.classList.remove('show', 'sweep'); if (a) { a.cancel(); }
      scrim.hidden = true; document.documentElement.classList.remove('portal-open'); world.style.transformOrigin = '';
      if (opener) { opener.focus({ preventScroll: true }); }
      busy = false;
    });
  }
  pop.querySelector('.pop-close').addEventListener('click', close);
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (!isOpen) { return; }
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') { return; }
    var f = [].filter.call(pop.querySelectorAll('button, input, textarea'), function (x) { return x.offsetParent !== null; });
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  document.querySelectorAll('a.btn[href$="#contact"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
  });
})();

/* Test de site instantané (Google PageSpeed Insights) */
(function () {
  var PSI_KEY = 'AIzaSyBydVZLVwWwKUcJzzHVqnY7aL21ZjU-oUk'; /* clé API Google gratuite, à ajouter pour lever la limite d'usage */
  var f = document.getElementById('psi-form'); if (!f) { return; }
  var input = document.getElementById('psi-url'), scan = document.getElementById('psi-scan'), err = document.getElementById('psi-err');
  var out = document.getElementById('psi-out'), rings = document.getElementById('psi-rings'), go = document.getElementById('psi-go');
  var cats = [['performance', 'Vitesse'], ['seo', 'Référencement'], ['accessibility', 'Accessibilité'], ['best-practices', 'Bonnes pratiques']];
  var defs = {
    'performance': 'Le temps que met votre site à s’afficher et à réagir sur un téléphone. Trop lent, et le visiteur repart avant de vous lire.',
    'seo': 'Les bases pour que Google trouve votre site, le comprenne et l’affiche bien dans ses résultats : titres, descriptions, liens.',
    'accessibility': 'Votre site est-il lisible et utilisable par tous ? Contrastes, taille des textes, boutons assez grands, et lecture possible pour les personnes malvoyantes.',
    'best-practices': 'La propreté technique : connexion sécurisée (HTTPS), pas d’erreurs, des technologies à jour. C’est ce qui inspire confiance aux navigateurs.'
  };
  var paliers = [[0, 49, 'Mauvais', '#FF7A6B'], [50, 89, 'À améliorer', '#F5A524'], [90, 100, 'Bon', '#4CC38A']];
  var color = function (v) { return v >= 90 ? '#4CC38A' : (v >= 50 ? '#F5A524' : '#FF7A6B'); };

  function normalize(u) {
    u = u.trim(); if (!u) { return ''; }
    if (!/^https?:\/\//i.test(u)) { u = 'https://' + u; }
    try { var x = new URL(u); return /\./.test(x.hostname) ? x.href : ''; } catch (e) { return ''; }
  }
  function verdict(s, sec) {
    var t = [];
    if (s.performance < 50 || sec >= 5) { t.push('Votre site met trop de temps à s’afficher sur téléphone : une partie de vos visiteurs part avant de le voir.'); }
    else if (s.performance < 90) { t.push('La vitesse sur téléphone est correcte, mais perfectible.'); }
    if (s.seo < 90) { t.push('Google comprend mal certaines pages : vous êtes moins bien placé que vous pourriez l’être.'); }
    if (s.accessibility < 80) { t.push('Une partie du site est difficile à lire ou à utiliser, surtout sur mobile.'); }
    if (!t.length) { t.push('Belle base technique. Reste à vérifier ce que Google ne mesure pas : votre message, votre parcours et la prise de contact.'); }
    return t.join(' ');
  }
  /* Ce que chaque note change pour le visiteur, en chiffres publiés (Google, Backlinko, OMS) : toujours affiché */
  function impact(s, sec) {
    var box = document.getElementById('psi-impact'), c = [];
    var t = sec ? String(sec.toFixed(1)).replace('.', ',') + ' s' : '';
    if (!sec) { /* pas de mesure : rien sur la vitesse */ }
    else if (sec >= 10) { c.push(['bad', '+123 %', 'de risque que le visiteur reparte : votre page met ' + t + ' à s’afficher, au lieu de 1 s.', 'Google']); }
    else if (sec >= 6) { c.push(['bad', '+106 %', 'de risque que le visiteur reparte : votre page met ' + t + ' à s’afficher, au lieu de 1 s.', 'Google']); }
    else if (sec >= 5) { c.push(['bad', '+90 %', 'de risque que le visiteur reparte : votre page met ' + t + ' à s’afficher, au lieu de 1 s.', 'Google']); }
    else if (sec >= 3) { c.push(['bad', '53 %', 'des visites sur téléphone sont abandonnées quand une page met plus de 3 s à s’afficher. La vôtre : ' + t + '.', 'Google']); }
    else { c.push(['ok', t, 'pour afficher votre page. Sous 3 s, vous gardez vos visiteurs : au-delà, 53 % des visites sur téléphone sont abandonnées.', 'Google']); }
    if (s.seo < 90) { c.push(['bad', '0,63 %', 'des internautes cliquent sur un résultat de la 2e page Google. Le 1er résultat, lui, récupère 27,6 % des clics.', 'Backlinko']); }
    else { c.push(['ok', '27,6 %', 'des clics vont au 1er résultat Google, 0,63 % à toute la 2e page. Votre base technique est prête : reste à viser les bons mots-clés.', 'Backlinko']); }
    if (s.accessibility < 90) { c.push(['bad', '1 sur 6', 'Une personne sur six vit avec un handicap important. Un site difficile à lire, c’est autant de clients qui décrochent.', 'OMS']); }
    else { c.push(['ok', '1 sur 6', 'Une personne sur six vit avec un handicap important. Votre site reste lisible pour elles : ce sont des clients que vous gardez.', 'OMS']); }
    if (s['best-practices'] < 90) { c.push(['bad', '!', 'Erreurs, éléments non sécurisés, technologies dépassées : ce sont les signaux qui font hésiter un visiteur à vous laisser ses coordonnées.', 'Google Lighthouse']); }
    else { c.push(['ok', '✓', 'Connexion sécurisée, pas d’erreurs, technologies à jour : les signaux qui rassurent un visiteur avant de vous laisser ses coordonnées.', 'Google Lighthouse']); }
    box.innerHTML = '<p class="psi-impact-t">Ce que ça change pour vous</p><div class="psi-impact-g">' + c.map(function (x) {
      return '<div class="psi-card psi-card--' + x[0] + '"><strong>' + x[1] + '</strong><p>' + x[2] + '</p><span>Source : ' + x[3] + '</span></div>';
    }).join('') + '</div>';
    box.hidden = false;
  }
  function draw(scores) {
    rings.innerHTML = '';
    var C = 2 * Math.PI * 48;
    cats.forEach(function (c) {
      var v = scores[c[0]];
      var d = document.createElement('button'); d.type = 'button'; d.className = 'ring';
      var echelle = paliers.map(function (p) {
        return '<li' + (v >= p[0] && v <= p[1] ? ' class="ici"' : '') + '><i style="background:' + p[3] + '"></i>' + p[0] + ' à ' + p[1] + ' · ' + p[2] + '</li>';
      }).join('');
      d.innerHTML = '<svg viewBox="0 0 112 112" aria-hidden="true"><circle class="track" cx="56" cy="56" r="48"></circle><circle class="val" cx="56" cy="56" r="48" stroke="' + color(v) + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"></circle></svg>' +
        '<div class="ring-num" style="color:' + color(v) + '">' + v + '</div><span>' + c[1] + ' <b aria-hidden="true">?</b></span>' +
        '<div class="ring-tip" role="tooltip"><strong>' + c[1] + '</strong><p>' + defs[c[0]] + '</p><ul>' + echelle + '</ul></div>';
      d.setAttribute('aria-label', c[1] + ' : ' + v + ' sur 100. ' + defs[c[0]]);
      d.addEventListener('click', function () {
        var open = d.classList.contains('open');
        [].forEach.call(rings.querySelectorAll('.ring.open'), function (x) { x.classList.remove('open'); });
        if (!open) { d.classList.add('open'); }
      });
      rings.appendChild(d);
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.querySelector('.val').style.strokeDashoffset = C * (1 - v / 100); }); });
    });
  }
  var lastTest = '';
  var lf = document.getElementById('psi-lead-form'), lmsg = document.getElementById('psi-lead-msg');
  if (lf) {
    lf.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = lf.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { lmsg.textContent = 'Entrez une adresse e-mail valide.'; lf.email.focus(); return; }
      var b = lf.querySelector('button'); b.disabled = true; lmsg.textContent = 'Envoi…';
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ access_key: FORM_KEY, subject: 'Test de site : résultat à envoyer', from_name: 'fredkopp.com', email: mail, replyto: mail, test: lastTest || 'Résultat non disponible' }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) { throw new Error(); } }); })
        .then(function () { lf.reset(); lmsg.textContent = 'C\u2019est noté : vous recevez votre résultat et 3 conseils sous 24 heures.'; })
        .catch(function () { lmsg.textContent = "L'envoi n'a pas abouti. Écrivez à fred@fredkopp.com."; })
        .then(function () { b.disabled = false; });
    });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = normalize(input.value);
    err.hidden = true;
    if (!url) { err.textContent = 'Entrez une adresse valide, par exemple www.votresite.fr.'; err.hidden = false; input.focus(); return; }
    out.hidden = true; scan.hidden = false; go.disabled = true;
    var api = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&url=' + encodeURIComponent(url) +
      cats.map(function (c) { return '&category=' + c[0]; }).join('') + (PSI_KEY ? '&key=' + PSI_KEY : '');
    fetch(api).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }).then(function (j) {
      var lr = j.lighthouseResult, scores = {};
      cats.forEach(function (c) { scores[c[0]] = Math.round((lr.categories[c[0]].score || 0) * 100); });
      var lcp = lr.audits['largest-contentful-paint'];
      document.getElementById('psi-lcp').textContent = lcp ? 'Affichage du contenu principal sur téléphone : ' + lcp.displayValue.replace(/\s/g, '\u00a0').replace(/(\d)\.(\d)/, '$1,$2') : '';
      document.getElementById('psi-verdict').textContent = verdict(scores, lcp ? lcp.numericValue / 1000 : 0);
      impact(scores, lcp ? lcp.numericValue / 1000 : 0);
      document.getElementById('psi-cta').setAttribute('data-projet', 'Audit de ' + url + ' (scores Google : vitesse ' + scores.performance + ', référencement ' + scores.seo + ').');
      lastTest = 'Site testé : ' + url + ' · Scores Google (mobile) : vitesse ' + scores.performance + ', référencement ' + scores.seo + ', accessibilité ' + scores.accessibility + ', bonnes pratiques ' + scores['best-practices'] + (lcp ? ' · Affichage : ' + lcp.displayValue : '');
      scan.hidden = true; out.hidden = false; draw(scores);
    }).catch(function () {
      scan.hidden = true;
      err.textContent = 'Le test n’a pas pu aboutir (site injoignable ou service saturé). Réessayez dans un instant, ou demandez directement l’audit complet.';
      err.hidden = false;
    }).then(function () { go.disabled = false; });
  });
})();

/* Showcase hero */
(function () {
  var slides = [].slice.call(document.querySelectorAll('#sc-desk .sc-slide')); if (slides.length < 2) { return; }
  var mslides = [].slice.call(document.querySelectorAll('#sc-mob .sc-slide'));
  var dots = document.querySelector('.sc-dots'), url = document.getElementById('sc-url'), nm = document.getElementById('sc-name'), wh = document.getElementById('sc-what');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = null;
  slides.forEach(function (s, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', s.getAttribute('data-name')); b.setAttribute('aria-selected', k === 0 ? 'true' : 'false');
    b.addEventListener('click', function () { go(k); restart(); }); dots.appendChild(b);
  });
  function go(k) {
    slides[i].classList.remove('on'); if (mslides[i]) { mslides[i].classList.remove('on'); } dots.children[i].setAttribute('aria-selected', 'false');
    i = k; var s = slides[i];
    s.classList.add('on'); if (mslides[i]) { mslides[i].classList.add('on'); } dots.children[i].setAttribute('aria-selected', 'true');
    url.textContent = s.getAttribute('data-url'); nm.textContent = s.getAttribute('data-name'); wh.textContent = s.getAttribute('data-what');
  }
  function restart() { clearInterval(timer); if (!reduce) { timer = setInterval(function () { go((i + 1) % slides.length); }, 4500); } }
  restart();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); } else { restart(); } });
})();

/* Méthode : un chemin pointillé relie les étapes, et se trace à l'arrivée dans l'écran */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  [].forEach.call(document.querySelectorAll('[data-chemin]'), function (liste) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'chemin'); svg.setAttribute('aria-hidden', 'true');
    var id = 'mc-' + Math.random().toString(36).slice(2, 7);
    svg.innerHTML = '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse"><path class="revele" pathLength="1" fill="none" stroke="#fff" stroke-width="16" stroke-dasharray="1" stroke-dashoffset="1"/></mask></defs><path class="pas" mask="url(#' + id + ')"/>';
    liste.insertBefore(svg, liste.firstChild);
    var pas = svg.querySelector('.pas'), revele = svg.querySelector('.revele');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function dessiner() {
      var b = liste.getBoundingClientRect();
      var pts = [].map.call(liste.querySelectorAll('.pas-ico'), function (d) {
        var r = d.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2];
      });
      if (pts.length < 2) { return; }
      var d = 'M' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], c = pts[i], my = (a[1] + c[1]) / 2;
        d += Math.abs(a[0] - c[0]) < 4 ? ' L' + c[0] + ' ' + c[1] : ' C' + a[0] + ' ' + my + ' ' + c[0] + ' ' + my + ' ' + c[0] + ' ' + c[1];
      }
      pas.setAttribute('d', d); revele.setAttribute('d', d);
    }
    function tracer() { revele.style.transition = reduce ? 'none' : 'stroke-dashoffset 2.4s cubic-bezier(.2,.7,.2,1)'; revele.style.strokeDashoffset = '0'; }
    dessiner();
    window.addEventListener('resize', dessiner);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(dessiner); }
    if (reduce || !('IntersectionObserver' in window)) { tracer(); return; }
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { tracer(); io.disconnect(); } }, { threshold: .25 });
    io.observe(liste);
  });
})();

/* Menu burger sur téléphone : construit à partir des liens du menu de la page */
(function () {
  var links = document.querySelector('.site-header .nav-links');
  if (!links) { return; }
  var onHome = !!document.getElementById('contact') && !!document.getElementById('faq');
  var base = onHome ? '' : 'index.html';
  var ico = '<svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M1 1h18M1 7h18M1 13h18"/></svg>';
  var croix = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'burger';
  btn.setAttribute('aria-label', 'Ouvrir le menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'menu-mobile');
  btn.innerHTML = ico;
  links.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'menu-mobile'; panel.className = 'menu-mobile'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Menu');
  var top = document.createElement('div'); top.className = 'menu-mobile-top';
  var logo = document.createElement('a'); logo.href = 'index.html'; logo.setAttribute('aria-label', 'Fred Kopp, accueil');
  logo.innerHTML = '<img src="logo-empile.svg" alt="" width="68" height="42">';
  var fermer = document.createElement('button'); fermer.type = 'button'; fermer.className = 'burger';
  fermer.setAttribute('aria-label', 'Fermer le menu'); fermer.innerHTML = croix;
  top.appendChild(logo); top.appendChild(fermer);

  var nav = document.createElement('nav'); nav.setAttribute('aria-label', 'Menu principal');
  var cta = null;
  Array.prototype.forEach.call(links.querySelectorAll('a'), function (a) {
    if (a.classList.contains('btn')) { cta = a; return; }
    var c = document.createElement('a'); c.href = a.getAttribute('href'); c.textContent = a.textContent; nav.appendChild(c);
  });
  if (cta && cta.textContent.trim() !== 'Me contacter') {
    var long = document.createElement('span'); long.className = 'cta-long'; long.textContent = cta.textContent;
    var court = document.createElement('span'); court.className = 'cta-court'; court.textContent = 'Me contacter';
    cta.textContent = ''; cta.appendChild(long); cta.appendChild(court);
  }
  var f = document.createElement('a'); f.href = base + '#faq'; f.textContent = 'Questions fréquentes'; nav.appendChild(f);

  var bas = document.createElement('div'); bas.className = 'menu-mobile-bas';
  var b = document.createElement('a'); b.className = 'btn'; b.href = base + '#contact'; b.textContent = 'Parler de mon projet';
  var m = document.createElement('a'); m.className = 'mail'; m.href = 'mailto:fred@fredkopp.com'; m.textContent = 'fred@fredkopp.com';
  var tel = document.createElement('a'); tel.className = 'mail'; tel.href = 'tel:+33671918798'; tel.textContent = '06 71 91 87 98';
  bas.appendChild(b); bas.appendChild(tel); bas.appendChild(m);

  panel.appendChild(top); panel.appendChild(nav); panel.appendChild(bas);
  document.body.appendChild(panel);

  function ouvrir() { panel.hidden = false; document.body.classList.add('menu-ouvert'); btn.setAttribute('aria-expanded', 'true'); fermer.focus(); }
  function fermerMenu(rendreFocus) { panel.hidden = true; document.body.classList.remove('menu-ouvert'); btn.setAttribute('aria-expanded', 'false'); if (rendreFocus) { btn.focus(); } }
  btn.addEventListener('click', ouvrir);
  fermer.addEventListener('click', function () { fermerMenu(true); });
  panel.addEventListener('click', function (e) { if (e.target.closest('nav a, .menu-mobile-bas a')) { fermerMenu(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { fermerMenu(true); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 760 && !panel.hidden) { fermerMenu(false); } });
})();

/* Barre d'appel fixe sur téléphone */
(function () {
  if (document.querySelector('.barre-appel')) { return; }
  var bar = document.createElement('div'); bar.className = 'barre-appel';
  bar.innerHTML = '<a class="ba-tel" href="tel:+33671918798" data-goatcounter-click="tel-barre-mobile">Appeler</a>' +
    '<a class="ba-rdv" href="https://calendar.app.google/M1YHv9GtAptPy2y47" target="_blank" rel="noopener" data-goatcounter-click="appel-barre-mobile">Réserver un appel gratuit</a>';
  document.body.appendChild(bar);
  document.body.classList.add('avec-barre-appel');
  if (window.goatcounter && window.goatcounter.bind_events) { try { window.goatcounter.bind_events(); } catch (e) {} }
})();
