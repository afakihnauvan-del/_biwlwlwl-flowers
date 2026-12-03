// Animasi bunga: semua gambar bunga dibuat sendiri pakai Canvas.
window.FX = (() => {
  const kanvas = document.getElementById("kanvasBunga");
  const ctx = kanvas.getContext("2d");
  const TAU = Math.PI * 2;
  const acak = (a, b) => a + Math.random() * (b - a);
  const pilih = (a) => a[Math.floor(Math.random() * a.length)];
  const jepit = (x) => Math.min(Math.max(x, 0), 1);
  const halus = (x) => 1 - (1 - jepit(x)) ** 3;

  // [gelap, tengah, terang]
  const MERAH = ["#3f0a12", "#8e1f2b", "#bd4a4e"];
  const MARUN = ["#2c0710", "#6a1426", "#9a3344"];
  const ROSE = ["#7d3347", "#bd6a7b", "#dfa3a9"];
  const KREM = ["#b79a7c", "#e6d6bd", "#f6ecda"];

  // ---------- menggambar bunga ----------
  function kelopak(g, sudut, panjang, lebar, w, lancip) {
    g.save();
    g.rotate(sudut);
    const isi = g.createLinearGradient(0, 0, 0, -panjang);
    isi.addColorStop(0, w[0]); isi.addColorStop(0.55, w[1]); isi.addColorStop(1, w[2]);
    g.fillStyle = isi;
    g.beginPath();
    g.moveTo(0, 0);
    if (lancip) {
      g.bezierCurveTo(-lebar, -panjang * 0.35, -lebar * 0.55, -panjang * 0.75, 0, -panjang);
      g.bezierCurveTo(lebar * 0.55, -panjang * 0.75, lebar, -panjang * 0.35, 0, 0);
    } else {
      g.bezierCurveTo(-lebar * 0.9, -panjang * 0.2, -lebar * 1.15, -panjang * 0.95, -lebar * 0.4, -panjang);
      g.quadraticCurveTo(-lebar * 0.15, -panjang * 0.9, 0, -panjang * 0.96);
      g.quadraticCurveTo(lebar * 0.2, -panjang * 1.05, lebar * 0.45, -panjang * 0.97);
      g.bezierCurveTo(lebar * 1.15, -panjang * 0.9, lebar * 0.9, -panjang * 0.2, 0, 0);
    }
    g.shadowColor = "rgba(30,0,8,.35)";
    g.shadowBlur = 7;
    g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = w[2];
    g.globalAlpha = 0.55;
    g.lineWidth = 1.3;
    g.stroke();
    g.globalAlpha = 0.25;
    g.strokeStyle = w[0];
    for (const k of [-0.3, 0, 0.3]) {
      g.beginPath();
      g.moveTo(0, -panjang * 0.1);
      g.quadraticCurveTo(k * lebar, -panjang * 0.45, k * lebar * 1.4, -panjang * 0.72);
      g.stroke();
    }
    g.restore();
  }
  function lapisan(g, n, panjang, lebar, w, geser, lancip) {
    for (let i = 0; i < n; i++) {
      kelopak(g, geser + (i * TAU) / n + Math.sin(i * 7 + geser) * 0.09, panjang * (1 + Math.sin(i * 3) * 0.05), lebar, w, lancip);
    }
  }
  function benangSari(g, n, r, tangkai, kepala) {
    g.strokeStyle = tangkai; g.fillStyle = kepala; g.lineWidth = 1.5;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, d = r * (0.45 + ((i * 37) % 10) / 18);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke();
      g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill();
    }
  }

  const JENIS = {
    mawar(g, w, o) {
      for (let l = 0; l < 6; l++) {
        const r = (112 - l * 17) * (0.55 + 0.45 * o);
        lapisan(g, l < 3 ? 5 : 4, r, r * (0.62 + (1 - o) * 0.2), l % 2 ? [w[0], w[0], w[1]] : w, l * 0.85 + (1 - o) * l);
      }
    },
    peony(g, w, o) {
      for (let l = 0; l < 4; l++) {
        const r = (114 - l * 22) * (0.45 + 0.55 * o);
        lapisan(g, 8 - (l > 1), r, r * 0.4, w, l * 0.5);
      }
      benangSari(g, 26, 28 * o, "#c9a25a", "#e3bd6c");
    },
    anemon(g, w, o) {
      lapisan(g, 6, 114 * (0.4 + 0.6 * o), 70 * o + 14, w, 0);
      lapisan(g, 5, 82 * (0.4 + 0.6 * o), 52 * o + 10, w, 0.6);
      benangSari(g, 34, 38 * o, "#2a1420", "#1c0d18");
      g.fillStyle = "#24121c";
      g.beginPath(); g.arc(0, 0, 17 * o + 4, 0, TAU); g.fill();
    },
    lily(g, w, o) {
      lapisan(g, 3, 122 * (0.5 + 0.5 * o), 48 * o + 8, w, 0, true);
      lapisan(g, 3, 112 * (0.5 + 0.5 * o), 36 * o + 8, w, TAU / 6, true);
      benangSari(g, 7, 70 * o, "#d9b47c", "#6e3a1e");
    },
  };

  // tiap bunga digambar dalam beberapa tahap mekar (kuncup -> terbuka)
  const TAHAP = 8;
  const bunga = [
    ["mawar", MERAH], ["mawar", ROSE], ["mawar", MARUN], ["peony", KREM],
    ["peony", MERAH], ["anemon", MARUN], ["anemon", MERAH], ["lily", MERAH], ["peony", ROSE],
  ].map(([jenis, w]) =>
    Array.from({ length: TAHAP }, (_, i) => {
      const c = document.createElement("canvas");
      c.width = c.height = 260;
      const g = c.getContext("2d");
      g.translate(130, 130);
      JENIS[jenis](g, w, 0.12 + (0.88 * i) / (TAHAP - 1));
      return c;
    })
  );
  const helai = [MERAH, ROSE, KREM, MARUN].map((w) => {
    const c = document.createElement("canvas");
    c.width = c.height = 80;
    const g = c.getContext("2d");
    g.translate(40, 74);
    kelopak(g, 0, 66, 30, w);
    return c;
  });

  function cap(img, x, y, ukuran, putar, alpha = 1, pipih = 1) {
    if (ukuran <= 0.5 || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(putar);
    ctx.scale(1, pipih);
    ctx.drawImage(img, -ukuran / 2, -ukuran / 2, ukuran, ukuran);
    ctx.restore();
  }

  let W = 0, H = 0;
  function ukuran() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    kanvas.width = W * dpr; kanvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", ukuran);
  ukuran();

  const latar = Array.from({ length: 24 }, () => ({
    x: Math.random(), y: Math.random(), s: acak(16, 34), v: acak(0.03, 0.08),
    a: acak(0, TAU), va: acak(-1, 1), img: pilih(helai),
  }));
  const buket = Array.from({ length: 34 }, (_, i) => ({
    sisi: i % 2, jx: acak(0, 1) ** 1.6, jy: acak(0, 1) ** 1.6, s: acak(70, 130),
    a: acak(0, TAU), img: pilih(bunga)[TAHAP - 1],
  }));

  let tembok = [], partikel = [], jejak = [];
  let mulai = null, selesai = null, sudahPecah = false;
  let tampilBuket = false, kadarBuket = 0;

  function buatTembok() {
    const jarak = Math.max(54, Math.sqrt((W * H) / 130));
    const jauhMax = Math.hypot(W, H) / 2;
    tembok = [];
    for (let y = -jarak / 2; y < H + jarak; y += jarak) {
      for (let x = -jarak / 2; x < W + jarak; x += jarak) {
        const bx = x + acak(-0.3, 0.3) * jarak, by = y + acak(-0.3, 0.3) * jarak;
        const dx = bx - W / 2, dy = by - H / 2, d = Math.hypot(dx, dy) || 1;
        tembok.push({
          x: bx, y: by, s: jarak * acak(1.9, 2.5), a: acak(0, TAU), f: pilih(bunga),
          tunda: (d / jauhMax) * 0.9 + acak(0, 0.15), ux: dx / d, uy: dy / d,
        });
      }
    }
    tembok.sort(() => Math.random() - 0.5);
  }

  function pecah(x, y, jumlah, kuat) {
    for (let i = 0; i < jumlah; i++) {
      const a = acak(0, TAU), v = acak(0.15, 1) * kuat;
      const utuh = Math.random() < 0.28;
      partikel.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - kuat * 0.2,
        s: utuh ? acak(34, 78) : acak(14, 36), a: acak(0, TAU), va: acak(-4, 4),
        umur: 0, hidup: acak(1.8, 3.4), img: utuh ? pilih(bunga)[TAHAP - 1] : pilih(helai),
      });
    }
  }

  // posisi bunga yang jatuh: dari atas ke bawah, sedikit meliuk
  const jalur = (p) => ({
    x: W * (0.86 - 0.36 * p) + Math.sin(p * Math.PI * 2) * W * 0.08,
    y: -90 + (H * 0.72 + 90) * (p * p * 0.7 + p * 0.3),
  });

  let lalu = performance.now();
  function frame(kini) {
    const dt = Math.min((kini - lalu) / 1000, 0.05);
    lalu = kini;
    ctx.clearRect(0, 0, W, H);

    kadarBuket = jepit(kadarBuket + (tampilBuket ? dt : -dt * 2));
    if (kadarBuket > 0) {
      const naik = (1 - halus(kadarBuket)) * 160;
      buket.forEach((b, i) => {
        const x = b.sisi ? W - b.jx * W * 0.42 : b.jx * W * 0.42;
        const y = H - b.jy * H * 0.17 + naik + 14;
        cap(b.img, x, y, b.s, b.a + Math.sin(kini / 1600 + i) * 0.06, kadarBuket);
      });
    }

    latar.forEach((p) => {
      p.y += p.v * dt; p.a += p.va * dt;
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      cap(p.img, p.x * W + Math.sin(p.a) * 24, p.y * H, p.s, p.a, 0.8, 0.35 + Math.abs(Math.cos(p.a * 1.7)) * 0.65);
    });

    if (mulai !== null) {
      const t = (performance.now() - mulai) / 1000;

      // 1) bunga mekar memenuhi layar, 2) lalu menyibak
      if (t < 4) {
        const buka = jepit((t - 2.5) / 1.3);
        ctx.fillStyle = `rgba(74, 20, 32, ${jepit((t - 0.5) / 1) * (1 - buka)})`;
        ctx.fillRect(0, 0, W, H);
        tembok.forEach((b) => {
          const m = jepit((t - b.tunda) / 1.1);
          if (m <= 0) return;
          const geser = buka * buka * Math.max(W, H) * 1.1;
          cap(b.f[Math.round(halus(m) * (TAHAP - 1))], b.x + b.ux * geser, b.y + b.uy * geser,
            b.s * (0.25 + 0.75 * halus(m)), b.a + halus(m) * 0.9 + buka);
        });
      }

      // 3) satu bunga jatuh dari atas, meninggalkan jejak
      const p = (t - 3.1) / 2.1;
      if (p >= 0 && p < 1) {
        const pos = jalur(p);
        jejak.push({ x: pos.x + acak(-14, 14), y: pos.y + acak(-14, 14), umur: 0, s: acak(14, 30), a: acak(0, TAU), img: pilih(helai) });
        ctx.lineCap = "round";
        for (let i = 1; i <= 24; i++) {
          const a = jalur(Math.max(p - i * 0.012, 0)), b = jalur(Math.max(p - (i - 1) * 0.012, 0));
          ctx.strokeStyle = `rgba(226, 148, 150, ${0.34 * (1 - i / 25)})`;
          ctx.lineWidth = 54 * (1 - i / 30);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        cap(bunga[4][TAHAP - 1], pos.x, pos.y, Math.min(170, W * 0.36), p * 7);
      }

      // 4) pecah jadi partikel bunga ke seluruh layar
      if (p >= 1 && !sudahPecah) {
        sudahPecah = true;
        const ujung = jalur(1);
        pecah(ujung.x, ujung.y, 260, Math.max(W, H) * 1.15);
        setTimeout(() => selesai && selesai(), 700);
        setTimeout(() => { kanvas.classList.remove("depan"); mulai = null; }, 2600);
      }
    }

    jejak.forEach((j) => {
      j.umur += dt; j.y += 30 * dt; j.a += dt * 2;
      cap(j.img, j.x, j.y, j.s, j.a, 1 - j.umur / 0.9);
    });
    jejak = jejak.filter((j) => j.umur < 0.9);

    partikel.forEach((q) => {
      q.umur += dt;
      const rem = Math.exp(-2.2 * dt);
      q.vx *= rem; q.vy = q.vy * rem + 240 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      cap(q.img, q.x, q.y, q.s, q.a, jepit((q.hidup - q.umur) / 0.8));
    });
    partikel = partikel.filter((q) => q.umur < q.hidup);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    pembuka(saatSelesai) {
      buatTembok();
      selesai = saatSelesai;
      sudahPecah = false;
      mulai = performance.now();
      kanvas.classList.add("depan");
    },
    buket(tampil) { tampilBuket = tampil; },
    taburan(x, y) { pecah(x, y, 90, 700); },
  };
})();
