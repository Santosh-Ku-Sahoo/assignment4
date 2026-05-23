# AquaBreeze Laundry - Assignment 4

A responsive single-page website for a fictional laundry and dry cleaning business called **AquaBreeze Laundry**, built using plain HTML, CSS, and JavaScript.

This project was created as part of **Tutedude Full Stack Web Development Assignment 4** by **Santosh Kumar Sahoo**.

---

## Features

- **Responsive Navbar** with a hamburger toggle menu for mobile devices
- **Hero Section** with floating glassmorphism info cards and a call-to-action button
- **Stats Counter** that animates numbers when scrolled into view using IntersectionObserver
- **"Why Choose Us" Cards** highlighting the business's key benefits
- **Service Booking System** with:
  - A dynamic services grid (5 laundry services with prices)
  - Add / Remove / Increment / Decrement buttons for each item
  - Live cart summary showing selected items, quantities, and total cost
- **Contact Form** with client-side validation for:
  - Full name (cannot be empty)
  - Email (standard email pattern check)
  - Phone number (10-digit Indian mobile number format)
- **EmailJS Integration** for sending real booking confirmation emails
- **Simulation Mode** for testing without EmailJS credentials (shows a summary popup)
- **Toast Notifications** for feedback on user actions (added item, validation error, etc.)
- **Settings Modal** for entering/clearing EmailJS API keys (saved in localStorage)

---

## How to Run Locally

1. **Download or clone** this repository to your machine.
2. Open the `assignment4` folder.
3. **Double-click** `index.html` to open it directly in your browser.
   - Alternatively, you can use a simple local server like the VS Code **Live Server** extension for hot reloading.
4. The page should load with full styling and interactivity right away — no build step or npm install needed.

> **Note:** The project uses CDN links for Font Awesome icons, Google Fonts, and the EmailJS SDK, so you need an active internet connection the first time you load the page.

---

## Setting Up EmailJS (Optional)

By default, the app runs in **Simulation Mode** — when you place a booking, it shows a popup with the order details instead of sending an actual email. To enable real email sending:

### Step 1: Create an EmailJS Account
1. Go to [https://www.emailjs.com/](https://www.emailjs.com/) and sign up for a free account.
2. The free tier allows 200 emails per month which is plenty for testing.

### Step 2: Add an Email Service
1. In the EmailJS dashboard, go to **Email Services**.
2. Click **Add New Service** and connect your Gmail (or any email provider).
3. Follow the prompts to authorize EmailJS to send emails through your account.
4. Note down the **Service ID** (looks like `service_xxxxxxx`).

### Step 3: Create an Email Template
1. Go to **Email Templates** in the dashboard.
2. Click **Create New Template**.
3. In the template body, you can use these variables that the app sends:

| Variable           | Description                              |
|--------------------|------------------------------------------|
| `{{to_name}}`      | Customer's full name                     |
| `{{to_email}}`     | Customer's email address                 |
| `{{customer_phone}}`| Customer's phone number                 |
| `{{order_details}}`| List of selected services with quantities|
| `{{total_amount}}` | Total order amount in ₹                  |
| `{{order_date}}`   | Date and time of the booking             |

4. Here is a simple template example:
   ```
   Subject: AquaBreeze Order Confirmation

   Hi {{to_name}},

   Thanks for booking with AquaBreeze Laundry!

   Your order details:
   {{order_details}}

   Total: {{total_amount}}
   Booked on: {{order_date}}

   We'll reach you at {{customer_phone}} for pickup.

   — AquaBreeze Team
   ```
5. Note down the **Template ID** (looks like `template_xxxxxxx`).

### Step 4: Get Your Public Key
1. Go to **Account** > **General** in the EmailJS dashboard.
2. Copy the **Public Key** (also called User ID, looks like `user_xxxxxxx` or a random string).

### Step 5: Enter Credentials in the App
1. Open the AquaBreeze website in your browser.
2. Click the **gear icon** (⚙) in the top-right corner of the navbar.
3. Enter your **Public Key**, **Service ID**, and **Template ID** in the modal.
4. Click **Save Credentials**.
5. The credentials are saved in your browser's localStorage so they persist across page reloads.
6. Now when you place a booking, a real confirmation email will be sent!

---

## How to Debug / Inspect

The JavaScript code includes `console.log()` statements at key points to help you trace the data flow. To view them:

1. Open your browser and press **F12** (or right-click > Inspect) to open Developer Tools.
2. Go to the **Console** tab.
3. You will see logs for:
   - **Page initialization** — confirms the app loaded and whether EmailJS config was found
   - **Cart operations** — logs every add, remove, and quantity change with the current cart state
   - **Form validation** — shows which fields passed or failed validation
   - **Order submission** — prints the full EmailJS template parameters being sent
   - **Simulation mode** — clearly labels when a booking is simulated vs. sent via EmailJS
   - **UI interactions** — modal open/close, nav menu toggle, scroll spy section changes

This makes it easy to follow what the code is doing step by step while testing.

---

## Tech Stack

| Technology     | Purpose                                   |
|----------------|------------------------------------------|
| HTML5          | Page structure and semantic layout        |
| CSS3           | Styling, animations, responsive design    |
| JavaScript     | Cart logic, form validation, DOM updates  |
| Font Awesome 6 | Icons throughout the UI                   |
| Google Fonts   | Outfit (headings) + Plus Jakarta Sans (body) |
| EmailJS SDK    | Sending booking confirmation emails       |

---

## Project Structure

```
assignment4/
├── index.html          # Main HTML page
├── style.css           # All styling and responsive rules
├── app.js              # Application logic (cart, forms, EmailJS)
├── README.md           # This documentation file
└── assets/
    └── laundry_hero.png  # Hero section image
```

---

## Credits

- **Santosh Kumar Sahoo** — Tutedude Assignment 4
- Icons by [Font Awesome](https://fontawesome.com/)
- Fonts by [Google Fonts](https://fonts.google.com/)
- Email API by [EmailJS](https://www.emailjs.com/)
