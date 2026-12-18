
// Edit these three lines to make the site yours.
const CFG = {
  brand: 'Zendx',
  upi: 'rajnavaneeth47-2@okhdfcbank',
  wa: '+917558079645'
};

const packs = [
  { id: 'reel', n: 'Reel edit', d: 'Up to 30 seconds, vertical', p: 499 },
  { id: 'yt', n: 'YouTube or vlog', d: 'Up to 5 minutes, 16:9', p: 1499 },
  { id: 'ev', n: 'Event highlight', d: 'Up to 3 minutes, wedding or party', p: 2999 }
];

const extras = [
  { id: 'beat', n: 'Beat-synced cuts', p: 149 },
  { id: 'grade', n: 'Color grade', p: 199 },
  { id: 'caps', n: 'Animated captions', p: 99 },
  { id: 'vfx', n: 'VFX and 3D text', p: 250 },
  { id: 'rev', n: 'Extra revision round', p: 99 },
  { id: 'both', n: 'Vertical and horizontal versions', p: 99 },
  { id: 'rush', n: '24-hour delivery', p: 249 }
];

const moods = ['Phonk', 'Lo-fi', 'Hip-hop', 'Malayalam', 'Travel vlog', 'Wedding'];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const inr = n => '₹' + n.toLocaleString('en-IN');

let svc = 'sp';
let files = [];

$('#packs').innerHTML = packs.map((k, i) => `
  <label class="opt">
    <input type="radio" name="pk" value="${k.id}" ${i ? '' : 'checked'}>
    <span><b>${k.n}</b><span class="mute">${k.d}</span></span>
    <span class="pr">${inr(k.p)}</span>
  </label>
`).join('');

$('#extras').innerHTML = extras.map(k => `
  <label class="opt">
    <input type="checkbox" value="${k.id}">
    <span><b>${k.n}</b></span>
    <span class="pr">+${inr(k.p)}</span>
  </label>
`).join('');

function chosen() {
  const selectedPackage = $('input[name="pk"]:checked');

  const pk = packs.find(k =>
    k.id === (selectedPackage ? selectedPackage.value : packs[0].id)
  );

  const ex = extras.filter(k =>
    $(`#extras input[value="${k.id}"]`).checked
  );

  return {
    pk,
    ex,
    total: pk.p + ex.reduce((a, k) => a + k.p, 0)
  };
}

function chips() {
  const q = m => encodeURIComponent(m + ' song');

  $('#chips').innerHTML = moods.map(m => `
    <a target="_blank" rel="noopener" href="${svc === 'sp'
      ? 'https://open.spotify.com/search/' + q(m)
      : 'https://music.apple.com/search?term=' + q(m)}">${m}</a>
  `).join('');
}

function upd() {
  const c = chosen();
  const selectedAdvance = $('input[name="adv"]:checked');

  const adv = selectedAdvance ? Number(selectedAdvance.value) : 1;
  const due = Math.round(c.total * adv);

  $('#tot').textContent = inr(c.total);

  $('#sum').innerHTML =
    `<div><span>${c.pk.n}</span><span>${inr(c.pk.p)}</span></div>` +
    c.ex.map(k =>
      `<div><span>${k.n}</span><span>${inr(k.p)}</span></div>`
    ).join('') +
    `<div class="t"><span>Pay now</span><span>${inr(due)}</span></div>`;

  const b = Number($('#bud').value);
  const m = $('#budMsg');

  if (!b) {
    m.textContent = '';
    m.className = '';
  } else if (c.total > b) {
    const over = c.total - b;

    const drop = [...c.ex]
      .sort((x, y) => y.p - x.p)
      .find(k => k.p >= over) || c.ex[0];

    m.className = 'bad';
    m.textContent = `Over budget by ${inr(over)}.` +
      (drop ? ` Dropping “${drop.n}” brings it closer.` : ' Try a smaller package.');
  } else {
    const room = b - c.total;

    const add = extras
      .filter(k => !c.ex.includes(k) && k.p <= room)
      .sort((x, y) => y.p - x.p)[0];

    m.className = 'ok';
    m.textContent = `Fits your budget with ${inr(room)} to spare.` +
      (add ? ` You could add “${add.n}”.` : '');
  }
}

function showFiles() {
  $('#files').innerHTML = files.map(f => `
    <li>
      <span>${f.name}</span>
      <span class="mute">${(f.size / 1048576).toFixed(1)} MB</span>
    </li>
  `).join('');

  const t = files.reduce((a, f) => a + f.size, 0);

  $('#fsum').textContent = files.length
    ? `${files.length} file${files.length > 1 ? 's' : ''}, ${(t / 1048576).toFixed(1)} MB total`
    : '';
}

function add(list) {
  files = files.concat(
    [...list].filter(f => f.type.startsWith('video/'))
  );

  showFiles();
}

$('#file').onchange = e => add(e.target.files);

const dr = $('#drop');

['dragover', 'dragenter'].forEach(t => {
  dr.addEventListener(t, e => {
    e.preventDefault();
    dr.classList.add('on');
  });
});

['dragleave', 'drop'].forEach(t => {
  dr.addEventListener(t, e => {
    e.preventDefault();
    dr.classList.remove('on');
  });
});

dr.addEventListener('drop', e => add(e.dataTransfer.files));

function tab(s) {
  svc = s;

  $('#tSp').setAttribute('aria-pressed', s === 'sp');
  $('#tAp').setAttribute('aria-pressed', s === 'ap');

  chips();
  chk();
}

$('#tSp').onclick = () => tab('sp');
$('#tAp').onclick = () => tab('ap');

// Select the song input inside the song section.
const songInput = $('#song input');

function chk() {
  const v = songInput.value.trim();
  const m = $('#songMsg');

  if (!v) {
    m.textContent = '';
    return;
  }

  const sp = /^https:\/\/open\.spotify\.com\/(intl-[a-z]+\/)?(track|album|playlist)\//.test(v);
  const ap = /^https:\/\/music\.apple\.com\//.test(v);

  if ((svc === 'sp' && sp) || (svc === 'ap' && ap)) {
    m.className = 'ok';
    m.textContent = 'Song link looks good.';
  } else {
    m.className = 'bad';

    m.textContent = svc === 'sp'
      ? 'That isn’t a Spotify link. Copy it from Share, then Copy link.'
      : 'That isn’t an Apple Music link. Copy it from Share, then Copy link.';
  }
}

songInput.oninput = chk;

document.addEventListener('input', upd);
document.addEventListener('change', upd);

function summary() {
  const c = chosen();

  return `New order for ${CFG.brand}
Name: ${$('#name').value}
Phone: ${$('#phone').value}
Package: ${c.pk.n} (${inr(c.pk.p)})
Extras: ${c.ex.map(k => k.n).join(', ') || 'none'}
Total: ${inr(c.total)}
Paid ref: ${$('#utr').value.trim() || 'not yet'}
Song: ${songInput.value || 'not chosen'}
Footage: ${files.length} file(s)${$('#link').value ? ' + ' + $('#link').value : ''}
Notes: ${$('#brief').value || 'none'}`;
}

function ready() {
  const m = $('#msg');
  const name = $('#name').value.trim();
  const phone = $('#phone').value.trim();
  const phoneDigits = phone.replace(/\D/g, '');

  if (!name) {
    m.className = 'bad';
    m.textContent = 'Please enter your name.';
    $('#name').focus();
    return false;
  }

  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    m.className = 'bad';
    m.textContent = 'Enter a valid WhatsApp number with country code if needed.';
    $('#phone').focus();
    return false;
  }

  m.className = '';
  m.textContent = '';
  return true;
}

// Save the order in the Neon database through your Express server.
async function saveOrder() {
  const c = chosen();

  const selectedAdvance = $('input[name="adv"]:checked');

  const orderData = {
    name: $('#name').value.trim(),
    phone: $('#phone').value.trim().replace(/\D/g, ''),
    pack: c.pk.id,
    extras: c.ex.map(item => item.id),
    payOption: selectedAdvance ? Number(selectedAdvance.value) : 1,
    utr: $('#utr').value.trim(),
    song: songInput.value.trim(),
    link: $('#link').value.trim(),
    notes: $('#brief').value.trim()
  };

  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response. Check server.js.');
  }

  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Could not save your order.');
  }

  return result;
}

function go(u) {
  const a = document.createElement('a');

  a.href = u;
  a.target = '_blank';
  a.rel = 'noopener';

  document.body.appendChild(a);
  a.click();
  a.remove();
}

// UPI payment button.
// UPI Payment button.
$('#upi').onclick = async () => {
  if (!ready()) return;

  const m = $('#msg');

  if (!CFG.upi || CFG.upi === 'yourname@upi') {
    m.className = 'bad';
    m.textContent = 'Please configure your UPI ID first.';
    return;
  }

  try {
    m.className = '';
    m.textContent = 'Saving your order...';

    // Save order in Neon database.
    const result = await saveOrder();

    if (!result || !result.success || !result.order || !result.order.id) {
      throw new Error('Order could not be saved. Please try again.');
    }

    // Calculate payment amount.
    const selectedAdvance = $('input[name="adv"]:checked');
    const advance = selectedAdvance
      ? Number(selectedAdvance.value)
      : 1;

    const due = Math.round(chosen().total * advance);

    // Create UPI payment link.
    const upiUrl =
      'upi://pay?pa=' + encodeURIComponent(CFG.upi) +
      '&pn=' + encodeURIComponent(CFG.brand) +
      '&am=' + due +
      '&cu=INR' +
      '&tn=' + encodeURIComponent('Zendx Order ' + result.order.id);

    m.className = 'ok';
    m.textContent =
      `Order #${result.order.id} saved. Complete your UPI payment.`;

    // Open UPI payment app.
    window.location.href = upiUrl;

  } catch (error) {
    console.error('UPI payment error:', error);

    m.className = 'bad';
    m.textContent =
      error.message || 'Unable to process your order. Please try again.';
  }
};


// Unlock upload section after entering UPI reference.
$('#unlock').onclick = () => {
  const m = $('#umsg');
  const utr = $('#utr').value.trim();

  if (!/^\d{12}$/.test(utr)) {
    m.className = 'bad';
    m.textContent = 'Enter the 12-digit UPI reference number from your payment app.';
    return;
  }

  m.className = 'ok';
  m.textContent = 'Payment reference entered. Upload section unlocked.';

  $('#lock').hidden = true;
  $('#upBox').hidden = false;

  $('#upload').scrollIntoView({
    behavior: calm ? 'auto' : 'smooth'
  });
};


// WhatsApp order button.
$('#wa').onclick = async () => {
  if (!ready()) return;

  const m = $('#msg');

  try {
    m.className = '';
    m.textContent = 'Saving your order...';

    const result = await saveOrder();

    if (!result || !result.success || !result.order || !result.order.id) {
      throw new Error('Unable to save order. Please try again.');
    }

    const message = summary() + '\nOrder ID: ' + result.order.id;

    const whatsappURL =
      'https://wa.me/' + CFG.wa +
      '?text=' + encodeURIComponent(message);

    m.className = 'ok';
    m.textContent = 'Order saved successfully! Opening WhatsApp...';

    window.open(whatsappURL, '_blank');

  } catch (error) {
    console.error(error);
    m.className = 'bad';
    m.textContent = error.message || 'Something went wrong. Please try again.';
  }
};

chips();
upd();

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('.mq div').innerHTML += $('.mq div').innerHTML;

if (!calm) {
  $$('#packs .opt, #extras .opt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();

      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;

      el.style.transform =
        `perspective(600px) rotateX(${-y * 10}deg) rotateY(${x * 12}deg) translateZ(6px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

// Three.js background animation.
try {
  const R = new THREE.WebGLRenderer({
    canvas: $('#gl'),
    alpha: true,
    antialias: true
  });

  R.setPixelRatio(Math.min(devicePixelRatio, 2));

  const S = new THREE.Scene();

  const C = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

  S.add(new THREE.AmbientLight(0xffffff, 0.65));

  const L = new THREE.DirectionalLight(0xffffff, 0.9);
  L.position.set(3, 5, 6);
  S.add(L);

  const cols = [0xFFFFFF, 0xE8E8E8, 0xFF4D5A, 0x111111];
  const H = 26;
  const items = [];

  const mk = (g, col) => {
    const m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        color: col,
        flatShading: true,
        roughness: 0.55,
        metalness: 0.1
      })
    );

    m.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(g),
      new THREE.LineBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.9
      })
    ));

    return m;
  };

  for (let i = 0; i < 28; i++) {
    const s = 0.25 + Math.random() * 0.5;
    const m = mk(new THREE.BoxGeometry(s, s, s), cols[i % 4]);

    items.push({
      m,
      nx: (i % 2 ? 1 : -1) * (0.35 + Math.random() * 0.65),
      y: 2 - Math.random() * (H + 4),
      z: -4 + Math.random() * 5,
      ph: Math.random() * 6.28,
      sp: 0.3 + Math.random() * 0.8
    });

    S.add(m);
  }

  const spin = new THREE.Object3D();
  const ori = new THREE.Object3D();

  const pm = mk(
    new THREE.CylinderGeometry(1.1, 1.1, 0.6, 3),
    0xFFFFFF
  );

  ori.rotation.z = Math.PI / 2;
  pm.rotation.x = Math.PI / 2;

  ori.add(pm);
  spin.add(ori);
  S.add(spin);

  let hw = 3;
  let px = 0;
  let py = 0;
  let sc = 0;

  const fit = () => {
    const w = innerWidth;
    const h = innerHeight;

    R.setSize(w, h, false);

    C.aspect = w / h;
    C.updateProjectionMatrix();

    hw = Math.tan(C.fov * Math.PI / 360) * 9 * C.aspect;
  };

  const draw = t => {
    const T = t / 1000;

    const max = Math.max(
      1,
      document.documentElement.scrollHeight - innerHeight
    );

    const tg = scrollY / max;

    sc = calm ? tg : sc + (tg - sc) * 0.08;

    C.position.set(px * 1.2, -sc * H - py * 0.5, 9);
    C.lookAt(px * 0.3, -sc * H, 0);

    items.forEach(o => {
      o.m.position.set(
        o.nx * hw * (9 - o.z) / 9,
        o.y + Math.sin(T * o.sp + o.ph) * 0.25,
        o.z
      );

      o.m.rotation.set(
        T * o.sp * 0.8 + o.ph,
        T * o.sp,
        0
      );
    });

    const wide = C.aspect > 1.3;

    spin.position.set(
      (wide ? -0.9 : 0.55) * hw,
      wide ? -0.4 : 0.2,
      0
    );

    spin.scale.setScalar(
      wide ? 0.9 : Math.min(1.2, Math.max(0.55, hw / 2.6))
    );

    spin.rotation.y = T * 0.9;

    R.render(S, C);
  };

  addEventListener('pointermove', e => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  });

  fit();
  addEventListener('resize', fit);

  if (calm) {
    draw(0);

    addEventListener('scroll', () => draw(0));
    addEventListener('resize', () => draw(0));
  } else {
    const loop = t => {
      draw(t);
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }

} catch (e) {
  // Keep the rest of the website working if WebGL/Three.js is unavailable.
}

// Button click particle effect.
if (!calm) {
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.btn, .tab, .chips a')) return;

    for (let i = 0; i < 8; i++) {
      const d = document.createElement('i');

      const a = i / 8 * 6.283;
      const r = 34 + Math.random() * 22;

      d.className = 'pxb';

      d.style.cssText =
        `left:${e.clientX - 4}px;top:${e.clientY - 4}px;background:${['#FFFFFF', '#000000', '#FFB3BA'][i % 3]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;

      document.body.appendChild(d);

      setTimeout(() => d.remove(), 550);
    }
  });
}
