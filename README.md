# 👗 Ma garde-robe — pas à pas

Chaque étape se **teste seule** avant de passer à la suivante. Si quelque chose casse, le tableau de dépannage en bas dit quel écran ou quelle brique regarder.

## Étape 1 — Le Google Sheet et l’API
1. Crée un Google Sheet vide (ex. `Garde-robe`).
2. Dans le Sheet : **Extensions > Apps Script** (important : ouvre l’éditeur *depuis le Sheet*, pas depuis script.google.com). Supprime le code, colle tout `apps-script/Code.gs`, enregistre.
3. Dans la liste des fonctions, choisis **`setup`** puis **Exécuter**. Accepte les autorisations (Drive + Sheets).
   → 5 onglets apparaissent : `Items`, `Config` (19 tags + couleurs), `Users`, `Lists`, `Sessions`.
4. **Paramètres du projet (⚙) > Propriétés du script** : change `INVITE` (code d’invitation, `CHANGE-MOI` par défaut). Sans ce code, personne ne peut créer de compte.
5. Choisis **`testBackend`** puis Exécuter : le journal doit afficher les 5 onglets « ok » et « 19 tags ».
6. **Déployer > Nouveau déploiement > Application Web** : Exécuter en tant que **Moi**, Accès **Tout le monde**. Copie l’URL qui finit par `/exec`.
7. Test navigateur : ouvre l’URL → `{"ok":true,"data":"API garde-robe en ligne"}`.

> Après chaque modification du script : **Déployer > Gérer les déploiements > ✏️ > Nouvelle version**.

## Étape 2 — Lancer l’appli
```bash
npm install
cp .env.example .env      # colle ton URL /exec dans VITE_API_URL
npm run dev               # ouvre l’adresse affichée (aussi sur téléphone, même Wi-Fi)
```

## Étape 3 — Tester écran par écran (dans cet ordre)
| # | Écran (URL `#/…`) | Fichier | Ce que tu vérifies |
|---|---|---|---|
| 1 | **Diagnostic** `#/diag` | `screens/Diag.jsx` | `ping` ✅ et les 3 onglets lus. Si ❌, reste ici. |
| 2 | **Connexion** `#/login` | `screens/Login.jsx` | « Créer un profil » (email, mot de passe 8+, code `INVITE`) → ligne dans `Users`, puis déconnexion/reconnexion. |
| 3 | **Armoire** `#/armoire` | `screens/Wardrobe.jsx` | « + Ajouter » crée une ligne dans `Items`. |
| 4 | **Fiche** `#/item/…` | `screens/Detail.jsx` | Changer le statut, la description, la catégorie/taille : le Sheet suit. |
| 5 | **Photos** (fiche > Plus… > Modifier la fiche) | `components/EditModal.jsx` | « Ajouter des photos » : un dossier `garde-robe-photos` apparaît dans Drive, l’ID est dans `image_ids`. |
| 6 | **Tags** (fiche > Modifier les Tags > Tags avancés) | `components/TagsModal.jsx` | Créer un tag, changer sa couleur (valide en quittant le sélecteur), mettre ★. Visible dans `Config`. |
| 7 | **Listes** `#/listes` | `screens/Lists.jsx`, `ListView.jsx` | Créer une liste, y ajouter un vêtement depuis sa fiche. |
| 8 | **Profil** `#/profil` | `screens/Profile.jsx` | Tags favoris (★), déconnexion. |
| 9 | **Accueil** `#/` | `screens/Home.jsx` | Défilement aléatoire, 🔀 remélange, « ★ Mes tags » filtre. |
| 10 | **Mes vêtements** `#/mes-vetements` | `screens/MyItems.jsx` | Les vêtements que tu as ajoutés ou réclamés (fiche > Modifier la fiche > « Ce vêtement est à moi »). |
| 11 | **Mes ventes** `#/ventes` | `screens/Sales.jsx` | Fiche > « Vendu / loué ? » > montant + date : la vente apparaît avec le cumul. |

## Étape 4 — Sur téléphone
- **Web** : `npm run build`, puis dépose `dist/` sur Netlify ou Vercel (l’appli utilise des liens en `#/…`, aucune configuration de routage à prévoir). Ajoute le site à l’écran d’accueil.
- **APK (Capacitor)** :
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init garderobe com.lavalise.garderobe --web-dir=dist
npm run build && npx cap add android && npx cap sync
npx cap open android      # Android Studio : Build > Build APK
```
À chaque changement du code : `npm run build && npx cap sync`.

> Si `setup` affiche « Cannot read properties of null (reading 'getSheetByName') » : le script n'est pas lié au Sheet. Soit tu le recrées depuis **Extensions > Apps Script**, soit tu ajoutes dans Propriétés du script `SHEET_ID` = l'ID du Sheet (dans son URL, entre `/d/` et `/edit`).

## Mise à jour v0.3 (profil, propriétaire, ventes)
1. Remplace le code Apps Script par le nouveau `apps-script/Code.gs`, puis lance **`setup`** : il ajoute à droite de `Items` les colonnes `proprio`, `etat`, `prix`, `date_etat` sans toucher à tes données.
2. **Déployer > Gérer les déploiements > ✏️ > Nouvelle version** (l’URL `/exec` ne change pas).
3. Côté appli : `npm run build`, puis redépose le dossier `dist` sur Netlify.
- Les vêtements existants n’ont pas de propriétaire : réclame-les avec « Ce vêtement est à moi ». Un vêtement n’a qu’un propriétaire à la fois.
- Un vêtement « Vendu » disparaît du fil d’accueil mais reste dans l’armoire avec un badge. « Loué » reste visible.
- Une location = un montant (si tu loues plusieurs fois, additionne ou modifie le montant).

## Comptes, listes, favoris : comment ça marche
- Le **mot de passe n’est jamais stocké** : seulement un hachage salé dans `Users`.
- La connexion donne un jeton valable 30 jours (onglet `Sessions`) ; l’appli le garde sur l’appareil.
- Les **vêtements et les tags sont communs** à tous les comptes ; les **listes et les tags favoris sont personnels**.
- Sécurité : suffisant pour un usage interne entre proches. Ne mets pas de données sensibles dans le Sheet, et garde l’URL `/exec` et le code d’invitation pour toi.
- Les photos sont partagées en « toute personne avec le lien » (nécessaire pour les afficher).

## Dépannage
| Message / symptôme | Cause probable | Où regarder |
|---|---|---|
| `VITE_API_URL manquant` | `.env` absent, ou `npm run dev` pas relancé | Étape 2 |
| `réseau / CORS` ou `réponse illisible` | Déploiement pas en « Tout le monde », URL pas en `/exec`, ou pas de nouvelle version | Étape 1.6 |
| `ping` ✅ mais onglet `MANQUANT` | `setup` pas exécuté | Étape 1.3 |
| `Code d’invitation incorrect` | `INVITE` différent de ce que tu tapes | Propriétés du script |
| `SESSION_INVALIDE` / retour à la connexion | Jeton expiré ou onglet `Sessions` vidé | Reconnecte-toi |
| Photo envoyée mais image grise | Fichier non partagé ou lien invalide | Drive, dossier `garde-robe-photos` |
| Une page affiche « Erreur dans l’écran … » | Bug limité à cet écran (le reste fonctionne) | Fichier indiqué dans le tableau de l’étape 3 |
