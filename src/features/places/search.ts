export function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
}

const aliases: Record<string, string> = {
  dalat: "da lat", hanoi: "ha noi", danang: "da nang", hcm: "ho chi minh",
  tphcm: "ho chi minh", "tp hcm": "ho chi minh", "sai gon": "ho chi minh", saigon: "ho chi minh",
};

export function cityKey(city: string) {
  const key = fold(city).replace(/^thanh pho /, "");
  return aliases[key] ?? key.replace(/^tp /, "");
}

function field(value: unknown) {
  return typeof value === "string" ? fold(value.slice(0, 120)) : "";
}

export function intent(query: string, model: Record<string, unknown> = {}) {
  const text = fold(query);
  const city = [...Object.keys(aliases), "da lat", "ha noi", "da nang", "ho chi minh", "hoi an", "hue", "nha trang", "hai phong", "ninh binh", "sa pa", "quang binh"]
    .find(key => (" " + text + " ").includes(" " + key + " "));
  const price = text.match(/\b(duoi|toi da|khong qua|it hon) (\d+(?: 000)?)\s*(k|nghin|ngan|trieu)?\b/);
  const cap = price ? Number(price[2].replace(" ", "")) * (price[3] === "trieu" ? 1e6 : price[3] ? 1000 : 1)
    - Number(["duoi", "it hon"].includes(price[1])) : model.max_price_vnd;
  const rating = model.min_rating;
  const unit = /\b(moi nguoi|mot nguoi|nguoi|dau nguoi)\b/.test(text) ? "per_person"
    : /\b(moi mon|mot mon)\b/.test(text) ? "per_item"
    : /\b(ca nhom|moi nhom)\b/.test(text) ? "per_group" : model.price_unit;
  const keywords = Array.isArray(model.keywords) ? model.keywords.map(field).filter(Boolean).slice(0, 6) : [];
  const remaining = text.replace(city ?? "", "").replace(price?.[0] ?? "", "")
    .replace(/\b(tim|quan|cho|tai|o|giup|minh|goi y|du lich|dia diem|di choi)\b/g, " ");
  return {
    city: cityKey(city ?? field(model.city)),
    district: field(model.district), list: field(model.list), category: field(model.category),
    keywords: keywords.length ? keywords : remaining.split(/\s+/).filter(Boolean).slice(0, 8),
    max_price_vnd: typeof cap === "number" && Number.isSafeInteger(cap) && cap >= 0 ? cap : null,
    price_unit: ["per_person", "per_group", "per_item"].includes(String(unit)) ? String(unit) : "",
    min_rating: typeof rating === "number" && rating >= 0 && rating <= 5 ? rating : null,
    open_at: typeof model.open_at === "string" && /^[1-7] ([01]\d|2[0-3]):[0-5]\d$/.test(model.open_at) ? model.open_at : "",
  };
}
