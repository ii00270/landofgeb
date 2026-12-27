// "One objective, start to finish": six beats, stepped through or played. Text only; no numbers are claimed.
(() => {
  const root = document.getElementById('turn'); if (!root) return;
  const B = [
    ['Ask', 'Someone says what they want done.', 'A client, a community organization, or the network itself states the objective in plain words.', 'Who asked, and what for.', 'Scoped'],
    ['Scope', 'The terms are written down.', 'What counts as done, by when, and what it is worth. If it cannot be written down, it is not ready to play.', 'The terms, in writing, before anyone starts.', 'Scoped'],
    ['Fund', 'The money is set aside first.', 'The payment is locked in escrow before the work starts, so the player knows it is there and the client knows it is safe until the result is checked.', 'Funded: the amount set aside.', 'Settled'],
    ['Play', 'A member is named and carries it out.', 'Every member except an apprentice can take an objective. Apprentices learn alongside. Progress is marked as it goes.', 'Who was named, and each step as it is marked.', 'Verified'],
    ['Check', 'Someone else checks the result.', 'Not when the player says it is done. A different person checks it against the terms written in beat two.', 'Delivered, and the check: passed or not.', 'Verified'],
    ['Settle and file', 'Paid on the check, then filed.', 'The player is paid when the check passes. A share goes to the reserve. The result, good or bad, is filed so the next turn can learn from it.', 'Paid, reserve, and the final line on the record.', 'Settled'],
  ];
  let cur = 0, timer = null;
  root.innerHTML = `
    <div class="tn-top"><button type="button" id="tn-play" aria-label="Play through the beats">&#9654; Play</button><span class="tn-hint">Scoped &middot; Verified &middot; Settled</span></div>
    <ol class="tn-track" role="tablist" aria-label="The six beats">${B.map((b, i) => `<li><button type="button" role="tab" data-i="${i}" aria-selected="${i === 0}"><i>${i + 1}</i><span>${b[0]}</span></button></li>`).join('')}</ol>
    <div class="tn-bar"><i id="tn-fill"></i></div>
    <div class="tn-card" id="tn-card" role="tabpanel" aria-live="polite"></div>`;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const show = i => { cur = i; const b = B[i];
    $$('.tn-track button').forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.classList.toggle('done', k < i); });
    $('#tn-fill').style.width = ((i + 1) / B.length * 100) + '%';
    $('#tn-card').innerHTML = `<div class="k">Beat ${i + 1} of ${B.length} &middot; ${b[0]}</div><h3>${b[1]}</h3><p>${b[2]}</p><div class="tn-rec"><b>In the record</b> ${b[3]}</div>`; };
  const stop = () => { clearInterval(timer); timer = null; $('#tn-play').innerHTML = '&#9654; Play'; };
  const play = () => { if (timer) return stop(); let i = cur >= B.length - 1 ? -1 : cur; $('#tn-play').innerHTML = '&#10074;&#10074; Pause';
    timer = setInterval(() => { i++; if (i >= B.length) return stop(); show(i); }, 2600); };
  root.addEventListener('click', e => { const t = e.target.closest('.tn-track button'); if (t) { stop(); show(+t.dataset.i); return; } if (e.target.closest('#tn-play')) play(); });
  root.addEventListener('keydown', e => { const t = e.target.closest('.tn-track button'); if (!t) return; let i = +t.dataset.i;
    if (e.key === 'ArrowRight') i = Math.min(B.length - 1, i + 1); else if (e.key === 'ArrowLeft') i = Math.max(0, i - 1); else return;
    e.preventDefault(); stop(); show(i); $$('.tn-track button')[i].focus(); });
  show(0);
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches)
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { if (!timer && cur === 0) play(); }, 900); } }, { threshold: .5 }).observe(root);
})();
