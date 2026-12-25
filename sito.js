(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const crea = (tag, testo, classe) => {
    const e = document.createElement(tag);
    if (testo) e.textContent = testo;
    if (classe) e.className = classe;
    return e;
  };

  /* ---------- Prenotazione ---------- */
  const barre = n => `<svg viewBox="0 0 38 26" aria-hidden="true">${[8, 17, 26].map((h, i) =>
    `<rect x="${i * 13}" y="${26 - h}" width="10" height="${h}" rx="2"${i < n ? ' class="acceso"' : ""}/>`).join("")}</svg>`;
  const finestra = crea("dialog", "", "finestra");
  finestra.setAttribute("aria-labelledby", "titolo-prenota");
  finestra.innerHTML = `
    <div class="finestra-testa">
      <h2 id="titolo-prenota" tabindex="-1">Prenota</h2>
      <button class="chiudi" type="button" aria-label="Chiudi"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3 3 17" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button>
    </div>
    <form>
      <p class="per-evento" hidden></p>
      <label class="campo">Nome<input name="nome" autocomplete="given-name" maxlength="60" required autofocus></label>
      <label class="campo">Cognome<input name="cognome" autocomplete="family-name" maxlength="60" required></label>
      <fieldset>
        <legend>Quante possibilità hai di riuscire a venire?</legend>
        <div class="livelli">${["Bassa", "Media", "Alta"].map((l, i) =>
          `<label><input type="radio" name="possibilita" value="${l}" required>${barre(i + 1)}${l}</label>`).join("")}</div>
      </fieldset>
      <p class="nota">I tuoi dati finiscono nella lista che legge lo staff.</p>
      <p class="nota avviso" role="alert" hidden></p>
      <button class="bottone grande scuro" type="submit">Invia prenotazione</button>
    </form>
    <div class="esito" hidden>
      <p>Lo staff valuterà se invitarti.</p>
      <button class="bottone grande scuro" type="button">Chiudi</button>
    </div>`;
  document.body.append(finestra);

  const modulo = $("form", finestra), esito = $(".esito", finestra), avviso = $(".avviso", finestra);
  const titolo = $("#titolo-prenota"), invia = $("[type=submit]", modulo), perEvento = $(".per-evento", finestra);
  let evento = "", codice = "", inCorso = false;
  const nuovoCodice = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const avvisa = testo => { avviso.textContent = testo; avviso.hidden = !testo; };

  function apri(nomeEvento = "") {
    if (!inCorso) {
      if (!esito.hidden) modulo.reset();
      evento = nomeEvento;
      codice = nuovoCodice();
      titolo.textContent = "Prenota";
      perEvento.textContent = evento;
      perEvento.hidden = !evento;
      modulo.hidden = false;
      esito.hidden = true;
      avvisa(LINK_PRENOTAZIONI ? "" : "Le prenotazioni non sono ancora attive. Torna a trovarci tra poco.");
    }
    finestra.showModal();
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-prenota]");
    if (b) apri(b.dataset.prenota);
  });
  $(".chiudi", finestra).addEventListener("click", () => finestra.close());
  $(".bottone", esito).addEventListener("click", () => finestra.close());

  modulo.addEventListener("submit", async e => {
    e.preventDefault();
    if (inCorso) return;
    const dati = Object.fromEntries(new FormData(modulo));
    dati.nome = dati.nome.trim();
    dati.cognome = dati.cognome.trim();
    if (!dati.nome || !dati.cognome) return avvisa("Scrivi sia il nome sia il cognome.");
    if (!LINK_PRENOTAZIONI) return avvisa("Prenotazione non inviata: le prenotazioni non sono ancora attive.");
    avvisa("");
    inCorso = invia.disabled = true;
    invia.textContent = "Invio in corso…";
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
    try {
      // Testo semplice: così Google accetta la richiesta da un altro sito.
      const r = await fetch(LINK_PRENOTAZIONI, {
        method: "POST", signal: stop.signal,
        body: JSON.stringify({ ...dati, evento, codice }),
      });
      if ((await r.json()).ok !== true) throw new Error("non salvata");
      modulo.hidden = true;
      esito.hidden = false;
      titolo.textContent = "Prenotazione andata a buon fine";
      titolo.focus();
    } catch {
      avvisa("Non riusciamo a confermare la prenotazione. Controlla la connessione e premi di nuovo Invia.");
    } finally {
      clearTimeout(timer);
      inCorso = invia.disabled = false;
      invia.textContent = "Invia prenotazione";
    }
  });

  /* ---------- Omini del biliardino ---------- */
  const stecche = $("#stecche");
  if (stecche) {
    stecche.innerHTML = [[68, 1, 1], [132, 2, 1], [196, 3, 0], [274, 5, 1], [366, 5, 0], [444, 3, 1], [508, 2, 0], [572, 1, 0]]
      .map(([x, n, pieni]) => {
        const passo = 192 / (n + 1);
        const omini = Array.from({ length: n }, (_, i) =>
          `<rect x="${x - 9}" y="${54 + passo * (i + 1) - 11}" width="18" height="22" rx="5" fill="${pieni ? "#0a1028" : "#f5f0e1"}" stroke="#0a1028" stroke-width="3"/>`).join("");
        return `<path d="M${x} ${pieni ? "30V297" : "3V270"}" stroke="#0a1028" stroke-width="5" stroke-linecap="round"/>${omini}`;
      }).join("");
  }

  /* ---------- Eventi ---------- */
  const lista = $("#lista-eventi");
  if (lista) {
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    const tutti = EVENTI.map(e => ({ ...e, giorno: new Date(`${e.data}T00:00`) }))
      .filter(e => !isNaN(e.giorno)).sort((a, b) => a.giorno - b.giorno);
    const futuri = tutti.filter(e => e.giorno >= oggi), passati = tutti.filter(e => e.giorno < oggi).reverse();
    const formato = (d, o) => d.toLocaleDateString("it-IT", o);
    const elenco = (eventi, futuro) => {
      const ul = crea("ul", "", "eventi");
      for (const e of eventi) {
        const li = crea("li", "", "evento"), t = crea("time"), testo = crea("div");
        t.dateTime = e.data;
        t.append(crea("b", formato(e.giorno, { day: "numeric" })), formato(e.giorno, { month: "long", year: "numeric" }));
        testo.append(crea(futuro ? "h2" : "h3", e.nome));
        const quando = formato(e.giorno, { weekday: "long" }) + (e.ora ? `, ore ${e.ora}` : "");
        testo.append(crea("p", quando[0].toUpperCase() + quando.slice(1)));
        if (e.descrizione) testo.append(crea("p", e.descrizione));
        li.append(t, testo);
        if (futuro) {
          const b = crea("button", "Prenota", "bottone");
          b.type = "button";
          b.dataset.prenota = e.nome;
          b.setAttribute("aria-label", `Prenota per ${e.nome}`);
          li.append(b);
        }
        ul.append(li);
      }
      return ul;
    };
    if (futuri.length) lista.append(elenco(futuri, true));
    else {
      const d = crea("div", "", "in-arrivo");
      d.innerHTML = `<div><h2>Le prossime date sono in arrivo</h2>
        <p>Per ora non ci sono eventi in programma. Puoi già prenotare: lo staff valuterà se invitarti.</p>
        <button class="bottone grande" type="button" data-prenota>Prenota</button></div>
        <img src="img/aquila.webp" alt="" width="888" height="851">`;
      lista.append(d);
    }
    if (passati.length) {
      const s = crea("section", "", "passati");
      s.append(crea("h2", "Eventi passati"), elenco(passati, false));
      lista.append(s);
    }
  }
})();
