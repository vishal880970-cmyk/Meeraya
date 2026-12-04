# Meeraya — Handcrafted Indian Couture & 3D Atelier

A luxury Indian ethnic & Indo-Western storefront built with React, TypeScript, Tailwind CSS, and Three.js.

## Features

- **8 Interactive Procedural 3D Models**: 16-Kali Anarkali, Rajwada Bridal Lehenga, Banarasi Katan Saree, 3-Piece Kurta Set, Chanderi Short Kurti, Chandbali & Jhumka Bridal Suite, Zardozi Mojari & Potli, and a kinetic Charkha Loom.
- **6-Pedestal 3D Runway Pavilion**: Walk across six sculpted silhouettes inside a carved Rajasthani Haveli colonnade with raycast hover elevation and click-to-focus camera glides.
- **4 Live Couture Themes & 3 Studio Lighting Moods**: Ivory Atelier, Jaipur Terracotta, Jashn Midnight, and Emerald Durbar—plus Daylight, Runway, and Candlelight 3D lighting.
- **Full E-Commerce Flow**: 9 signature products, category counts, price sorting, search, wishlist saving, size guide, and a persistent shopping bag with COD / UPI checkout.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to GitHub & Attach a Custom Domain

### Option A: GitHub Pages (Included Workflow)

1. Push this repository to GitHub on the `main` branch.
2. The included `.github/workflows/deploy.yml` workflow will automatically build `dist/` and push it to the `gh-pages` branch.
3. In your GitHub repository, go to **Settings → Pages**, set **Source** to **Deploy from a branch**, choose **`gh-pages`** and **`/ (root)`**, and click **Save**.
4. To attach your custom domain (e.g., `meeraya.com`):
   - Enter your domain in **Settings → Pages → Custom domain** and save.
   - Add the DNS records at your domain registrar pointing to GitHub Pages (`A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a `CNAME` record for `www` pointing to `<your-username>.github.io`).
   - Enable **Enforce HTTPS** once DNS propagates.

### Option B: Vercel / Cloudflare Pages / Netlify

1. Import the GitHub repository into Vercel, Cloudflare Pages, or Netlify.
2. Set Build Command to `npm run build` and Output Directory to `dist`.
3. Add your custom domain in the project's **Domains** settings.
