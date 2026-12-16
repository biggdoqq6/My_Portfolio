# Heang — Developer Portfolio

I’m Heang, a Computer Software Engineering student at BELTEI University of Phnom Penh. This portfolio brings together my web projects, studies, and experiments with AI and automation.

## Featured projects

| Project | What it does |
| --- | --- |
| [Khmer Code Academy](https://khmer-code-academy-kf62.vercel.app/) | Learn programming in Khmer with courses, quizzes, and an in-browser playground. |
| [HeangStore](https://heang.site/) | Browse digital products, check stock, and manage a shopping cart. |
| [Biggdoqq Topup](https://biggdoqq.com/) | Browse game top-ups, promotions, and order history. |

## Run locally

Use Node.js 24 or newer and npm. The site runs without environment variables.

```sh
git clone https://github.com/biggdoqq6/My_Portfolio.git
cd My_Portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production preview, stop the development server and run `npm run build` followed by `npm start`.

## How it works

The site uses Next.js 16 App Router, React, TypeScript, Tailwind CSS, Motion, and Lucide React. The hero pairs a transparent portrait with a WebGL 2 orbit. The language strip, scroll reveals, and pointer interactions respect reduced-motion preferences.

| Location | Contents |
| --- | --- |
| [src/app](src/app) | Page, layout, metadata, and self-hosted Geist fonts |
| [src/components](src/components) | Navigation, sections, contact form, and WebGL effects |
| [src/data/portfolio.ts](src/data/portfolio.ts) | Profile, skills, projects, education, and contact settings |
| [src/styles](src/styles) | Responsive layout, typography, and visual effects |
| [public](public) | Portrait cutout, language icons, and project screenshots |
| [tests](tests) | Contact unit tests and Playwright browser tests |

### Update content

Edit [portfolio.ts](src/data/portfolio.ts) to change the text and links. Project screenshots live in `public/projects/`. Set each project's `thumbnail.src` to its public path, such as `/projects/heang-store.png`, and provide descriptive alt text. The hero uses `public/images/heang-cutout.png`.

Set `CONTACT_EMAIL` in `.env.local` at the project root and in the Vercel production environment. Rebuild after changing it. The address appears publicly in the Contact section. Leave the variable unset to hide the email link and disable **Prepare email**.

The form validates the input and opens a draft in the visitor’s email app. The visitor sends it there. The site does not store messages.

## Verify changes

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The browser tests use installed Google Chrome and start the production server on port 3000 if no local server is running. They cover navigation, responsive layouts, project links, form behavior, and motion preferences. Screenshots and test reports stay local.

To use Playwright Chromium instead of Chrome in PowerShell, run the following commands after building.

```powershell
npx playwright install chromium
$env:PLAYWRIGHT_CHANNEL = 'chromium'
npm run test:e2e
```

## Asset credits

[Geist fonts](src/app/fonts/OFL.txt) and [Devicon language icons](public/languages/LICENSE.txt) include their respective licenses.
