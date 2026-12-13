migrate((app) => {
  const ulasan = app.findCollectionByNameOrId("ulasan");
  ulasan.fields.getByName("persona").values = ["umum", "balita", "lansia", "disabilitas"];
  app.save(ulasan);
  app.db().newQuery("UPDATE ulasan SET persona = 'disabilitas' WHERE persona = 'kursi_roda'").execute();
}, (app) => {});
