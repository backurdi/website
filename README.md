# Create T3 App

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## Application email

The portfolio is also a [React Email](https://react.email) template at `emails/backurdi-site.tsx`. It follows the site: the hero (“Creating value for over 9 years”), about text, CV, projects, skills, and the contact links (GitHub, LinkedIn, bachir.kurdi@gmail.com, [backurdi.com](https://www.backurdi.com), and the CV). Images use absolute `https://www.backurdi.com` URLs. The hobby icons are PNG renditions of the site SVGs so clients that do not show SVG still render them. Satoshi and Cascadia are loaded from the site, with Arial and Courier New as fallbacks.

`npm run build` renders the email before Next.js builds. The HTML is written to `public/email.html` and served at `/email`. The plain-text version is written to `public/email.txt` with React Email `render(..., { plainText: true })`, and the send script attaches that same text.

Preview it with the React Email dev server:

```bash
npm run email:dev
```

Write the HTML and plain text without starting the site:

```bash
npm run email:export
```

### Send

`npm run email:send` runs `scripts/send-email.ts` with the Resend Node SDK. Put these variables in the environment or a gitignored `.env` file. Do not commit them.

- `RESEND_API_KEY` — API key from the Resend dashboard
- `FROM` — a verified sender, for example `Bachir Kurdi <bachir@your-domain.com>`
- `TO` — recipient address. Separate more than one with commas

```bash
RESEND_API_KEY=re_xxxxxxxx FROM="Bachir Kurdi <bachir@your-domain.com>" TO="hiring@resend.com" npm run email:send
```

The subject is `Bachir Kurdi, full-stack developer`. `FROM` must use a domain verified in Resend.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.
