# Publier Cours Toulousains sur Vercel (base en ligne Turso)

Le site utilise une base SQLite en ligne **Turso** (libSQL). En local, sans variable de base de données, il utilise toujours le fichier `data/cdc.sqlite`. Les tables sont créées automatiquement au premier lancement.

## 1. Créer la base Turso

1. Créez un compte sur [turso.tech](https://turso.tech) puis ouvrez le tableau de bord.
2. Créez une base de données (par exemple `cours-toulousains`), de préférence dans une région proche de la France (`aws:eu-west-1` ou `aws:eu-central-1`).
3. Récupérez son **URL** (`libsql://...turso.io`) et créez un **token** de lecture/écriture.

En ligne de commande (optionnel) :

```bash
turso db create cours-toulousains
turso db show cours-toulousains --url
turso db tokens create cours-toulousains
```

## 2. Mettre le code sur GitHub

Le dossier `data/` et les fichiers `.env` sont ignorés par Git : aucun secret ni base locale n'est envoyé.

```bash
git init
git add .
git commit -m "Cours Toulousains prêt pour Vercel"
git branch -M main
git remote add origin https://github.com/<votre-compte>/cours-toulousains.git
git push -u origin main
```

## 3. Importer le projet sur Vercel

1. Sur [vercel.com](https://vercel.com), cliquez sur **Add New → Project** et importez le dépôt GitHub.
2. Gardez le framework **Next.js** et les réglages par défaut.
3. **Nom du projet : `courstoulousains`** (c'est ce qui donne l'adresse `https://courstoulousains.vercel.app`, si ce nom est encore libre).
4. Dans **Settings → Environment Variables**, ajoutez pour l'environnement **Production** (et Preview si souhaité) :

| Variable | Valeur |
| --- | --- |
| `TURSO_DATABASE_URL` | `libsql://...turso.io` (URL de l'étape 1) |
| `TURSO_AUTH_TOKEN` | le token Turso |
| `NEXT_PUBLIC_SITE_URL` | `https://courstoulousains.vercel.app` |
| `GOOGLE_SITE_VERIFICATION` | optionnel, code fourni par Google Search Console |
| `STRIPE_SECRET_KEY` | optionnel, paiement réel Stripe |
| `STRIPE_WEBHOOK_SECRET` | optionnel, webhook Stripe |

5. Cliquez sur **Deploy**.

Sans clés Stripe, le paiement reste en mode démonstration (aucun débit). Si Stripe est activé, l'URL du webhook à déclarer chez Stripe est `https://courstoulousains.vercel.app/api/stripe/webhook`.

## 4. Vérifier après le déploiement

Ouvrez successivement :

- `https://courstoulousains.vercel.app/` et `/clients`
- `https://courstoulousains.vercel.app/robots.txt` et `/sitemap.xml`
- `https://courstoulousains.vercel.app/og`

Puis testez un parcours complet : créer un compte parent, réserver un créneau et payer en démo, créer une fiche prof avec photo, vérifier la notification dans l'espace prof. Les tables Turso se créent toutes seules au premier appel.

## 5. Google Search Console

1. Ajoutez la propriété `https://courstoulousains.vercel.app` dans [Google Search Console](https://search.google.com/search-console).
2. Choisissez la validation par balise HTML, copiez la valeur de `content`, mettez-la dans `GOOGLE_SITE_VERIFICATION` sur Vercel, puis redéployez.
3. Soumettez `https://courstoulousains.vercel.app/sitemap.xml`.

Le référencement prend du temps : aucune position dans Google n'est garantie.
