// import import dulu bank
const express = require("express");
const bodyParser = require("body-parser");
const morgan = require("morgan");

const app = express();

// middleware
app.use(morgan("dev"));
app.use(bodyParser.json());

// helper tanggal buat ngebikin timestampzzz dalam format iso (standar api)
const now = () => new Date().toISOString();

// database bawaan, jangan diubah langsung (buat stateless),
const DEFAULT_DB = {
  menus: [
    {
      id: 1,
      name: "Es Kopi Susu",
      category: "drinks",
      calories: 180,
      price: 25000,
      ingredients: ["coffee", "milk", "ice", "sugar"],
      description: "Classic iced coffee",
      created_at: now(),
      updated_at: now(),
    },
    {
      id: 2,
      name: "Nasi Goreng Special",
      category: "foods",
      calories: 580,
      price: 30000,
      ingredients: ["rice", "egg", "chicken", "spices"],
      description: "Homemade fried rice",
      created_at: now(),
      updated_at: now(),
    },
  ],
};

// fungsi biar dapet db fresh terus tiap request
const getDb = () => JSON.parse(JSON.stringify(DEFAULT_DB));

// validasi input biar gak nulis panjang di router (biar egkk kosonk)
const isValidPayload = (body) => {
  const { name, category, calories, price, ingredients, description } = body;
  return (
    name &&
    category &&
    calories != null &&
    price != null &&
    Array.isArray(ingredients) &&
    description
  );
};

// otak utama buat filter, sort, sama pagingw
const processData = (query) => {
  let list = getDb().menus;
  const { q, category, min_price, max_price, max_cal, sort, page, per_page } =
    query;

  // 1. filtering
  if (q) {
    const low = q.toLowerCase();
    list = list.filter(
      (m) =>
        m.name.toLowerCase().includes(low) ||
        m.description.toLowerCase().includes(low) ||
        m.ingredients.join(" ").toLowerCase().includes(low)
    );
  }

  if (category) list = list.filter((m) => m.category === category);
  if (min_price) list = list.filter((m) => m.price >= Number(min_price));
  if (max_price) list = list.filter((m) => m.price <= Number(max_price));
  if (max_cal) list = list.filter((m) => m.calories <= Number(max_cal));

  // 2. sorting
  if (sort) {
    const [field, dir] = sort.split(":");
    list.sort((a, b) => {
      if (a[field] < b[field]) return dir === "desc" ? 1 : -1;
      if (a[field] > b[field]) return dir === "desc" ? -1 : 1;
      return 0;
    });
  }

  // 3. pagination
  if (per_page) {
    const p = Number(page) || 1;
    const pp = Number(per_page);
    const start = (p - 1) * pp;

    return {
      data: list.slice(start, start + pp),
      pagination: {
        total: list.length,
        page: p,
        per_page: pp,
        total_pages: Math.ceil(list.length / pp),
      },
    };
  }

  return { data: list };
};

// --- routes ---

// reset data
app.get("/seed", (req, res) => {
  res.json({ message: "Seeded", data: getDb().menus });
});

// ambil semua menu atau cari
app.get(["/menu", "/menu/search"], (req, res) => {
  res.json(processData(req.query));
});

// grouping kategori
app.get("/menu/group-by-category", (req, res) => {
  const { mode = "count", per_category = 0 } = req.query;
  const menus = getDb().menus;

  // bikin object kosong buat nampung
  const group = menus.reduce((acc, item) => {
    acc[item.category] = acc[item.category] || [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const result = {};

  // logic map data sesuai mode
  Object.keys(group).forEach((cat) => {
    if (mode === "list") {
      result[cat] = per_category
        ? group[cat].slice(0, Number(per_category))
        : group[cat];
    } else if (mode === "count") {
      result[cat] = group[cat].length;
    }
  });

  if (!Object.keys(result).length && mode !== "count" && mode !== "list") {
    return res.status(400).json({ message: "Invalid mode" });
  }

  res.json({ data: result });
});

// detail satu menu
app.get("/menu/:id", (req, res) => {
  const item = getDb().menus.find((m) => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Menu not found" });
  res.json({ data: item });
});

// tambah menu baru
app.post("/menu", (req, res) => {
  if (!isValidPayload(req.body)) {
    return res.status(400).json({ message: "Invalid payload" });
  }

  const newItem = {
    id: Date.now(),
    ...req.body,
    created_at: now(),
    updated_at: now(),
  };

  res.status(201).json({ message: "Menu created", data: newItem });
});

// update menu (dummy doangs)
app.put("/menu/:id", (req, res) => {
  const item = getDb().menus.find((m) => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Menu not found" });

  if (!isValidPayload(req.body)) {
    return res.status(400).json({ message: "Invalid payload" });
  }

  const updated = { ...item, ...req.body, updated_at: now() };
  res.json({ message: "Menu updated", data: updated });
});

// hapus menu (dummy doang)
app.delete("/menu/:id", (req, res) => {
  const item = getDb().menus.find((m) => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Menu not found" });

  res.json({ message: "Menu deleted" });
});

// kalo routenya egak ketemu
app.use((req, res) => res.status(404).json({ message: "Endpoint not found" }));

// jalanin servernya boskuu
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000 (STATELESS MODE)");
});
