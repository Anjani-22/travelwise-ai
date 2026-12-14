# TravelWise India

Compare whole-rupee quotes on any Indian city pair. The browser keeps entries only in the current page. Changing cities requires rechecking the quotes. The app does not validate geography, retrieve inventory or book tickets.

## Publish from the browser

1. Sign in at https://github.com/new and create a private repository named travelwise-ai. Initialize with a README on main.
2. Select Add file → Upload files. Drag the contents of the travelwise-ai folder into the upload area. Include public as a folder. Replace the generated README with this guide. Commit to main.
3. Verify public/index.html, public/app.mjs, public/planner.mjs, planner.test.mjs, README.md and AGENTS.md. Avoid an extra parent folder.
4. Sign in to Cloudflare on the free plan. Open Workers & Pages → Create application → Pages → Import an existing Git repository. Connect GitHub and grant access only to travelwise-ai. Select the repository and begin setup.
5. Use main, no framework, default root, build command `node --test planner.test.mjs`, output directory `public`. No secrets or dependencies are needed. Save and deploy.
6. Check the deployment log for passing tests. Open the assigned pages.dev address. Anyone with access to this public URL can use the app.

## Acceptance check

Use any two cities, five people, ₹50,000 budget, arrival by 28 January 2027 at 09:00, return 4 February 2027. Keep default work hours. Enter these fictional IST quotes using Add option for each additional row.

| Direction | Mode | Leave | Arrive | Each | Shared |
|---|---|---|---|---:|---:|
| Outbound | Train | Jan 26 22:00 | Jan 28 08:00 | 2000 | 500 |
| Outbound | Flight | Jan 27 09:00 | Jan 27 18:00 | 6000 | 500 |
| Return | Flight | Feb 4 08:00 | Feb 4 14:00 | 6000 | 500 |

Compare journeys. Expect only train plus flight at ₹41,000 and 14 work hours. Increase the budget to ₹70,000 to see both options. Verify one-way mode by removing the return row and clearing the return date.

## Updates

Edit in GitHub on a branch, open a pull request, check the Pages preview and merge to main. Verify production after deployment. Revert a faulty change in GitHub and check the next build.

## Next milestone

Add a city and state resolver, authorized rail and air search through server-side functions, flexible dates, minimum stay and transfer buffers. Show source, timestamp and seat status. Keep manual entry available when coverage is missing.
