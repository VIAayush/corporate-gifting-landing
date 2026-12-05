# Corporate Gifting — Landing Page

The official landing page for the Corporate Gifting platform: gifting CRM, branded client portals and B2B catalogue website.

It's a static site (HTML, CSS and plain JavaScript) with no build step, deployed on Vercel.

## Files
- `index.html`: page content, SEO meta and the inline SVG icons
- `styles.css`: design tokens (colours, font) at the top in `:root`
- `script.js`: header, mobile menu, scroll fade-ins and demo form validation
- `vercel.json`: security headers and clean URLs
- `404.html`: page shown for unknown links
- `og-image.png`: preview image used when the link is shared

## Before launch
- **Demo form:** it validates the fields and shows a thank-you message, but it doesn't send the details anywhere yet. Connect it to the CRM, an email service or a webhook in `script.js`.
- **Product screens:** the screens on the page use sample data (company names, order numbers and amounts).
- **Contact details:** add your phone, WhatsApp and email to the footer if you want them shown.

## Deploy
1. Push to `main`.
2. Vercel's automatic Git deploys are blocked because the commit author isn't a member of the Vercel team. Create a production deployment of the commit from the Vercel project instead.
