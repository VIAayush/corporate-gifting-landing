# Corporate Gifting – Landing Page

Static landing page (HTML + CSS + vanilla JS), no build step. Deployed on Vercel from the `main` branch.

## Files
- `index.html` – page content and SEO meta
- `styles.css` – design tokens (colours, fonts) at the top in `:root`
- `script.js` – nav, scroll reveal animations, counters, form validation
- `vercel.json` – headers and clean URLs

## Before going live
- **Brand:** "Corporate Gifting" is a placeholder name. Search and replace it in `index.html`.
- **Testimonials, client names and stats:** these are samples. Replace them with real ones.
- **Contact email:** replace `hello@example.com` in the footer.
- **Lead form:** right now it validates and shows a thank-you message, but it doesn't send the lead anywhere. To connect it, post the form data to your CRM, a webhook or an email service in `script.js` (look for "Placeholder").

## Photos
Real photos from Unsplash (free licence), loaded from images.unsplash.com.

## Run locally
Open `index.html` in a browser, or run `npx serve .`
