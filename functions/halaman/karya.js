/* Judul dan keterangan halaman karya disisipkan di server, lihat alat/kepala-halaman.mjs. */
import { antar } from '../../alat/kepala-halaman.mjs';

export const onRequestGet = antar('karya', 'id');
