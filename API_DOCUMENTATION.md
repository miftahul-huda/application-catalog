# Documentation API & OpenAPI (Swagger) — Application Catalog Backend

Dokumen ini berisi panduan lengkap **API Endpoints**, mekanisme autentikasi, serta integrasi **Swagger / OpenAPI 3.0 UI** untuk backend **Application Catalog System**.

---

## 1. Akses Swagger UI Interactive

Backend Express menyediakan dokumentasi interaktif yang dapat diakses langsung via browser:

- **Swagger UI (Interactive Console)**: `http://localhost:5050/api-docs`
- **OpenAPI Spec (Raw JSON)**: `http://localhost:5050/api-docs.json`

Swagger UI memungkinkan developer dan tim QA untuk langsung mencoba pengujian (*Try it out*) terhadap seluruh RESTful endpoint secara interaktif.

---

## 2. Mekanisme Autentikasi & Authorization

Aplikasi menggunakan autentikasi JWT terproteksi yang dapat dikirimkan melalui dua cara:
1. **Cookie Session**: Cookie bernama `token` (Set secara otomatis via HTTP-only Cookie saat login).
2. **Bearer Token Header**: `Authorization: Bearer <token>`

### Tingkat Hak Akses (*Middleware Guards*):
- **`protect`**: Wajib melampirkan JWT token session yang valid.
- **`approvedOnly`**: Pengguna harus memiliki status persetujuan `isApproved = true`.
- **`internalOnly`**: Khusus pengguna internal (`Admin` / `User`), pengguna bertipe `External` ditolak (kecuali pada endpoint khusus).
- **`adminOnly`**: Khusus pengguna dengan peranan `Admin`.

---

## 3. Daftar Lengkap API Endpoints

### A. Autentikasi (`/api/auth`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/google` | Public | Autentikasi/Registrasi via Google OAuth ID Token | `{ "credential": "<google_id_token>" }` |
| `GET` | `/api/auth/me` | `protect` | Mengambil data profil & session pengguna saat ini | Header Cookie / Bearer Token |
| `POST` | `/api/auth/logout` | Public | Menghapus token cookie session (Logout) | — |

---

### B. Group Aplikasi / Solusi (`/api/app-groups`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/app-groups` | `internalOnly` | Mengambil seluruh daftar kelompok aplikasi | — |
| `GET` | `/api/app-groups/:id` | `internalOnly` | Mengambil detail kelompok aplikasi berdasarkan ID (e.g. `APPG-0001`) | Path: `id` |
| `POST` | `/api/app-groups` | `internalOnly` | Membuat kelompok aplikasi baru | `{ "name": "...", "projectId": 1, "ownerName": "...", "description": "..." }` |
| `PUT` | `/api/app-groups/:id` | `internalOnly` | Memperbarui data kelompok aplikasi | Path: `id`, Body: Data updated |
| `DELETE` | `/api/app-groups/:id` | `internalOnly` | Menghapus kelompok aplikasi beserta aplikasinya | Path: `id` |
| `POST` | `/api/app-groups/:id/duplicate` | `internalOnly` | Menduplikasi kelompok aplikasi | Path: `id` |
| `POST` | `/api/app-groups/:id/documents` | `internalOnly` | Menambahkan tautan dokumen ke grup | `{ "title": "...", "url": "...", "type": "file" }` |
| `DELETE` | `/api/app-groups/:id/documents/:index` | `internalOnly` | Menghapus dokumen grup berdasarkan indeks | Path: `id`, `index` |
| `GET` | `/api/app-groups/:id/relationships` | `internalOnly` | Mengambil relasi integrasi antar aplikasi di grup | Query: `?environmentId=1` |

---

### C. Aplikasi Individual (`/api/apps`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/apps` | `approvedOnly` | Mengambil daftar aplikasi (Dukungan Pagination & Filter) | Query: `?page=1&limit=20&search=...&groupId=...&categoryId=...&functionId=...` |
| `GET` | `/api/apps/:id` | `approvedOnly` | Mengambil detail lengkap aplikasi | Path: `id` (e.g. `APPI-APPG0001-001`) |
| `POST` | `/api/apps` | `approvedOnly` | Membuat entitas aplikasi baru | `{ "groupId": "APPG-0001", "name": "...", "categoryId": 1, "functionId": 1, "status": "Active", "techStack": {} }` |
| `PUT` | `/api/apps/:id` | `approvedOnly` | Memperbarui data aplikasi | Path: `id`, Body: Data updated |
| `DELETE` | `/api/apps/:id` | `approvedOnly` | Menghapus aplikasi beserta data turunannya | Path: `id` |
| `POST` | `/api/apps/:id/duplicate` | `approvedOnly` | Menduplikasi aplikasi | Path: `id` |
| `POST` | `/api/apps/:id/developers` | `approvedOnly` | Menugaskan developer ke aplikasi | `{ "userId": "<uuid>", "roleId": 1 }` |
| `DELETE` | `/api/apps/:id/developers/:devId` | `approvedOnly` | Menghapus penugasan developer | Path: `id`, `devId` |

---

### D. Server Deployment (`/api/deployments`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/deployments` | `internalOnly` | Mengambil daftar deployment server | Query: `?page=1&limit=20&appId=...&groupId=...&environmentId=...&search=...` |
| `POST` | `/api/deployments` | `internalOnly` | Mencatat rilis deployment baru | `{ "applicationId": "...", "title": "Prod Release", "platformId": 1, "environmentId": 3, "url": "...", "envVars": [] }` |
| `PUT` | `/api/deployments/:id` | `internalOnly` | Memperbarui catatan deployment | Path: `id`, Body: Data updated |
| `DELETE` | `/api/deployments/:id` | `internalOnly` | Menghapus catatan deployment | Path: `id` |

---

### E. Task & Backlog Pekerjaan (`/api/backlogs`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/backlogs` | `internalOnly` | Mengambil daftar backlog pekerjaan | Query: `?page=1&limit=20&applicationId=...&statusId=...&search=...` |
| `GET` | `/api/backlogs/:id` | `internalOnly` | Mengambil detail backlog | Path: `id` |
| `POST` | `/api/backlogs` | `internalOnly` | Membuat item backlog baru | `{ "applicationId": "...", "content": "Fix login bug", "statusId": 1, "assigneeIds": ["<uuid>"] }` |
| `PUT` | `/api/backlogs/:id` | `internalOnly` | Memperbarui item backlog | Path: `id`, Body: Data updated |
| `PATCH` | `/api/backlogs/:id/status` | `internalOnly` | Mengubah status backlog & mencatat log audit | `{ "statusId": 2 }` |
| `DELETE` | `/api/backlogs/:id` | `internalOnly` | Menghapus item backlog | Path: `id` |

---

### F. Repositori Kode Sumber (`/api/source-codes`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/source-codes` | `internalOnly` | Mengambil daftar repositori kode | Query: `?applicationId=...` |
| `POST` | `/api/source-codes` | `internalOnly` | Menambahkan referensi repositori Git | `{ "applicationId": "...", "url": "https://github.com/...", "description": "..." }` |
| `PUT` | `/api/source-codes/:id` | `internalOnly` | Memperbarui referensi repositori | Path: `id` |
| `DELETE` | `/api/source-codes/:id` | `internalOnly` | Menghapus referensi repositori | Path: `id` |

---

### G. Laporan Bug & Error (`/api/bug-histories`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/bug-histories` | `internalOnly` | Mengambil daftar laporan bug | Query: `?applicationId=...&status=...` |
| `POST` | `/api/bug-histories` | `internalOnly` | Melaporkan masalah/bug baru | `{ "applicationId": "...", "title": "...", "description": "...", "reportedBy": "..." }` |
| `PUT` | `/api/bug-histories/:id` | `internalOnly` | Memperbarui penanganan bug | Path: `id` |
| `DELETE` | `/api/bug-histories/:id` | `internalOnly` | Menghapus catatan bug | Path: `id` |

---

### H. Dokumentasi Teknis (`/api/documentations` & `/api/group-documentations`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/documentations` | `approvedOnly` | Mengambil dokumen aplikasi | Query: `?applicationId=...` |
| `POST` | `/api/documentations` | `internalOnly` | Membuat dokumen aplikasi baru | `{ "applicationId": "...", "title": "...", "content": "# Markdown content" }` |
| `PUT` | `/api/documentations/:id` | `internalOnly` | Memperbarui dokumen aplikasi | Path: `id` |
| `DELETE` | `/api/documentations/:id` | `internalOnly` | Menghapus dokumen aplikasi | Path: `id` |
| `GET` | `/api/group-documentations` | `approvedOnly` | Mengambil dokumen arsitektur grup | Query: `?groupId=...` |
| `POST` | `/api/group-documentations` | `internalOnly` | Membuat dokumen grup baru | `{ "groupId": "...", "type": "Architecture & Topology", "title": "...", "content": "..." }` |
| `PUT` | `/api/group-documentations/:id` | `internalOnly` | Memperbarui dokumen grup | Path: `id` |
| `DELETE` | `/api/group-documentations/:id` | `internalOnly` | Menghapus dokumen grup | Path: `id` |

---

### I. Relasi Integrasi Antar Sistem (`/api/relationships`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/relationships` | `approvedOnly` | Mengambil pemetaan integrasi antar aplikasi/sistem | Query: `?applicationId=...` |
| `POST` | `/api/relationships` | `internalOnly` | Membuat catatan hubungan integrasi | `{ "applicationId": "...", "externalSystemType": "Messaging", "externalSystemProduct": "Kafka", "communicationProtocol": "gRPC" }` |
| `PUT` | `/api/relationships/:id` | `internalOnly` | Memperbarui catatan integrasi | Path: `id` |
| `DELETE` | `/api/relationships/:id` | `internalOnly` | Menghapus catatan integrasi | Path: `id` |

---

### J. Basis Pengetahuan / Knowledge Base (`/api/knowledge-base`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/knowledge-base` | `approvedOnly` | Mengambil artikel basis pengetahuan | Query: `?search=...&tag=...` |
| `GET` | `/api/knowledge-base/:id` | `approvedOnly` | Mengambil detail artikel KB | Path: `id` |
| `POST` | `/api/knowledge-base` | `internalOnly` | Mempublikasikan artikel KB baru | `{ "title": "...", "shortDescription": "...", "content": "...", "tags": ["React", "Express"] }` |
| `PUT` | `/api/knowledge-base/:id` | `internalOnly` | Memperbarui artikel KB | Path: `id` |
| `DELETE` | `/api/knowledge-base/:id` | `internalOnly` | Menghapus artikel KB | Path: `id` |

---

### K. Manajemen Pengguna (`/api/users`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | `adminOnly` | Mengambil daftar seluruh akun pengguna | — |
| `GET` | `/api/users/approved` | `internalOnly` | Mengambil daftar akun pengguna yang aktif/terverifikasi | — |
| `POST` | `/api/users` | `adminOnly` | Membuat akun pengguna manual oleh Admin | `{ "name": "...", "email": "..." }` |
| `PATCH` | `/api/users/:id/approve` | `adminOnly` | Menyetujui (*Approve*) pendaftaran akun | Path: `id` |
| `PATCH` | `/api/users/:id/revoke` | `adminOnly` | Nonaktifkan / menolak akun pengguna | Path: `id` |
| `PATCH` | `/api/users/:id/role` | `adminOnly` | Mengubah role & hak akses aplikasi external | `{ "role": "External", "allowedApplicationIds": ["APPI-..."] }` |
| `PATCH` | `/api/users/me/theme` | `protect` | Mengubah preferensi tema pengguna saat ini | `{ "theme": "dark" }` |
| `GET` | `/api/users/search` | `internalOnly` | Mencari akun pengguna untuk pemilih penugasan | Query: `?q=search_term` |

---

### L. Master Data (`/api/master/*`)

Endpoint pengelola master data sistem. Mengambil daftar (*GET*) dapat diakses pengguna terverifikasi (`approvedOnly`), sedangkan penambahan/perubahan/penghapusan (`POST`, `PUT`, `DELETE`) khusus untuk `adminOnly`.

| Endpoint Path | Deskripsi Entity Master Data |
| :--- | :--- |
| `/api/master/projects` | Master data proyek induk / direktorat |
| `/api/master/categories` | Master kategori platform aplikasi |
| `/api/master/functions` | Master tipe fungsi arsitektur aplikasi |
| `/api/master/roles` | Master peran pengembang teknis |
| `/api/master/statuses` | Master status backlog pekerjaan |
| `/api/master/platforms` | Master platform penyebaran server |
| `/api/master/environments` | Master lingkungan deployment |
| `/api/master/doc-types` | Master tipe dokumen teknis |
| `/api/master/external-system-types` | Master tipe sistem eksternal |
| `/api/master/external-system-products` | Master produk sistem eksternal (Filter: `?typeId=`) |

---

### M. Manajemen Berkas Media / Cloud Storage (`/api/assets`)

| Method | Endpoint | Access Guard | Deskripsi | Request Body / Content-Type |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/assets/upload` | `protect` | Mengunggah berkas media (gambar, video, PDF) ke Google Cloud Storage | `multipart/form-data` (`file`, `module`, `moduleId`) |
| `GET` | `/api/assets` | `protect` | Mengambil daftar berkas terunggah | Query: `?module=...&moduleId=...` |
| `DELETE` | `/api/assets/:id` | `protect` | Menghapus berkas dari Cloud Storage & basis data | Path: `id` |
