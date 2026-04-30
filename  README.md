# 🧪 Northwind E2E Test Suite

## 👩‍💻 Author

Sarra Ben Faiza

## 📌 Project Overview

This project contains an end-to-end (E2E) test suite for an e-commerce web application using Playwright.

The goal is to validate the main user flows and ensure the application behaves correctly from a user perspective.

---

## 🚀 Tech Stack

* Playwright
* TypeScript
* Node.js

---

## ✅ Test Coverage

The test suite covers:

### 🔐 Authentication

* Login with valid/invalid credentials
* Registration flow
* Protected route redirection

### 🛍️ Product Browsing

* Product listing
* Search and filtering
* Product detail page

### 🛒 Cart

* Add/remove products
* Update quantities
* Cart persistence (localStorage)
* Free shipping logic
* Promo codes

### 💳 Checkout

* Form validation
* Order summary
* Complete checkout flow
* Order confirmation

---

## ▶️ How to Run Tests

Install dependencies:

```bash
npm install
```

Run all tests:

```bash
npx playwright test
```

Open HTML report:

```bash
npx playwright show-report
```

Run tests in headed mode:

```bash
npx playwright test --headed
```

---

## 🎥 Demo Video

A demo video showing the test execution and results is included in the submission.

---

## 📈 Result

All tests are passing successfully.

---

## 💡 Notes

* Stable selectors using `data-testid`
* Reusable helper functions
* Focus on reliability and maintainability
