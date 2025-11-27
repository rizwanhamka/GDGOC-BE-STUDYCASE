# 🍽️ Menu REST API – GDGoC Backend Study Case
REST API sederhana berbasis **Express.js** untuk mengelola data menu makanan & minuman.  
API ini menggunakan pendekatan **stateless**, sehingga setiap request akan diproses menggunakan database default yang tidak berubah.

Project ini dibuat untuk keperluan **pengujian Postman**, sehingga aman dijalankan dalam urutan apapun (randomized test).

---

## 🚀 Features
- Stateless API (DB selalu fresh setiap request)
- Full CRUD (Create, Read, Update, Delete)
- Filtering & Sorting
- Full-text Search (name, description, ingredients)
- Pagination
- Grouping by category (count / list)
- Error handling terstruktur
- Clean code + reusable processing function

---

## 📦 Tech Stack
- **Node.js**
- **Express.js**
- **Morgan** (request logger)
- **Body-parser** (JSON parser)

---

## 🛠️ Installation

```bash
# Clone repository
git clone <repo-url>

# Masuk folder project
cd backend-gdgoc

# Install dependencies
npm install
