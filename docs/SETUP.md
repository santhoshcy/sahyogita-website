# First-time Setup

Everything here is done in a web browser on free plans. No software installation is needed.
Allow about 45 minutes. Do the steps in order.

| Step | What | Where |
|---|---|---|
| 1 | Put the code on GitHub | github.com |
| 2 | Create the Firebase project (database + login) | console.firebase.google.com |
| 3 | Create the Cloudinary account (photo uploads) | cloudinary.com |
| 4 | Add the keys to `config.js` | GitHub web editor |
| 5 | Publish on Netlify | netlify.com |
| 6 | Allow the website address in Firebase | Firebase console |
| 7 | Create the first admin login | Firebase console |

> Use the **NGO's own Google account / email** for Firebase, Cloudinary and Netlify, so the organisation always owns its accounts.

---

## 1. Put the code on GitHub

1. If an older `sahyogita-website` repository exists, open it → **Settings** → scroll to the bottom → **Delete this repository**. This removes the old files.
2. Create a new repository: **+ → New repository**, name `sahyogita-website`, **Public**, no README → **Create repository**.
3. Click **uploading an existing file**. Unzip the project, open the folder, select **everything inside it** (Ctrl + A) and **drag** it onto the page. Dragging keeps the folders.
4. **Commit changes**. The repository should show `admin/`, `assets/`, `data/`, `docs/`, `firebase/`, `index.html`, … at the top level.

## 2. Create the Firebase project

1. Go to **console.firebase.google.com** → sign in → **Create a project** (or **Add project**).
2. Name: `sahyogita`. Google Analytics can be **turned off**. → **Create project**.
3. **Stay on the free Spark plan.** Never add a billing account.

**Turn on email login**

4. Left menu **Build → Authentication → Get started**.
5. **Sign-in method** tab → **Email/Password** → enable the first switch → **Save**.

**Create the database**

6. Left menu **Build → Firestore Database → Create database**.
7. Location: **asia-south1 (Mumbai)**. This cannot be changed later.
8. Choose **Start in production mode** → **Create**.
9. Open the **Rules** tab, delete everything there, paste the full contents of `firebase/firestore.rules` → **Publish**.

**Register the website**

10. Click the **gear icon → Project settings** → scroll to **Your apps** → click the **web icon `</>`**.
11. App nickname `sahyogita-web`. **Do not** tick Firebase Hosting. → **Register app**.
12. Firebase shows a code block containing `const firebaseConfig = { apiKey: "…", authDomain: "…", … }`. **Keep this page open**, because you will copy these values in step 4.

## 3. Create the Cloudinary account (photo uploads)

1. Sign up free at **cloudinary.com**.
2. On the dashboard, note your **Cloud name** (e.g. `dxyz12ab`).
3. Go to **Settings (gear icon) → Upload → Upload presets → Add upload preset**.
4. Set **Signing mode: Unsigned**. Preset name: `sahyogita_unsigned`. Folder: `sahyogita`. → **Save**.

> An unsigned preset lets the portal upload photos without a secret key. Uploads only go into this preset's folder.

## 4. Add the keys to `config.js`

1. In your GitHub repository, open `assets/js/config.js` → click the **pencil icon (Edit)**.
2. Fill in the values from Firebase (step 2.12) and Cloudinary (step 3):

```js
firebase: {
  apiKey: "AIza…",
  authDomain: "sahyogita-xxxx.firebaseapp.com",
  projectId: "sahyogita-xxxx",
  storageBucket: "sahyogita-xxxx.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef",
},
…
cloudinary: {
  cloudName: "dxyz12ab",
  uploadPreset: "sahyogita_unsigned",
},
```

3. Keep the quotes and commas exactly as shown → **Commit changes**.

> These values are safe to be public. The database is protected by the security rules from step 2.9.

## 5. Publish on Netlify

1. **netlify.com** → **Sign up with GitHub** → authorise.
2. **Add new project → Import an existing project → GitHub** → pick `sahyogita-website`.
3. Branch `main`. Leave **Build command empty**, and set **Publish directory** to `.` → **Deploy**.
4. **Project configuration → Change project name** → `sahyogita` → the site is live at `https://sahyogita.netlify.app`.

From now on, every change committed to GitHub is published automatically in about a minute.

## 6. Allow the website address in Firebase

Firebase login only works on approved addresses.

1. Firebase console → **Authentication → Settings → Authorized domains → Add domain**.
2. Add `sahyogita.netlify.app` (and later the real domain, e.g. `sahyogita.in` and `www.sahyogita.in`).

## 7. Create the first admin login

1. Firebase console → **Authentication → Users → Add user** → enter the admin's email and a temporary password → **Add user**.
2. In the users list, copy that user's **User UID** (a long code).
3. **Firestore Database → Data → Start collection** → Collection ID: `admins` → **Next**.
4. **Document ID:** paste the **User UID**. Add these fields:

| Field | Type | Value |
|---|---|---|
| `name` | string | e.g. `Ramesh Kumar` |
| `email` | string | the admin's email |
| `role` | string | `admin` |
| `active` | boolean | `true` |

5. **Save**.
6. Open `https://sahyogita.netlify.app/admin/` → sign in → the dashboard opens. Click **Add starter content** to begin.
7. The admin should change the temporary password under **My Account**.

To add more admins, repeat step 7 for each person. To remove access, set their `active` field to `false`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Login page says "not connected to a database" | `config.js` still has empty values, or the commit has not deployed yet (wait 1 minute). |
| "This account does not have access" | The `admins` document is missing, its ID is not exactly the User UID, or `active` is not the boolean `true`. |
| Login fails with a domain error | Add the site address under **Authentication → Settings → Authorized domains** (step 6). |
| Saving shows "You don't have permission" | The security rules were not published. Repeat step 2.9. |
| Photo upload fails | Check the Cloudinary cloud name and that the preset is **Unsigned** (step 3). |
| Website shows only the logo, no sections | Nothing is published yet, or the database cannot be reached. Publish items in the portal. |
