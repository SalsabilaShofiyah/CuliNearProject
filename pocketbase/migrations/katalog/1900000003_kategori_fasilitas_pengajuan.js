migrate((app) => {
  const umum = ["musala", "parkir", "toilet", "wifi", "ac", "outdoor"];
  const khusus = ["kursi_bayi", "ruang_menyusui", "area_bermain", "kursi_bersandaran", "meja_rendah", "pegangan_tangan", "akses_kursi_roda", "toilet_luas", "lift", "ramp"];

  const tempat = app.findCollectionByNameOrId("tempat");
  tempat.fields.getByName("jenis").values = ["Tradisional", "Legendaris", "Viral"];
  tempat.fields.removeByName("fasilitas");
  tempat.fields.add(new SelectField({ name: "fasilitas_umum", maxSelect: umum.length, values: umum }));
  tempat.fields.add(new SelectField({ name: "fasilitas_khusus", maxSelect: khusus.length, values: khusus }));
  tempat.fields.add(new TextField({ name: "pemilik_id", max: 15 }));
  tempat.fields.add(new TextField({ name: "gambar", max: 40 }));

  const admin = "@request.headers.x_culinear_trust = 'admin'";
  const user = "@request.headers.x_culinear_trust = 'user'";
  const uid = "@request.headers.x_culinear_uid";
  tempat.listRule = `status_kurasi = 'disetujui' || ${admin} || (pemilik_id != '' && pemilik_id = ${uid})`;
  tempat.viewRule = tempat.listRule;
  tempat.createRule = `${admin} || (${user} && @request.body.status_kurasi = 'menunggu' && @request.body.pemilik_id = ${uid})`;
  tempat.updateRule = `${admin} || (${user} && pemilik_id = ${uid} && @request.body.status_kurasi:isset = false && @request.body.pemilik_id:isset = false)`;
  tempat.deleteRule = `${admin} || (${user} && pemilik_id = ${uid})`;
  app.save(tempat);

  app.db().newQuery("UPDATE tempat SET jenis = 'Tradisional' WHERE jenis = 'Warisan'").execute();
  app.db().newQuery("UPDATE tempat SET jenis = 'Legendaris' WHERE jenis = 'Legenda Lokal'").execute();
  app.db().newQuery("UPDATE tempat SET jenis = 'Viral' WHERE jenis = 'Kekinian'").execute();

  const hidangan = app.findCollectionByNameOrId("hidangan");
  hidangan.fields.add(new TextField({ name: "gambar", max: 40 }));
  const lihat = `tempat.status_kurasi = 'disetujui' || ${admin} || (tempat.pemilik_id != '' && tempat.pemilik_id = ${uid})`;
  const kelola = `${admin} || (${user} && tempat.pemilik_id = ${uid})`;
  hidangan.listRule = lihat;
  hidangan.viewRule = lihat;
  hidangan.createRule = `${admin} || (${user} && @request.body.tempat.pemilik_id = ${uid})`;
  hidangan.updateRule = kelola;
  hidangan.deleteRule = kelola;
  app.save(hidangan);

  const data = [
    { nama: "Warung Nasi Ibu Rasti", gambar: "warung", umum: ["musala", "parkir", "toilet"], khusus: ["kursi_bayi", "akses_kursi_roda", "toilet_luas"],
      menu: [["Nasi Timbel Komplit", 28000, "nasi", "umum"], ["Sayur Asem Leuncang", 12000, "sayur", "jarang"], ["Ayam Goreng Kampung", 24000, "ayam", "umum"], ["Es Cendol Dawet", 10000, "es", "umum"]] },
    { nama: "Dapur Lodeh Mbah Karto", gambar: "dapur", umum: ["musala", "parkir", "outdoor"], khusus: ["meja_rendah", "akses_kursi_roda", "kursi_bersandaran"],
      menu: [["Sayur Lodeh Manyung", 22000, "sayur", "jarang"], ["Gudeg Kendil", 30000, "gudeg", "langka"], ["Tempe Bacem", 8000, "gorengan", "umum"], ["Wedang Uwuh", 9000, "teh", "jarang"]] },
    { nama: "Soto Kudus Pak Anam", gambar: "kedai_soto", umum: ["musala", "toilet", "parkir"], khusus: ["kursi_bayi", "ruang_menyusui"],
      menu: [["Soto Kerbau", 26000, "soto", "langka"], ["Sate Kerbau", 24000, "sate", "jarang"], ["Nasi Putih", 5000, "nasi", "umum"], ["Es Teh Manis", 6000, "teh", "umum"]] },
    { nama: "Bakmi Legenda Koh Ahong", gambar: "kedai_bakmi", umum: ["ac", "toilet", "wifi"], khusus: ["kursi_bayi", "toilet_luas", "pegangan_tangan"],
      menu: [["Bakmi Ayam Pangsit", 25000, "mie"], ["Kwetiau Siram", 27000, "mie"], ["Pangsit Goreng", 15000, "gorengan"], ["Es Jeruk Nipis", 9000, "es"]] },
    { nama: "Kopi Tubruk Pak Joko", gambar: "warung_kopi", umum: ["wifi", "outdoor", "parkir"], khusus: ["akses_kursi_roda", "meja_rendah"],
      menu: [["Kopi Tubruk", 8000, "kopi"], ["Pisang Goreng Madu", 12000, "gorengan"], ["Roti Bakar Cokelat", 14000, "roti"], ["Teh Poci", 7000, "teh"]] },
    { nama: "Rooftop Es Krim Senja", gambar: "rooftop", umum: ["ac", "wifi", "toilet", "parkir"], khusus: ["ruang_menyusui", "lift", "area_bermain"],
      menu: [["Es Krim Alpukat Kopi", 32000, "eskrim"], ["Waffle Pisang Keju", 30000, "wafel"], ["Kopi Susu Senja", 24000, "kopi"], ["Matcha Float", 28000, "es"]] },
  ];

  for (const d of data) {
    let r;
    try {
      r = app.findFirstRecordByData("tempat", "nama", d.nama);
    } catch (e) {
      continue;
    }
    r.set("fasilitas_umum", d.umum);
    r.set("fasilitas_khusus", d.khusus);
    r.set("gambar", d.gambar);
    app.save(r);
    const lama = app.findRecordsByFilter("hidangan", "tempat = {:id}", "", 100, 0, { id: r.id });
    for (const h of lama) app.delete(h);
    for (const m of d.menu) {
      const h = new Record(hidangan);
      h.set("tempat", r.id);
      h.set("nama", m[0]);
      h.set("harga", m[1]);
      h.set("gambar", m[2]);
      if (m[3]) h.set("tingkat_langka", m[3]);
      app.save(h);
    }
  }
}, (app) => {});
