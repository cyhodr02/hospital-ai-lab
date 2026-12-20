---
title: "Rekap keluhan pasien dengan AI: ubah jadi soal pilihan ganda"
description: "Minta AI mengelompokkan masukan pasien tetapi hasilnya penjelasan panjang? Cara dari panduan resmi Google agar jawaban pendek dan mudah direkap."
pubDate: 2026-12-21
category: "Alat AI"
draft: false
---

Menjelang akhir tahun, banyak unit pengaduan dan bagian pelayanan merekap masukan pasien: berapa yang soal fasilitas, waktu tunggu, pelayanan staf, atau biaya. Pekerjaan memilah seperti ini tampak cocok diserahkan kepada AI. Masalahnya, jawaban AI sering datang sebagai paragraf penjelasan per masukan, atau AI membuat kelompok baru yang tidak ada di daftar Anda. Akhirnya Anda tetap harus merapikannya sebelum masuk ke tabel.

## Yang dikatakan panduan resmi

Panduan resmi Google untuk menyusun prompt Gemini memiliki bagian tentang strategi memperbaiki prompt. Salah satunya: jika model kurang mengikuti instruksi, ganti tugasnya dengan tugas serupa yang menghasilkan hal yang sama. Dalam contoh panduan itu, model ditanya sebuah buku termasuk kategori apa, lengkap dengan pilihan kategorinya, tetapi model menjawab dengan kalimat panjang yang melampaui pilihan. Ketika pertanyaan yang sama disebut jelas sebagai soal pilihan ganda, model hanya menjawab satu pilihan dengan singkat.

Panduan yang sama juga menjelaskan bahwa prompt dapat memuat batasan, yaitu apa yang harus dan tidak boleh dilakukan model.

## Contoh untuk rekap masukan pasien

Berikut **adaptasi untuk rumah sakit dari situs ini**, bukan kutipan panduan. Ganti pilihan dan teks dalam kurung saja.

> Ini soal pilihan ganda. Untuk setiap teks di bawah, pilih tepat satu dari pilihan (fasilitas, waktu tunggu, pelayanan staf, biaya, lainnya). Jangan membuat kelompok yang tidak ada di pilihan. Jawab satu baris per teks dengan bentuk "nomor: kelompok". Teks: (tempel di sini)

Tiga hal kecil yang membantu:

1. **Sediakan pilihan "lainnya".** Masukan yang tidak cocok ke mana pun tidak dipaksakan ke kelompok yang salah.
2. **Samakan daftar pilihan setiap bulan.** Jika nama kelompok berubah-ubah, rekap antarbulan sulit dibandingkan.
3. **Beri nomor pada setiap masukan.** Jawaban "nomor: kelompok" lalu mudah dicocokkan dengan teks aslinya.

## Yang perlu diingat

- Contoh dalam panduan dibuat untuk model Gemini. Hasil pada layanan AI lain bisa berbeda.
- Jawaban yang pendek belum tentu benar. Sebelum merekap, cocokkan sendiri beberapa masukan dengan teks aslinya, terutama yang masuk ke "lainnya".
- Masukan pasien sering memuat nama, nomor telepon, atau keterangan kondisi kesehatan. Hapus dulu data seperti itu, dan periksa pedoman keamanan informasi rumah sakit Anda sebelum memakai layanan AI.
- Pengelompokan oleh AI membantu rekap, tetapi tindak lanjut setiap keluhan tetap diputuskan oleh petugas.

## Ringkasan

- Panduan resmi Google menyarankan mengganti tugas yang kurang diikuti model dengan tugas serupa, misalnya soal pilihan ganda.
- Untuk rekap masukan pasien, beri daftar pilihan tetap, larang kelompok baru, dan minta jawaban satu baris.
- Periksa sebagian hasil secara manual dan jangan memasukkan data pribadi pasien.

*Sumber: [Google, "Prompt design strategies"](https://aistudio.google.com/docs/prompting-strategies), bagian "Prompt iteration strategies" dan "Constraints". Diperiksa 21 Desember 2026.*

---

*Konten situs ini bersifat informasi umum, penelitian, dan pendidikan, serta tidak menggantikan diagnosis atau saran medis untuk pasien tertentu.*
