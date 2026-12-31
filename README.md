# Zara website

Static site. No build step, server or secrets.

## Publish the website
1. On GitHub, create a public repository such as `zara-website`.
2. Upload everything here except `android-repo/`, keeping the folders (including hidden `.github`).
3. Settings > Pages > Source: **GitHub Actions**.
4. Actions > Deploy website > Run workflow. The page address appears in the run.

## Connect the Android repository
Your `build.yml` already publishes a Release for each successful build, so downloads update automatically.
To also show minimum/target Android, CPU types and a permission list checked against the APK,
replace `.github/workflows/build.yml` in the Zara repo with `android-repo/.github/workflows/build.yml`.
The only change is in the publish step. Committing it to `main` starts a build.
The Zara repo must stay public. If it moves, edit `REPO` in `app.js`.

## Check it works
- [ ] A build finishes and a new Release has `zara-release.apk`.
- [ ] The site shows the same version, size and date after reload.
- [ ] Download APK installs on a phone, over the previous version.
- [ ] Permission note says it was checked against the APK. Review any "needs verification" rows.
- [ ] With the network blocked for api.github.com, the button stays disabled and an error shows.

## Owner review
- Publish a privacy policy and link it in the Privacy section.
- Support links to the repo's GitHub Issues; make sure Issues is enabled.
- The application ID `com.example.my_agent` is a template ID. Changing it would break updates for current users.
- Keep the `ZARA_KEYSTORE_B64`, `ZARA_STORE_PASS` and `ZARA_KEY_ALIAS` secrets set, or updates will not install over old versions.
- Try each guide step on a phone; the guide was written from source code, not from running the app.
