// ================== DATA SISWA PAGE ==================
async function loadDataSiswa() {
  const data = await window.electronAPI.readData();
  const tbody = document.getElementById('dataTabel');
  tbody.innerHTML = '';

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center">Belum ada data siswa</td></tr>';
    return;
  }

  data.forEach((siswa) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${siswa.nis}</td>
      <td>${siswa.nisn}</td>
      <td>${siswa.nama}</td>
      <td>${siswa.jk}</td>
      <td>${siswa.kelas}</td>
      <td>${siswa.sp || '-'}</td>
      <td>-</td>
    `;
    tbody.appendChild(tr);
  });
}

if (document.getElementById('dataTabel')) loadDataSiswa();

// ================== TAMBAH SISWA PAGE ==================
const formTambah = document.getElementById('formTambah');
if (formTambah) {
  formTambah.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nis = document.getElementById('nis').value.trim();
    const nisn = document.getElementById('nisn').value.trim();
    const nama = document.getElementById('nama').value.trim();
    const kelas = document.getElementById('kelas').value.trim();
    const jk = document.getElementById('jk').value;

    if (!nis || !nisn || !nama || !kelas || !jk) {
      alert('Harap isi semua data!');
      return;
    }

    const data = await window.electronAPI.readData();
    data.push({ id: Date.now(), nis, nisn, nama, kelas, jk });
    const result = await window.electronAPI.saveData(data);

    if (result.success) {
      alert('Data berhasil ditambahkan!');
      window.location.href = 'index.html';
    } else {
      alert('Gagal menyimpan data!');
    }
  });

  // Tombol ekspor dan impor
  document.getElementById('exportBtn').addEventListener('click', async () => {
    const result = await window.electronAPI.exportExcel();
    alert(result.success ? 'Data berhasil diekspor!' : 'Gagal ekspor: ' + result.error);
  });

  document.getElementById('importBtn').addEventListener('click', async () => {
    const result = await window.electronAPI.importExcel();
    alert(result.success ? `Data berhasil diimpor (${result.data.length} siswa)` : 'Gagal impor: ' + result.error);
  });
}
