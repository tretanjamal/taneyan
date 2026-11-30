/* Daftar gambar yang bisa dibuat sendiri, lengkap dengan prompt siap pakai.
   Simpan hasilnya di aset/gambar/<berkas> dengan akhiran .webp, .png, atau .jpg. */
(function (g) {
  'use strict';
  const GAYA = 'Isometric editorial vector illustration viewed from above at a 30 degree angle, clean geometric shapes, flat shading with three tones per object, soft short shadows, no outlines, limited palette of deep sea teal #0D2E3A, terracotta roof red #A9482F, crimson #B8352F, brass yellow #D0951F, leaf green #1D6B4F, sky blue #1F6FA8 and salt white #F4F7F6, calm and professional, balanced composition with generous empty space around the subject';
  const LARANG = 'No text, no letters, no numbers, no logos, no government emblems, no watermark, no photorealism, no real or recognizable people, no distorted hands or faces.';
  const p = (isi, latar) => `${isi} ${GAYA}. Background: ${latar}. ${LARANG}`;
  const SAMPUL = 'Cover artwork for an educational resource, subject placed slightly right of center and filling about two thirds of the frame.';

  g.ASET = [
    { grup: 'Beranda', berkas: 'beranda/jenis-gim', judul: 'Kartu gim edukasi', rasio: '4:3', ukuran: '1600 x 1200', prioritas: 1,
      prompt: p('An isometric tablet lying flat with a colorful learning game on its screen: a small path of stepping tiles, a few raised blocks, a flag at the finish and three stars. Two Indonesian elementary school students in white shirts and red bottoms, one girl wearing a white hijab, stand beside the tablet and play together.', 'plain soft blush #F3DEDA') },
    { grup: 'Beranda', berkas: 'beranda/jenis-video', judul: 'Kartu video pembelajaran', rasio: '4:3', ukuran: '1600 x 1200', prioritas: 1,
      prompt: p('An isometric classroom corner turned into a simple recording studio: a female Indonesian teacher in a modest batik outfit and hijab explains the water cycle on a whiteboard using only simple drawings of sun, cloud and sea. A smartphone on a tripod and a small ring light face her.', 'plain soft sky blue #D9E7F1') },
    { grup: 'Beranda', berkas: 'beranda/jenis-rpm', judul: 'Kartu perencanaan pembelajaran', rasio: '4:3', ukuran: '1600 x 1200', prioritas: 1,
      prompt: p('An isometric wooden teacher desk with neatly arranged planning materials: open planner with abstract lines, sticky notes, a mind map made of simple shapes, pencils, a glass of tea and a small pot plant. Two Indonesian teachers, a man wearing a black peci cap and a woman wearing a hijab, discuss the plan.', 'plain soft wheat #F5E6C6') },
    { grup: 'Beranda', berkas: 'beranda/ajakan-kirim', judul: 'Ajakan kirim karya', rasio: '4:3', ukuran: '1600 x 1200', prioritas: 1,
      prompt: p('An isometric Indonesian village school with a terracotta tiled roof, a paved yard and a few palmyra palm trees. Teachers walk toward the school carrying a tablet, a camera and folders, students in red-white and navy-white uniforms greet them. Warm feeling of gathering and sharing.', 'plain deep sea teal #0D2E3A') },
    { grup: 'Halaman', berkas: 'halaman/tentang', judul: 'Taneyan lanjhang untuk halaman Tentang', rasio: '16:9', ukuran: '1920 x 1080', prioritas: 1,
      prompt: p('A traditional Madurese family compound called taneyan lanjhang: a long shared courtyard, a row of wooden houses with terracotta hipped roofs and slightly upturned ridge ends facing the courtyard, a small raised prayer house with a green pyramid roof at the west end, kitchens on the opposite side, palmyra palms around. Teachers and students sit together on mats in the courtyard, reading books and using a tablet.', 'plain pale sage #D9E6DF') },
    { grup: 'Halaman', berkas: 'halaman/masuk', judul: 'Halaman masuk dashboard', rasio: '4:5', ukuran: '1440 x 1800', prioritas: 2,
      prompt: p('An isometric office table seen from above where education officers review learning materials: a large flat screen lying at an angle with abstract bar charts and a simple tile map, stacks of folders with check marks, a magnifying glass and a stamp. One male and one female Indonesian officer in neat khaki uniforms without badges.', 'plain deep sea teal #0D2E3A') },
    { grup: 'Halaman', berkas: 'halaman/panduan', judul: 'Halaman panduan', rasio: '3:2', ukuran: '1200 x 800', prioritas: 2,
      prompt: p('An isometric stack of three guide books in green, crimson and brass colors with a checklist card showing only check marks, a pencil and a small compass on top.', 'plain pale gray green #E9EFED') },
    { grup: 'Halaman', berkas: 'halaman/bagikan', judul: 'Gambar pratinjau saat tautan dibagikan', rasio: '1.91:1', ukuran: '1200 x 630', prioritas: 2,
      prompt: p('A wide aerial isometric view of a traditional Madurese taneyan lanjhang: two long rows of houses with terracotta hipped roofs face each other across one shared white courtyard, some windows glow warm yellow, teachers and students gather in the courtyard. Subject on the right half, left half left empty for a title to be added later.', 'plain deep sea teal #0D2E3A') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/panen-garam', judul: 'Panen Garam', rasio: '8:5', ukuran: '1280 x 800', prioritas: 1,
      prompt: p(`${SAMPUL} A salt farm on the coast of Madura with rectangular evaporation ponds, white salt pyramids, small sacks of salt grouped in countable bundles and a cheerful salt farmer with a wooden rake.`, 'plain deep blue #1E4D73') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/pasar-pecahan', judul: 'Pasar Pecahan', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} A small traditional market stall selling round cakes, some cakes cut into halves, thirds and quarters, arranged on banana leaves.`, 'plain deep blue #1E4D73') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/rantai-makanan-pesisir', judul: 'Rantai Makanan Pesisir', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} A cutaway block of a mangrove coast showing plankton, small shrimp, a milkfish, an egret and a sea eagle placed in order along a gentle curve.`, 'plain forest green #2A6A4B') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/kosakata-bhasa-madhura', judul: 'Kosakata Bhâsa Madhurâ', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} A set of picture cards standing upright, each showing one simple object: a house, the sea, a fish, a pile of salt, a cow and a water jar. The cards have pictures only.`, 'plain plum #74375A') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/hitung-perahu', judul: 'Hitung Perahu', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} Five colorful traditional Madurese sailing boats with triangular sails on calm water near a small pier, friendly and simple for kindergarten children.`, 'plain amber #A7641F') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/perjalanan-air', judul: 'Perjalanan Air', rasio: '8:5', ukuran: '1280 x 800', prioritas: 1,
      prompt: p(`${SAMPUL} A cutaway landscape block showing the water cycle: sea, sun, rising vapor, cloud, rain over a green hill and a river flowing back to the sea.`, 'plain forest green #2A6A4B') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/dari-laut-menjadi-garam', judul: 'Dari Laut Menjadi Garam', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} Three connected blocks showing the steps of salt making: sea water channel, evaporation pond under the sun, and harvested white salt crystals in baskets.`, 'plain forest green #2A6A4B') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/mengenal-motif-batik-madura', judul: 'Mengenal Motif Batik Madura', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} A batik cloth stretched on a wooden frame with bold floral motifs in red, yellow and green on a dark ground, a canting tool and a small wax stove beside it.`, 'plain burnt sienna #94451F') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/air-bersih-di-desaku', judul: 'Air Bersih di Desaku', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} A village well with a pulley, clay jars, students in red-white uniforms taking notes and measuring the water level, dry ground on one side and green plants on the other.`, 'plain forest green #2A6A4B') },
    { grup: 'Sampul karya contoh', berkas: 'sampul/wirausaha-garam-kelas-9', judul: 'Wirausaha Garam Kelas 9', rasio: '8:5', ukuran: '1280 x 800', prioritas: 2,
      prompt: p(`${SAMPUL} Students in navy-white uniforms designing plain unlabeled packaging for salt products: pouches, jars and boxes on a table with a small scale and coins.`, 'plain bronze #7B5A1B') }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
