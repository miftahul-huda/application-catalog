# Entity Relationship Diagram (ERD) & Skema Tabel — Application Catalog System

Dokumen ini berisi gambaran umum relasi antar tabel (Global ERD), konvensi penamaan Primary Key, serta **diagram dan penjelasan skema rinci untuk setiap tabel** dalam basis data **Application Catalog System**.

---

## 1. Global Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    %% ENTITAS & ATRIBUT UTAMA
    
    User {
        uuid id PK
        string email
        string name
        string role
        boolean isApproved
        string theme
    }

    ApplicationProject {
        int id PK
        string name
    }

    ApplicationGroup {
        string id PK "e.g. APPG-0001"
        int projectId FK
        string name
        string ownerName
        string ownerEmail
        text description
        uuid createdBy FK
    }

    ApplicationCategory {
        int id PK
        string name
    }

    ApplicationFunction {
        int id PK
        string name
    }

    Application {
        string id PK "e.g. APPI-APPG0001-001"
        string groupId FK
        int categoryId FK
        int functionId FK
        string name
        text description
        string githubLink
        enum status "Active / Inactive"
        jsonb techStack
        uuid createdBy FK
    }

    DeveloperRole {
        int id PK
        string name
    }

    ApplicationDeveloper {
        int id PK
        string applicationId FK
        uuid userId FK
        int roleId FK
    }

    DeploymentPlatform {
        int id PK
        string name
    }

    DeploymentEnvironment {
        int id PK
        string name
    }

    Deployment {
        string id PK "e.g. DEPL-APPI...-YYYYMMDD-001"
        string applicationId FK
        int platformId FK
        int environmentId FK
        string title
        string url
        text instructions
        jsonb envVars
    }

    SourceCode {
        int id PK
        string applicationId FK
        string url
        text description
    }

    BugHistory {
        string id PK "e.g. BUG-APPI...-YYYYMMDD-001"
        string applicationId FK
        string title
        text description
        jsonb screenshots
        string reportedBy
        text causesAndTroubleshoot
        enum status "Open/Investigating/Resolved/Closed"
        uuid createdBy FK
    }

    Documentation {
        string id PK "e.g. DOC-APPI...-YYYYMMDD-001"
        string applicationId FK
        string title
        text content
        uuid createdBy FK
    }

    GroupDocumentation {
        string id PK "e.g. GDOC-APPG...-YYYYMMDD-001"
        string groupId FK
        string type
        string title
        string shortDescription
        text content
        uuid createdBy FK
    }

    BacklogStatus {
        int id PK
        string name
    }

    Backlog {
        string id PK "e.g. BKLG-APPI...-YYYYMMDD-001"
        string applicationId FK
        int statusId FK
        text content
        float hoursSpent
        uuid createdBy FK
    }

    BacklogAssignee {
        int id PK
        string backlogId FK
        uuid userId FK
    }

    BacklogStatusHistory {
        int id PK
        string backlogId FK
        int fromStatusId FK
        int toStatusId FK
        uuid changedBy FK
    }

    ApplicationRelationship {
        string id PK "e.g. REL-APPI...-YYYYMMDD-001"
        string applicationId FK
        string deploymentId FK
        string externalSystemType
        string externalSystemProduct
        string relatedApplicationId FK
        string relatedDeploymentId FK
        string communicationProtocol
        uuid createdBy FK
    }

    ExternalUserApplication {
        int id PK
        uuid userId FK
        string applicationId FK
    }

    KnowledgeBase {
        uuid id PK
        string title
        string shortDescription
        text content
        array tags
        uuid createdBy FK
    }

    Asset {
        uuid id PK
        string module
        string moduleId
        string type
        string url
        string fileName
        uuid uploadedBy FK
    }

    ExternalSystemType {
        int id PK
        string name
    }

    ExternalSystemProduct {
        int id PK
        int typeId FK
        string name
    }

    %% RELASI ANTAR ENTITAS

    ApplicationProject ||--o{ ApplicationGroup : "memiliki"
    User ||--o{ ApplicationGroup : "membuat"
    ApplicationGroup ||--o{ Application : "berisi"
    ApplicationGroup ||--o{ GroupDocumentation : "memiliki"

    ApplicationCategory ||--o{ Application : "mengategorikan"
    ApplicationFunction ||--o{ Application : "menentukan fungsi"
    User ||--o{ Application : "membuat"

    Application ||--o{ ApplicationDeveloper : "ditangani oleh"
    User ||--o{ ApplicationDeveloper : "ditugaskan di"
    DeveloperRole ||--o{ ApplicationDeveloper : "peran"

    Application ||--o{ Deployment : "dideploy di"
    DeploymentPlatform ||--o{ Deployment : "dijalankan di"
    DeploymentEnvironment ||--o{ Deployment : "lingkungan"

    Application ||--o{ SourceCode : "memiliki repository"
    Application ||--o{ BugHistory : "mencatat bug"
    User ||--o{ BugHistory : "pelapor bug"
    Application ||--o{ Documentation : "memiliki dokumen"
    User ||--o{ Documentation : "penulis dokumen"
    User ||--o{ GroupDocumentation : "penulis dokumen grup"

    Application ||--o{ Backlog : "memiliki daftar kerja"
    BacklogStatus ||--o{ Backlog : "status backlog"
    User ||--o{ Backlog : "pembuat"
    Backlog ||--o{ BacklogAssignee : "ditugaskan ke"
    User ||--o{ BacklogAssignee : "assignee"
    Backlog ||--o{ BacklogStatusHistory : "riwayat status"
    BacklogStatus ||--o{ BacklogStatusHistory : "status asal"
    BacklogStatus ||--o{ BacklogStatusHistory : "status tujuan"
    User ||--o{ BacklogStatusHistory : "diubah oleh"

    Application ||--o{ ApplicationRelationship : "asal hubungan"
    Deployment ||--o{ ApplicationRelationship : "asal deployment"
    Application ||--o{ ApplicationRelationship : "tujuan aplikasi"
    Deployment ||--o{ ApplicationRelationship : "tujuan deployment"
    User ||--o{ ApplicationRelationship : "pencatat"

    User ||--o{ ExternalUserApplication : "akses khusus"
    Application ||--o{ ExternalUserApplication : "diakses oleh"

    User ||--o{ KnowledgeBase : "penulis"
    User ||--o{ Asset : "pengunggah"
    ExternalSystemType ||--o{ ExternalSystemProduct : "kategori produk"
```

---

## 2. Konvensi Penamaan Primary Key (Human-Readable IDs)

Aplikasi ini menggunakan perpaduan **UUIDv4** dan **String Prefix Generator** untuk mempermudah identifikasi entitas di antarmuka pengguna:

| Entitas | Format Primary Key (ID) | Contoh |
| :--- | :--- | :--- |
| **User**, **KnowledgeBase**, **Asset** | `UUIDv4` | `c56a4180-65aa-42ec-a945-5fd21dec0538` |
| **ApplicationGroup** | `APPG-XXXX` | `APPG-0001` |
| **Application** | `APPI-{groupId}-XXX` | `APPI-APPG0001-001` |
| **Deployment** | `DEPL-{appId}-{YYYYMMDD}-XXX` | `DEPL-APPI-APPG0001-001-20260922-001` |
| **Backlog** | `BKLG-{appId}-{YYYYMMDD}-XXX` | `BKLG-APPI-APPG0001-001-20260922-001` |
| **BugHistory** | `BUG-{appId}-{YYYYMMDD}-XXX` | `BUG-APPI-APPG0001-001-20260922-001` |
| **Documentation** | `DOC-{appId}-{YYYYMMDD}-XXX` | `DOC-APPI-APPG0001-001-20260922-001` |
| **GroupDocumentation** | `GDOC-{groupId}-{YYYYMMDD}-XXX` | `GDOC-APPG0001-20260922-001` |
| **SourceCode** | `SRC-{appId}-{YYYYMMDD}-XXX` | `SRC-APPI-APPG0001-001-20260922-001` |
| **ApplicationRelationship** | `REL-{appId}-{YYYYMMDD}-XXX` | `REL-APPI-APPG0001-001-20260922-001` |
| **Master Tables** | `INTEGER` (Auto Increment) | `1`, `2`, `3` |

---

## 3. Detail Diagram & Skema Spesifik Setiap Tabel

---

### Modul A: User Management & Access Control

#### A.1 Tabel `User`
Tabel utama pengelola informasi akun pengguna dan persetujuan hak akses (*approval*).

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string name
        string picture
        string role
        boolean isApproved
        string theme
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default: `UUIDV4` | Identifier unik pengguna |
| `email` | `VARCHAR` | **UNIQUE**, Not Null | Alamat email SSO/Google pengguna |
| `name` | `VARCHAR` | Nullable | Nama lengkap pengguna |
| `picture` | `VARCHAR` | Nullable | URL foto profil pengguna |
| `role` | `VARCHAR` | Default: `'User'` | Peran pengguna (`Admin`, `User`, `External`) |
| `isApproved` | `BOOLEAN` | Default: `false` | Status persetujuan akun dari Admin |
| `theme` | `VARCHAR` | Default: `'dark'` | Mode tema antarmuka pengguna |
| `createdAt` / `updatedAt` | `DATETIME` | Automatic | Waktu pembuatan & pembaruan akun |

---

#### A.2 Tabel `ExternalUserApplication`
Tabel penghubung untuk memberikan hak akses spesifik ke aplikasi tertentu bagi akun dengan peranan `External`.

```mermaid
erDiagram
    User ||--o{ ExternalUserApplication : "granted access"
    Application ||--o{ ExternalUserApplication : "accessible to"
    ExternalUserApplication {
        int id PK
        uuid userId FK
        string applicationId FK
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik relasi akses |
| `userId` | `UUID` | **FK** -> `User.id` | Pengguna ber-role External |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi yang diizinkan untuk diakses |
| `createdAt` / `updatedAt` | `DATETIME` | Automatic | Waktu pencatatan hak akses |

---

### Modul B: Master Data Katalog

#### B.1 Tabel `ApplicationProject`
Tabel master proyek besar atau divisi pemilik sistem.

```mermaid
erDiagram
    ApplicationProject {
        int id PK
        string name UK
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik proyek |
| `name` | `VARCHAR` | **UNIQUE**, Not Null | Nama proyek/divisi utama |

---

#### B.2 Tabel `ApplicationCategory`
Master data untuk mengelompokkan kategori platform aplikasi (*Web*, *Mobile*, *PWA*, *Desktop*).

```mermaid
erDiagram
    ApplicationCategory {
        int id PK
        string name UK
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik kategori |
| `name` | `VARCHAR` | **UNIQUE**, Not Null | Nama kategori aplikasi |

---

#### B.3 Tabel `ApplicationFunction`
Master data untuk tipe fungsi arsitektur aplikasi (*Frontend*, *Backend*, *Jobs*, *Shell Script*).

```mermaid
erDiagram
    ApplicationFunction {
        int id PK
        string name UK
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik fungsi |
| `name` | `VARCHAR` | **UNIQUE**, Not Null | Nama fungsi aplikasi |

---

#### B.4 Tabel `DeveloperRole`
Master data peran pengembang teknis (*Tech Lead*, *Frontend Developer*, *Backend Engineer*, *QA*).

```mermaid
erDiagram
    DeveloperRole {
        int id PK
        string name UK
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik peran pengembang |
| `name` | `VARCHAR` | **UNIQUE**, Not Null | Nama peran pengembang |

---

#### B.5 Tabel `DeploymentPlatform` & `DeploymentEnvironment`
Master lokasi hosting/platform (*Cloud Run*, *Kubernetes*, *VM*) dan lingkungan (*Production*, *Staging*, *Dev*).

```mermaid
erDiagram
    DeploymentPlatform {
        int id PK
        string name UK
    }
    DeploymentEnvironment {
        int id PK
        string name UK
    }
```

| Tabel | Nama Kolom | Tipe Data | Constraint | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **DeploymentPlatform** | `id`, `name` | `INT`, `VARCHAR` | **PK**, **UNIQUE** | Nama platform penyebaran |
| **DeploymentEnvironment** | `id`, `name` | `INT`, `VARCHAR` | **PK**, **UNIQUE** | Nama lingkungan penyebaran |

---

#### B.6 Tabel `ExternalSystemType` & `ExternalSystemProduct`
Master tipe dan produk sistem eksternal pendukung integrasi antar aplikasi.

```mermaid
erDiagram
    ExternalSystemType ||--o{ ExternalSystemProduct : "contains"
    ExternalSystemType {
        int id PK
        string name UK
    }
    ExternalSystemProduct {
        int id PK
        int typeId FK
        string name
    }
```

| Tabel | Nama Kolom | Tipe Data | Constraint | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **ExternalSystemType** | `id`, `name` | `INT`, `VARCHAR` | **PK**, **UNIQUE** | Tipe sistem eksternal (misal: *Payment Gateway*, *Core Banking*) |
| **ExternalSystemProduct** | `id`, `typeId`, `name` | `INT`, `INT`, `VARCHAR` | **PK**, **FK** -> `ExternalSystemType.id` | Nama produk sistem eksternal spesifik |

---

### Modul C: Katalog Utama Applications & Groups

#### C.1 Tabel `ApplicationGroup`
Tabel pengelompokan sistem/solusi bisnis utama yang menaungi beberapa modul aplikasi.

```mermaid
erDiagram
    ApplicationProject ||--o{ ApplicationGroup : "belongs to"
    User ||--o{ ApplicationGroup : "created by"
    ApplicationGroup {
        string id PK "APPG-XXXX"
        int projectId FK
        string name
        string ownerName
        string ownerEmail
        text description
        jsonb documents
        uuid createdBy FK
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `APPG-XXXX` | Identifier unik grup aplikasi |
| `projectId` | `INTEGER` | **FK** -> `ApplicationProject.id` | Referensi ke proyek/divisi induk |
| `name` | `VARCHAR` | Not Null | Nama kelompok aplikasi |
| `ownerName` | `VARCHAR` | Nullable | Nama Product Owner / Penanggung jawab bisnis |
| `ownerEmail` | `VARCHAR` | Nullable | Email Product Owner |
| `description` | `TEXT` | Nullable | Penjelasan gambaran umum grup aplikasi |
| `documents` | `JSONB` | Default: `[]` | Lampiran daftar tautan/dokumen grup |
| `createdBy` | `UUID` | **FK** -> `User.id` | User pembuat grup |
| `createdAt` / `updatedAt` | `DATETIME` | Automatic | Waktu pembuatan & update |

---

#### C.2 Tabel `Application`
Tabel utama penyimpan metadata setiap unit aplikasi individual.

```mermaid
erDiagram
    ApplicationGroup ||--o{ Application : "contains"
    ApplicationCategory ||--o{ Application : "categorized by"
    ApplicationFunction ||--o{ Application : "function"
    User ||--o{ Application : "created by"
    Application {
        string id PK "APPI-{groupId}-XXX"
        string groupId FK
        int categoryId FK
        int functionId FK
        string name
        text description
        string githubLink
        date startDate
        date endDate
        enum status "Active / Inactive"
        jsonb techStack
        text documentation
        string icon
        uuid createdBy FK
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `APPI-{groupId}-XXX` | Identifier unik aplikasi |
| `groupId` | `VARCHAR` | **FK** -> `ApplicationGroup.id` | Grup induk pemilik aplikasi |
| `categoryId` | `INTEGER` | **FK** -> `ApplicationCategory.id` | Kategori platform aplikasi |
| `functionId` | `INTEGER` | **FK** -> `ApplicationFunction.id` | Fungsi arsitektur aplikasi |
| `name` | `VARCHAR` | Not Null | Nama aplikasi |
| `description` | `TEXT` | Nullable | Deskripsi detail aplikasi |
| `githubLink` | `VARCHAR` | Nullable | Tautan utama repositori GitHub/Git |
| `startDate` / `endDate` | `DATE` | Nullable | Tanggal mulai dan selesai pengembangan |
| `status` | `ENUM` | Default: `'Active'` | Status keaktifan aplikasi (`Active`, `Inactive`) |
| `techStack` | `JSONB` | Default: `{languages:[],...}` | Daftar bahasa, framework, library, dan tools |
| `documentation` | `TEXT` | Nullable | Catatan/panduan teknis ringkas |
| `icon` | `VARCHAR` | Nullable | URL atau ikon aplikasi |
| `createdBy` | `UUID` | **FK** -> `User.id` | User pembuat entitas aplikasi |

---

#### C.3 Tabel `ApplicationDeveloper`
Tabel penugasan tim pengembang ke aplikasi tertentu.

```mermaid
erDiagram
    Application ||--o{ ApplicationDeveloper : "has"
    User ||--o{ ApplicationDeveloper : "assigned user"
    DeveloperRole ||--o{ ApplicationDeveloper : "assigned role"
    ApplicationDeveloper {
        int id PK
        string applicationId FK
        uuid userId FK
        int roleId FK
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | **PK**, Auto Increment | Identifier unik penugasan |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi sasaran |
| `userId` | `UUID` | **FK** -> `User.id` | Pengembang yang ditugaskan |
| `roleId` | `INTEGER` | **FK** -> `DeveloperRole.id` | Peran pengembang dalam aplikasi |

---

### Modul D: Operations, Deployments & Source Code

#### D.1 Tabel `Deployment`
Tabel pencatat rincian server deployment, URL environment, dan variabel lingkungan (*env vars*).

```mermaid
erDiagram
    Application ||--o{ Deployment : "deploys"
    DeploymentPlatform ||--o{ Deployment : "platform"
    DeploymentEnvironment ||--o{ Deployment : "environment"
    Deployment {
        string id PK "DEPL-{appId}-{YYYYMMDD}-XXX"
        string applicationId FK
        int platformId FK
        int environmentId FK
        string title
        string url
        text instructions
        text testingInstructions
        jsonb envVars
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `DEPL...` | Identifier unik deployment |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi yang dideploy |
| `platformId` | `INTEGER` | **FK** -> `DeploymentPlatform.id` | Platform hosting/server |
| `environmentId` | `INTEGER` | **FK** -> `DeploymentEnvironment.id` | Lingkungan deployment (*Prod/Staging*) |
| `title` | `VARCHAR` | Nullable | Judul/nama rilis deployment |
| `url` | `VARCHAR` | Nullable | URL akses aplikasi di environment terkait |
| `instructions` | `TEXT` | Nullable | Instruksi cara penyiapan server / deployment |
| `testingInstructions` | `TEXT` | Nullable | Panduan pengujian fitur pasca-deployment |
| `envVars` | `JSONB` | Default: `[]` | Daftar kunci dan nilai *environment variables* |

---

#### D.2 Tabel `SourceCode`
Tabel pencatat referensi repositori kode sumber pendukung aplikasi.

```mermaid
erDiagram
    Application ||--o{ SourceCode : "source repositories"
    SourceCode {
        string id PK "SRC-{appId}-{YYYYMMDD}-XXX"
        string applicationId FK
        string url
        text description
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `SRC...` | Identifier unik repositori kode |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi terkait |
| `url` | `VARCHAR` | Not Null | Tautan repositori Git / VCS |
| `description` | `TEXT` | Nullable | Keterangan fungsi repositori kode |

---

#### D.3 Tabel `BugHistory`
Tabel pencatat riwayat laporan masalah/bug teknis pada aplikasi.

```mermaid
erDiagram
    Application ||--o{ BugHistory : "tracked bugs"
    User ||--o{ BugHistory : "reported by user"
    BugHistory {
        string id PK "BUG-{appId}-{YYYYMMDD}-XXX"
        string applicationId FK
        string title
        text description
        jsonb screenshots
        string reportedBy
        text causesAndTroubleshoot
        enum status "Open/Investigating/Resolved/Closed"
        uuid createdBy FK
        datetime createdAt
        datetime updatedAt
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `BUG...` | Identifier unik laporan bug |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi yang mengalami bug |
| `title` | `VARCHAR` | Nullable | Judul ringkas laporan bug |
| `description` | `TEXT` | Not Null | Penjelasan kronologi dan detail bug |
| `screenshots` | `JSONB` | Default: `[]` | Lampiran tangkapan layar bug |
| `reportedBy` | `VARCHAR` | Nullable | Nama pelapor bug |
| `causesAndTroubleshoot` | `TEXT` | Nullable | Penjelasan akar masalah & langkah perbaikan |
| `status` | `ENUM` | Default: `'Open'` | Status bug (`Open`, `Investigating`, `Resolved`, `Closed`) |
| `createdBy` | `UUID` | **FK** -> `User.id` | User yang memasukkan data bug |

---

### Modul E: Backlog & Tracking Pekerjaan

#### E.1 Tabel `BacklogStatus`, `Backlog`, `BacklogAssignee`, & `BacklogStatusHistory`

```mermaid
erDiagram
    Application ||--o{ Backlog : "has items"
    BacklogStatus ||--o{ Backlog : "status"
    User ||--o{ Backlog : "creator"
    Backlog ||--o{ BacklogAssignee : "assignees"
    User ||--o{ BacklogAssignee : "assigned user"
    Backlog ||--o{ BacklogStatusHistory : "audit logs"
    
    Backlog {
        string id PK "BKLG-{appId}-{YYYYMMDD}-XXX"
        string applicationId FK
        int statusId FK
        text content
        float hoursSpent
        uuid createdBy FK
    }
    BacklogStatus {
        int id PK
        string name UK
    }
    BacklogAssignee {
        int id PK
        string backlogId FK
        uuid userId FK
    }
    BacklogStatusHistory {
        int id PK
        string backlogId FK
        int fromStatusId FK
        int toStatusId FK
        uuid changedBy FK
    }
```

| Tabel | Kolom | Tipe Data | Constraint | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **BacklogStatus** | `id`, `name` | `INT`, `VARCHAR` | **PK**, **UNIQUE** | Status pekerjaan (e.g. *To Do*, *In Progress*, *Done*) |
| **Backlog** | `id` | `VARCHAR` | **PK**, Format: `BKLG...` | Identifier unik backlog |
| | `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi sasaran backlog |
| | `statusId` | `INTEGER` | **FK** -> `BacklogStatus.id` | Status pengerjaan backlog |
| | `content` | `TEXT` | Not Null | Detail isi pekerjaan backlog |
| | `hoursSpent` | `FLOAT` | Default: `0` | Jumlah jam pengerjaan yang sudah dihabiskan |
| | `createdBy` | `UUID` | **FK** -> `User.id` | Pembuat backlog |
| **BacklogAssignee** | `id`, `backlogId`, `userId` | `INT`, `VARCHAR`, `UUID` | **PK**, **FK**, **FK** | Penugasan pengguna ke backlog (*Many-to-Many*) |
| **BacklogStatusHistory** | `id`, `backlogId`, `fromStatusId`, `toStatusId`, `changedBy` | `INT`, `VARCHAR`, `INT`, `INT`, `UUID` | **PK**, **FK** | Log audit riwayat perubahan status pengerjaan |

---

### Modul F: Dokumentasi, Relasi Integrasi & Knowledge Base

#### F.1 Tabel `Documentation` & `GroupDocumentation`
Tabel penyimpanan artikel/dokumen arsitektur teknis (*SRS*, *Architecture*, *ERD*, *Runbook*) di tingkat Aplikasi maupun Grup Aplikasi.

```mermaid
erDiagram
    Application ||--o{ Documentation : "app docs"
    ApplicationGroup ||--o{ GroupDocumentation : "group docs"
    User ||--o{ Documentation : "creator"
    User ||--o{ GroupDocumentation : "creator"
    
    Documentation {
        string id PK "DOC..."
        string applicationId FK
        string title
        text content
        uuid createdBy FK
    }
    GroupDocumentation {
        string id PK "GDOC..."
        string groupId FK
        string type
        string title
        string shortDescription
        text content
        uuid createdBy FK
    }
```

| Tabel | Kolom | Tipe Data | Constraint | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **Documentation** | `id`, `applicationId`, `title`, `content`, `createdBy` | `VARCHAR`, `VARCHAR`, `VARCHAR`, `TEXT`, `UUID` | **PK**, **FK** -> `Application.id`, **FK** -> `User.id` | Dokumen spesifik aplikasi individual |
| **GroupDocumentation** | `id`, `groupId`, `type`, `title`, `shortDescription`, `content`, `createdBy` | `VARCHAR`, `VARCHAR`, `VARCHAR`, `VARCHAR`, `VARCHAR`, `TEXT`, `UUID` | **PK**, **FK** -> `ApplicationGroup.id`, **FK** -> `User.id` | Dokumen arsitektur/teknis tingkat grup aplikasi |

---

#### F.2 Tabel `ApplicationRelationship`
Tabel pemetaan integrasi dan komunikasi data antar aplikasi/deployment (baik sistem internal maupun eksternal).

```mermaid
erDiagram
    Application ||--o{ ApplicationRelationship : "source app"
    Deployment ||--o{ ApplicationRelationship : "source deployment"
    Application ||--o{ ApplicationRelationship : "target app"
    Deployment ||--o{ ApplicationRelationship : "target deployment"
    
    ApplicationRelationship {
        string id PK "REL..."
        string applicationId FK
        string deploymentId FK
        string externalSystemType
        string externalSystemProduct
        string relatedApplicationId FK
        string relatedDeploymentId FK
        string manualSystemName
        string url
        string communicationProtocol
        text dataDescription
        uuid createdBy FK
    }
```

| Nama Kolom | Tipe Data | Keterangan / Constraint | Deskripsi |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR` | **PK**, Format: `REL...` | Identifier unik relasi integrasi |
| `applicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi sumber integrasi |
| `deploymentId` | `VARCHAR` | **FK** -> `Deployment.id` | Deployment sumber integrasi (Nullable) |
| `externalSystemType` | `VARCHAR` | Not Null | Tipe sistem yang dihubungkan |
| `externalSystemProduct` | `VARCHAR` | Not Null | Produk sistem eksternal yang dihubungkan |
| `relatedApplicationId` | `VARCHAR` | **FK** -> `Application.id` | Aplikasi tujuan internal (Nullable) |
| `relatedDeploymentId` | `VARCHAR` | **FK** -> `Deployment.id` | Deployment tujuan internal (Nullable) |
| `manualSystemName` | `VARCHAR` | Nullable | Nama sistem jika berupa sistem kustom/manual |
| `url` | `VARCHAR` | Nullable | URL Endpoint API / Webhook integrasi |
| `communicationProtocol` | `VARCHAR` | Nullable | Protokol komunikasi (misal: *REST API*, *gRPC*, *Kafka*, *RabbitMQ*) |
| `dataDescription` | `TEXT` | Nullable | Penjelasan payload/data yang dipertukarkan |
| `createdBy` | `UUID` | **FK** -> `User.id` | User yang membuat catatan relasi |

---

#### F.3 Tabel `KnowledgeBase` & `Asset`
Tabel penyimpanan basis pengetahuan/artikel internal dan repositori berkas lampiran pendukung.

```mermaid
erDiagram
    User ||--o{ KnowledgeBase : "writes"
    User ||--o{ Asset : "uploads"
    KnowledgeBase {
        uuid id PK
        string title
        string shortDescription
        text content
        array tags
        uuid createdBy FK
    }
    Asset {
        uuid id PK
        string module
        string moduleId
        string type
        string url
        string fileName
        uuid uploadedBy FK
    }
```

| Tabel | Kolom | Tipe Data | Constraint | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **KnowledgeBase** | `id`, `title`, `shortDescription`, `content`, `tags`, `createdBy` | `UUID`, `VARCHAR`, `VARCHAR`, `TEXT`, `ARRAY`, `UUID` | **PK**, **FK** -> `User.id` | Artikel panduan dan *knowledge sharing* internal |
| **Asset** | `id`, `module`, `moduleId`, `type`, `url`, `fileName`, `uploadedBy` | `UUID`, `VARCHAR`, `VARCHAR`, `VARCHAR`, `VARCHAR`, `VARCHAR`, `UUID` | **PK**, **FK** -> `User.id` | File media (gambar, video, PDF) yang diunggah ke Google Cloud Storage |
