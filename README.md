# Café Semilla de Amor ☕

Website for **Café Semilla de Amor**, a specialty coffee shop in Popayán, Colombia.
Customers can browse the menu, build an order in a cart, and send it straight to the shop via WhatsApp.

🔗 **Live site:** https://cafe-semilla-de-amor.vercel.app

---

## Why this project

The shop sold only through Instagram and WhatsApp, so customers had no easy way to see the full menu or place an order.
This site gives them a clear menu and a one-tap ordering flow, without forcing the shop to adopt a payment platform.

It is a real client project: I gather requirements with the owner and ship her requested changes iteratively.

## Features

- **Menu and product catalog** loaded from JSON files, so content changes don't require touching components.
- **Shopping cart → WhatsApp:** customers pick products and quantities; the site opens WhatsApp with the full order and the total already written.
- **Responsive design** with an animated hamburger menu on mobile.
- **Image optimization:** the hero image is served as WebP in three versions depending on screen size (`<picture>`).
- **Automatic deploys:** every push to `main` is deployed to Vercel.

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 5 |
| Styling | CSS (global styles, animations) |
| Icons | react-icons |
| Deployment | Vercel (auto-deploy from GitHub) |

## Project structure

```
src/
├── secciones/   # One folder per page section (header, hero, menu, gallery, footer…)
├── datos/       # JSON data: menu, coffees, business info
└── estilos/     # Global styles: base.css (buttons), vida.css, animaciones.css
public/
└── images/      # Optimized images (WebP)
```

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check (tsc) + production build
```

## Roadmap

- [ ] **Backend with Django + PostgreSQL:** a database and Django admin panel so the owner can create, edit and delete products and upload photos herself.
- [ ] Coffee subscription section with a WhatsApp button.
- [ ] Show the shop's Instagram promotions on the website (later, automated with n8n).

## How it was built

I built this project with the help of AI coding tools (Claude Code). I directed the work, made the technical decisions with the client, and can explain every part of the code.

## Author

**John Monsalve** — Electronic Engineer and backend developer (Python, PostgreSQL, Django)
[GitHub](https://github.com/john-monsalve94) · [LinkedIn](https://www.linkedin.com/in/john-monsalve94)
