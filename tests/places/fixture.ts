export function fixture(batch_id = "fixture-v1", stamp = "2026-01-01T06:00:00+07:00") {
  const Places = Array.from({length: 120}, (_, i) => {
    const city = ["Đà Lạt", "Hà Nội", "Đà Nẵng", "TP.HCM"][i % 4];
    const category = ["Bánh", "Cà phê", "Nhà hàng", "Công viên", "Quà tặng"][i % 5];
    return {
      place_key: "fixture-" + i, batch_id, name: category + " Mẫu " + (i % 60),
      maps_url: "https://www.google.com/maps/place/fixture-" + i,
      city, district: "Trung tâm", address: i + " Đường Ví Dụ", category,
      specialties: [category], tags: ["mẫu"], subcategories: [],
      price_min_vnd: i % 7 === 1 ? "" : i % 7 === 2 ? 0 : 30000,
      price_max_vnd: i % 7 === 1 ? "" : i % 7 === 2 ? 0 : 60000,
      price_unit: ["per_item", "per_person", "per_group", "unknown"][i % 4],
      hours_text: i % 6 === 1 ? "" : "Thứ hai 08:00–18:00",
      opening_hours_json: i % 6 === 1 ? "" : {"1":["08:00-18:00"]},
      business_status: i === 8 ? "permanently_closed" : "operational",
      rating: i % 3 === 1 ? "" : 4.5, rating_scale: 5, rating_source: "Fixture",
      summary: "Dữ liệu kiểm thử", checked_at: stamp, enrichment_status: "partial",
    };
  });
  const Saved = Places.map(({place_key, batch_id, name, maps_url, city}, i) => ({
    place_key,batch_id,name,maps_url, list_name: i % 20 === 0 ? "Dalat bái tránh" : city,
    note: i % 3 ? "Ghi chú " + i : "https://example.org/ref", observed_at: stamp,
  }));
  Saved.push({...Saved[0], list_name: "Ăn vặt", note: "Mua về"},
    {...Saved[20], list_name: "Not suggest", note: ""});
  const counts: Record<string, number> = {};
  for (const s of Saved) counts[s.list_name] = (counts[s.list_name] ?? 0) + 1;
  return {
    metadata: { batch_id, status: "complete", started_at: stamp, completed_at: stamp,
      entry_count: Saved.length, list_count: Object.keys(counts).length, list_counts_json: counts, errors_json: [] },
    Saved, Places,
    Sources: Places.map(p => ({batch_id,place_key:p.place_key,source_url:"https://example.org/menu",
      source_name:"Fixture",fields:Object.keys(p),evidence:"Synthetic menu",checked_at:stamp})),
    Overrides: [{place_key:"fixture-0", field:"price_max_vnd", value:55000, locked:true, updated_at:stamp}],
  };
}
