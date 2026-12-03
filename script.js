const $ = (id) => document.getElementById(id);
function pindah(id) {
  document.querySelectorAll(".layar").forEach((el) => el.classList.toggle("aktif", el.id === id));
  window.scrollTo(0, 0);
}

// ---------- PIN ----------
let kode = "";
let terkunci = false;
const kotak = document.querySelectorAll("#titikPin span");

function gambarPin() {
  kotak.forEach((k, i) => k.classList.toggle("isi", i < kode.length));
}

function tekan(tombol) {
  if (terkunci || !$("login").classList.contains("aktif")) return;
  if (tombol === "⌫") kode = kode.slice(0, -1);
  else if (kode.length < 4) kode += tombol;
  $("pesanPin").textContent = "";
  gambarPin();
  if (kode.length === 4) cekPin();
}

function cekPin() {
  terkunci = true;
  if (kode === PIN) {
    $("pesanPin").textContent = "yeayy bener! 🎉";
    setTimeout(tutupBunga, 500);
  } else {
    $("pesanPin").textContent = "salahh, coba lagi yaa 🥺";
    $("titikPin").classList.add("salah");
    setTimeout(() => {
      $("titikPin").classList.remove("salah");
      kode = "";
      terkunci = false;
      gambarPin();
    }, 600);
  }
}

["1","2","3","4","5","6","7","8","9","","0","⌫"].forEach((angka) => {
  const el = document.createElement(angka ? "button" : "span");
  el.textContent = angka;
  if (angka) {
    el.type = "button";
    el.onclick = () => tekan(angka);
  }
  $("keypad").appendChild(el);
});

document.addEventListener("keydown", (e) => {
  if (/^[0-9]$/.test(e.key)) tekan(e.key);
  if (e.key === "Backspace") tekan("⌫");
});

// ---------- animasi pembuka ----------
function tutupBunga() {
  setTimeout(() => pindah(""), 1900); // sembunyikan login saat layar tertutup bunga
  FX.pembuka(() => {
    pindah("kejutan");
    FX.buket(true);
  });
}

// ---------- amplop & surat ----------
$("namaDari").textContent = DARI;
$("namaUntuk").textContent = UNTUK;
$("judulSurat").textContent = JUDUL_SURAT;
$("pengirim").textContent = "— " + DARI;

$("amplop").onclick = () => {
  $("amplop").disabled = true;
  $("amplop").classList.add("buka");
  const r = $("amplop").getBoundingClientRect();
  FX.taburan(r.left + r.width / 2, r.top + r.height / 2);
  setTimeout(() => {
    FX.buket(false);
    pindah("surat");
    muatTanggapan();
    ketik();
  }, 1700);
};

// surat diketik pelan-pelan, ketuk untuk langsung tampil semua
function ketik() {
  const huruf = Array.from(ISI_SURAT);
  let n = 0;
  const timer = setInterval(() => {
    n = Math.min(n + 1, huruf.length);
    $("isiSurat").textContent = huruf.slice(0, n).join("");
    if (n === huruf.length) {
      clearInterval(timer);
      $("petunjuk").hidden = true;
    }
  }, 28);
  document.querySelector(".kertas-surat").onclick = () => (n = huruf.length);
}

// ---------- tanggapan ----------
const online = DATABASE_URL !== "";
const alamat = DATABASE_URL.replace(/\/$/, "") + "/tanggapan.json";

function bacaLokal() {
  try { return JSON.parse(localStorage.getItem("tanggapan")) || []; }
  catch { return []; }
}

async function ambilData() {
  if (!online) return bacaLokal();
  const res = await fetch(alamat);
  if (!res.ok) throw new Error(res.status);
  return Object.values((await res.json()) || {});
}

async function simpanData(data) {
  if (!online) {
    localStorage.setItem("tanggapan", JSON.stringify([...bacaLokal(), data]));
    return;
  }
  const res = await fetch(alamat, { method: "POST", body: JSON.stringify(data) });
  if (!res.ok) throw new Error(res.status);
}

async function muatTanggapan() {
  try {
    const data = await ambilData();
    $("daftar").innerHTML = "";
    data.sort((a, b) => b.waktu - a.waktu).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item.pesan; // textContent = aman dari kode jahil
      const waktu = document.createElement("small");
      waktu.textContent = new Date(item.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      li.appendChild(waktu);
      $("daftar").appendChild(li);
    });
    if (!online) $("status").textContent = "(mode coba: database belum disambung, tanggapan cuma tersimpan di HP/laptop ini)";
  } catch {
    $("status").textContent = "gagal memuat tanggapan 🥺";
  }
}

$("formTanggapan").onsubmit = async (e) => {
  e.preventDefault();
  const pesan = $("inputTanggapan").value.trim();
  if (!pesan) return;
  const tombol = e.target.querySelector("button");
  tombol.disabled = true;
  try {
    await simpanData({ pesan, waktu: Date.now() });
    $("inputTanggapan").value = "";
    $("status").textContent = "terkirim, makasih yaa 💗";
    await muatTanggapan();
  } catch {
    $("status").textContent = "gagal kirim, coba lagi yaa";
  }
  tombol.disabled = false;
};

// cek tanggapan baru otomatis tiap 10 detik
setInterval(() => {
  if ($("surat").classList.contains("aktif")) muatTanggapan();
}, 10000);
