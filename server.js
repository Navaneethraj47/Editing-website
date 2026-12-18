require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);
const app = express();

app.use(cors({
  origin(origin, callback) {
    if (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Origin not allowed'));
    }
  }
}));
app.use(express.json());
app.use(express.static('public'));

// Prices live on the server so users can't fake the total
const PACKS  = { reel: 499, yt: 1499, ev: 2999 };
const EXTRAS = { beat: 149, grade: 199, caps: 99, vfx: 250, rev: 99, both: 99, rush: 249 };

app.post('/api/orders', async (req, res) => {
  try {
    const { name, phone, pack, extras = [], payOption, utr, song, link, notes } = req.body;

    if (!name?.trim() || !/\d{7,}/.test(phone || '') || !PACKS[pack]) {
      return res.status(400).json({ error: 'Invalid order' });
    }
    if (utr && !/^\d{12}$/.test(utr)) {
      return res.status(400).json({ error: 'Invalid UPI reference' });
    }

    const cleanExtras = extras.filter(e => EXTRAS[e]);
    const total = PACKS[pack] + cleanExtras.reduce((a, e) => a + EXTRAS[e], 0);

    const rows = await sql`
      INSERT INTO orders (name, phone, package, extras, total, pay_option, utr, song_link, drive_link, notes)
      VALUES (${name.trim()}, ${phone.trim()}, ${pack}, ${cleanExtras}, ${total},
              ${payOption === 0.5 ? 0.5 : 1}, ${utr || null}, ${song || null}, ${link || null}, ${notes || null})
      RETURNING id, total`;

    res.json({
      success: true,
      order: { id: rows[0].id, total: rows[0].total }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('API running'));