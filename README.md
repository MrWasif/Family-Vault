# SHIRU — Family Vault & Portal

**SHIRU** is a modern, privacy-first family portal web application built with **React**, **Vite**, and **Supabase**. It combines a sleek, interactive ambient UI with client-side encryption, secure authentication workflows, and complete family member management.

---

## ✨ Key Features

- **Interactive Ambient Lamp Theming**
  - Pull or click the interactive lamp cord to dynamically cycle through ambient hue themes (`SHIRU_HUES`).
  - Automatic persistence of lamp state and theme preferences via `localStorage`.
  - Smooth, responsive high-contrast dark/ambient visual design.

- **Security & Privacy First**
  - **Client-Side Encryption:** Protects sensitive user data using **AES-GCM encryption** and client-side hashing before storing anything in the database.
  - **Multi-Step Authentication:** Complete login, sign-up with **OTP verification**, and password reset flows.
  - **Strict Validation:** Enforced input validation across authentication and registration forms.

- **Family & Member Management**
  - Dedicated family and member registration workflows (`app_users` and `family_members`).
  - Role-based admin approvals for new family members and member removal controls.
  - User profile editing and account management.

- **Modern Responsive Architecture**
  - Built with **React** and **Vite** for fast performance and smooth state transitions.
  - Clean, modular component structure (`AuthScreen`, `LoginPage`, `ThemeContext`).
  - Backed by **Supabase** for reliable database management and seamless deployment.

---

## 🛠️ Tech Stack

- **Frontend:** React, JavaScript (ES6+), HTML5, CSS3
- **Build Tool:** Vite
- **Backend / Database:** Supabase
- **Security:** Web Crypto API (AES-GCM encryption & hashing)
- **State Persistence:** React Context API & `localStorage`

---

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git](https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git)
   cd YOUR_REPO_NAME
