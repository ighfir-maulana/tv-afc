// Konfigurasi bawaan. Dipakai saat belum pernah sinkron sama sekali.
window.DEFAULT_DATA = {
  masjid: { nama: 'Masjid Al Fattah', alamat: 'Al-Fattah Center · Rembang', logo: 'assets/logo.jpg' },
  lokasi: { lat: -6.7075403, lng: 111.3472325, tz: 7, zona: 'WIB' },
  koreksi: { imsak: 0, subuh: 0, terbit: 0, dhuha: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 },
  hijriOffset: 0,
  tema: { primer: '#4A2E1C', aksen: '#EE8A1C', latar: '#17100B' },
  iqamah: { subuh: 10, dzuhur: 10, ashar: 10, maghrib: 7, isya: 10 },
  durasiAdzan: 4,          // menit tampilan "Adzan"
  durasiSholat: 12,        // menit layar tenang setelah iqamah
  durasiJumat: 40,         // menit layar tenang saat Jumat (khutbah + sholat)
  peringatanMenit: 10,     // banner "menjelang adzan"
  runningText: [
    'Mohon matikan atau senyapkan HP selama berada di dalam masjid',
    'Luruskan dan rapatkan shaf',
  ],
  slides: [
    { id: 's1', jenis: 'teks', judul: 'Selamat datang', isi: 'Semoga Allah menerima ibadah kita semua.', durasi: 12, aktif: true },
  ],
  jumat: { tanggal: '', khatib: '', imam: '', muadzin: '' },
  kas: { tampil: true, saldo: 0, masuk: 0, keluar: 0, periode: '' },
  kajian: [ // {hari:'Ahad', jam:'Ba\'da Maghrib', judul:'', pemateri:''}
  ],
  ramadhan: { aktif: false },
  modeAcara: { aktif: false, judul: '', subjudul: '' },
  hadits: [
    { teks: 'Sebaik-baik amal adalah sholat pada awal waktunya.', sumber: 'HR. Tirmidzi' },
    { teks: 'Kebersihan adalah sebagian dari iman.', sumber: 'HR. Muslim' },
  ],
};
