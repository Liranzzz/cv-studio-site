# cv-studio-site

Static marketing site for [CV Studio](https://github.com/Liranzzz/cv-studio). Next.js (`output: "export"`), TypeScript, Tailwind CSS 4.

```bash
npm install
npm run build   # static site in ./out
```

## Environment (optional, build-time)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | POST endpoint for the contact forms. Receives JSON `{ email, message, source }`. Without it, forms open a `mailto:` draft. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Recipient address for the `mailto:` fallback. |
| `NEXT_PUBLIC_COFFEE_URL` | Buy Me a Coffee link. Defaults to `https://buymeacoffee.com/liranzehavi`. |
