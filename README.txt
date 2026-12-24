FOOTBALL PRO MANAGER 2.0

A) FIREBASE (bilaash) - si ay u shaqeyso gelitaanka iyo Admin-ka
1. Tag console.firebase.google.com > Create project.
2. Build > Authentication > Get started > Email/Password > Enable > Save.
3. Build > Firestore Database > Create database (production mode, "(default)").
4. Firestore > Rules: tirtir wax walba, ku dheji waxa ku jira firestore.rules, Publish.
5. Project settings (gear) > General: nuqul Project ID iyo Web API Key.
6. Ku qor app/src/main/assets/config.js:
   const FIREBASE = { apiKey: 'AIza...', projectId: 'magaca-project' };
   Haddaad ka tagto maran, app-ku wuxuu shaqeynayaa LOGIN LA'AAN.

B) DHIS APK
1. Geli dhammaan faylasha repository PRIVATE ah oo GitHub ah
   (ku jirto .github/workflows/build.yml).
2. Actions > Build APK > Run workflow. Soo deji APK-ga.
3. Kahor rakibidda: nuqul backup-ga app-kii hore haddaad xog ku leedahay,
   kadibna TIRTIR app-kii hore (saxiixa wuu ka duwan yahay).

C) ADMIN
Riix "Is diiwaan geli" adigoo isticmaalaya shacaybcabdi110@gmail.com iyo
password CUSUB. Xaqiiji link-ga Gmail, kadibna gal. Warbixintu waxay ka
muuqataa bogga hore.
