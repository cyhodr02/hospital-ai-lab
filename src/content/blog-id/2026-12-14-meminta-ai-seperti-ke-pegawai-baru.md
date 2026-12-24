---
title: "Meminta AI seperti ke pegawai baru: lima cek lima menit"
description: "Draf pengumuman dari AI kurang pas? Bisa jadi permintaannya yang perlu dibenahi. Lima cek ringan dari panduan resmi Anthropic untuk dicoba minggu ini."
pubDate: 2026-12-14
category: "Alat AI"
draft: false
---

Anda meminta AI membuat pengumuman untuk bangsal, tetapi hasilnya tidak sesuai. Reaksi pertama biasanya menyalahkan AI. Sebelum itu, ada baiknya membaca ulang permintaan Anda sendiri. Bayangkan kalimat yang sama diberikan kepada pegawai baru yang belum tahu kebiasaan kerja di rumah sakit Anda.

## Yang dikatakan panduan resmi

Panduan prompt resmi Anthropic (perusahaan pembuat Claude) membandingkan model dengan "pegawai baru yang cemerlang" yang belum mengenal norma dan alur kerja organisasi Anda. Ada pengujian sederhana: tunjukkan permintaan Anda kepada rekan yang hampir tidak tahu konteksnya. Jika rekan itu bingung, AI kemungkinan besar juga bingung.

Bagian yang sama menganjurkan agar format dan batasan hasil disebutkan dengan jelas, serta memakai nomor jika urutan langkah penting. Bagian lain menjelaskan bahwa alasan di balik sebuah instruksi membantu AI memahami tujuan. Dalam contoh panduan itu, larangan memakai tanda elipsis lebih baik disertai alasan: jawaban akan dibacakan oleh mesin suara yang tidak dapat mengucapkannya.

## Cek lima menit

Berikut **adaptasi untuk rumah sakit dari situs ini**, bukan kutipan panduan. Sebelum mengirim permintaan, jawab lima pertanyaan:

1. Untuk siapa dan di mana teks ini dipakai (misalnya pengumuman di papan bangsal)?
2. Mengapa penting (pembaca belum paham singkatan, sehingga perlu dijelaskan)?
3. Bentuk apa yang diinginkan: panjang, jumlah butir, paragraf atau tabel?
4. Jika ada urutan, apakah langkahnya diberi nomor?
5. Apakah rekan yang tidak tahu konteks akan mengerti permintaan ini?

Contoh: alih-alih "Buat panduan untuk pegawai baru", tulis "Buat draf panduan minggu pertama untuk perawat baru. Jabarkan singkatan, jadwal dalam lima butir bernomor, panjang satu halaman. Bagian yang berbeda di rumah sakit kami kosongkan dengan tanda [perlu dicek]."

## Yang perlu diingat

- Panduan itu ditujukan bagi pengembang. Pemakaian di layar obrolan adalah adaptasi, dan hasilnya bergantung pada layanan yang dipakai.
- Tanggal, angka, dan aturan dalam draf harus diperiksa manusia.
- Jangan memasukkan nama pasien atau pegawai dan data pribadi lain ke layanan AI; periksa dahulu pedoman keamanan informasi rumah sakit Anda.

## Ringkasan

- Panduan Anthropic menyarankan memperlakukan AI sebagai pegawai baru yang cakap tetapi belum tahu konteks, dan menulis permintaan secara konkret.
- Sebutkan format dan batasan, beri nomor pada langkah, dan jelaskan alasan.
- Lima cek di atas adalah adaptasi, bukan syarat dari panduan.

*Sumber: [Anthropic, "Prompting best practices"](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), bagian "Be clear and direct" dan "Add context to improve performance". Diperiksa 14 Desember 2026.*

---

*Konten situs ini bersifat informasi umum, penelitian, dan pendidikan, serta tidak menggantikan diagnosis atau saran medis untuk pasien tertentu.*
