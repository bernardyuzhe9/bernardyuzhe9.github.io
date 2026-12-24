# Bernard Ong Yuzhe · Portfolio

**Solutions Architect at Huawei, Malaysia.** This is the source of my personal website: my experience, certifications, education and side projects in one place.

### 👉 [bernardyuzhe9.github.io](https://bernardyuzhe9.github.io)

<img src="docs/home.jpg" width="760" alt="Home page: name, role, download resume button, and a career path drawn as a cloud architecture diagram">

## What's on the site

| Section | What you'll find |
|---|---|
| **Career path** | My education and work drawn as a cloud architecture: Region › VPC › private subnets (education, work) › public subnet (Huawei) |
| **Live status** | Days as a Solutions Architect, professional experience, active certifications and the local time in Malaysia, updated live |
| **Resume** | A one-page PDF to download |
| **Certifications** | HCIP and HCIA Cloud Service, AWS Cloud and AI Practitioner, and MATLAB Onramp, in a 3D showcase you can spin, with filters and links to each certificate |
| **Experience** | Huawei, MulahRewards, Texchem and APU, with company logos linking to their websites |
| **Education** | Sunway University and APU |
| **Side projects** | Things I build outside work, starting with [ThereBy](https://bernardyuzhe9.github.io/ThereBy/) |
| **Contact** | A flip name card with a QR code, email, and a contact file to save to your phone |

<img src="docs/certifications.jpg" width="760" alt="Certifications section: five badges orbiting in 3D above filter buttons for Huawei, AWS and MATLAB">

### Little extras

- **Light and dark mode** follow your device; the sun/moon button switches them.
- **Command palette:** press **Ctrl + K** (or **/**) to jump anywhere, download the resume or copy my email.
- **Nimbus**, a small cloud that hops between the boxes as you scroll. Tap it for a reaction; the footer link hides it.
- **[Study notes](https://bernardyuzhe9.github.io/study-notes/)** for each exam, linked from the menu (kept in a [separate repository](https://github.com/bernardyuzhe9/study-notes)).

## Keeping it up to date

Plain HTML, CSS and JavaScript with no build step. Push to `main` and GitHub Pages publishes it within a minute or two.

| To change | Edit |
|---|---|
| Text on the page | `index.html` |
| Add a side project | `projects.js`: copy one block at the top and fill it in. Filter buttons appear once there are four projects |
| A certification | Its card in `index.html`, the badge image in `img/badges/`, the certificate in `certs/`, and its entry in `certs3d.js` |
| Resume | `resume.html`, then rebuild the PDF (below) |
| Colours, light mode | `style.css` |
| Nimbus | `buddy.js` |
| Command palette, live status, light/dark switch | `features.js` |

### Rebuilding the resume PDF

`resume.html` is the source. To make `Bernard-Ong-Yuzhe-Resume.pdf` (one A4 page) and its preview image:

```sh
npm i -D playwright && npx playwright install chromium
node scripts/build-resume.mjs
```

If it spills onto a second page, lower `scale` in `scripts/build-resume.mjs` a little.

### After changing CSS or scripts

Browsers keep old copies for a while. Bump the version number on the file in `index.html` (for example `style.css?v=46` → `?v=47`) so visitors get the new one. When replacing an image, give it a new file name for the same reason.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole page |
| `style.css` | All styles, dark mode first, light mode at the end |
| `features.js` | Light/dark switch, live status panel, command palette, holographic cards |
| `certs3d.js` | The 3D certification showcase (three.js) |
| `projects.js` | Side project list and cards |
| `buddy.js` | Nimbus |
| `resume.html` | Resume source; `Bernard-Ong-Yuzhe-Resume.pdf` is built from it |
| `certs/` | Certificate files linked from "View certificate" |
| `img/` | Photos, logos and badges |
| `scripts/` | `build-resume.mjs` |
| `docs/` | Screenshots for this README |

## Licence

The **code** is MIT licensed, so feel free to reuse it as a template. My **photos, resume, certificates and personal text** are all rights reserved, and the company, university and certification **logos** belong to their owners. Details in [LICENSE](LICENSE).

## Credits

Built with [three.js](https://threejs.org) and Google Fonts (Space Grotesk, Inter, JetBrains Mono). Company, university and certification logos belong to their owners and link to their official sites; certification badges come from Credly and my own certificates.
