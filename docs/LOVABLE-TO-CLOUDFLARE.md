# Lovable → GitHub → Cloudflare Pages

## Current FORMA deployment

- GitHub repository: https://github.com/Aiyans-design/forma-autopilot
- Cloudflare Pages project: `forma-autopilot`
- Production branch: `main`
- Build command: none (static site)
- Output directory: repository root
- Live site: https://forma-autopilot.pages.dev

This project is already connected to GitHub in Cloudflare Pages. A push to `main` triggers a production deployment automatically.

## New customer website workflow

1. Build and approve the customer website in Lovable.
2. In Lovable, connect/sync the project to a **new, separate GitHub repository**. Keep each customer's source code isolated.
3. Confirm the repository contains the finished website and that the default production branch is `main`.
4. Create a Cloudflare Pages project connected to that GitHub repository:
   - Project name: lowercase letters, numbers and hyphens.
   - Production branch: `main`.
   - Framework preset: None if Lovable exports a static site, otherwise select the detected framework.
   - Build command and output directory must match the repository. Common Vite setup: `npm run build` and `dist`. Static HTML at the repository root: no build command and `/`.
5. Wait for the first production deployment. Check the deployment status and open the `*.pages.dev` URL.
6. Verify desktop and mobile layouts, navigation, images, forms, and any backend integrations. Lovable projects that use Supabase, edge functions, environment variables, storage, or other hosted services need those dependencies migrated/configured separately. GitHub sync alone does not move secrets or backend data.
7. Only after the site passes verification, connect the customer's custom domain in Cloudflare Pages and complete the required DNS steps with the domain owner.
8. Verify HTTPS and the custom domain. Do not cancel Lovable until the deployed site and all required services work independently.

## Automation boundary

Cloudflare Pages Git integration performs deployments automatically after the initial project-to-repository connection. The repeatable automation is therefore: sync Lovable to GitHub once, connect that repository to Pages once, then every later GitHub sync/push triggers a deployment.

A deployment assistant can create/check the Pages project and verify deployment status using authorized GitHub and Cloudflare connections. It must not invent repository names, change customer DNS, or disconnect paid services without explicit approval.

## Security

- Never commit API tokens, passwords, OAuth secrets, or customer credentials.
- Keep customer repositories private unless the customer explicitly chooses otherwise.
- Use least-privilege access and separate projects per customer.
- Do not put customer secrets in frontend code.
