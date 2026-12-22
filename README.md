# How Far My Guy

Plain HTML, CSS and JavaScript. No build step, no packages.

| File | What it holds |
| --- | --- |
| `index.html` | All five pages and their text |
| `css/site.css` | Colours, type and motion |
| `js/config.js` | Question form link, application dates, site address |
| `js/logic.js` | The algorithms: day engine, check-in matcher, name guard, applications status |
| `js/site.js` | Page behaviour, check-in wording, support lines, director roles |
| `img/` | Photos and logo |

## Run it on your computer

Double-click `index.html`, or run `npx serve` in this folder.

## Put it on Vercel, with easy updates (recommended)

1. Create a GitHub repository and upload everything inside this folder, so `index.html` sits at the top level.
2. On vercel.com choose Add New, then Project, and import the repository.
3. Framework preset: Other. Leave the build command and output directory empty. Deploy.
4. Every change you push to GitHub now goes live by itself.

## Put it on Vercel once, no GitHub

Open vercel.com/drop, add this folder or the zip, name the project and deploy.
Each new drop makes a new project, so use GitHub if you will keep editing.

## Your own domain

In the project open Settings, then Domains, then Add Existing. Copy the records Vercel shows into
the DNS page of the company that sold you the domain.

## After it is live

- Put the final address in `siteUrl` in `js/config.js`. It is added to the "Send a How far" message.
- Put the Google Form link in `askFormUrl` (turn "collect emails" off in the form).
- When applications reopen, change the three dates and `applyUrl` in `js/config.js`, and the step dates in `js/site.js`.
- Call the support numbers in `index.html` and `js/site.js` now and then to confirm they still work.
