# Déploiement Verifex sur Cloudflare Pages

## Étape 1: Préparer le repo GitHub

```bash
cd d:\Github\2FA\verifex
git init
git add .
git commit -m "Initial Verifex app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/verifex.git
git push -u origin main
```

## Étape 2: Déployer sur Cloudflare Pages

### Via la console Cloudflare:
1. Allez sur https://dash.cloudflare.com
2. Connectez-vous avec votre compte (créez-en un si nécessaire - c'est gratuit)
3. Dans la sidebar, cliquez sur **Pages**
4. Cliquez sur **Créer un projet**
5. Sélectionnez **Connecter à Git**
6. Autorisez Cloudflare à accéder à votre GitHub
7. Sélectionnez le repo `verifex`
8. Dans les paramètres de build:
   - **Build command**: `npm run build`
   - **Build output directory**: `build`
9. Cliquez sur **Save and Deploy**

### Ou via CLI (Wrangler):
```bash
npm install -g @cloudflare/wrangler
wrangler login
wrangler pages deploy build
```

## Étape 3: Générer l'URL unique avec paramètres

Une fois déployé, l'app sera accessible à:
```
https://verifex.pages.dev/?verify=43874987sdlkjdfls&session=1234567890&token=xyz789abc
```

Chaque accès génère automatiquement des paramètres uniques si vous ne les fournissez pas.

## Étape 4: Tester sur votre téléphone

1. Sur votre téléphone, ouvrez le navigateur
2. Allez à l'URL avec vos paramètres uniques
3. L'app est responsive et fonctionne en full mobile!

## Paramètres URL disponibles

- `verify`: Token de vérification unique
- `session`: ID de session
- `token`: Token d'authentification (optionnel)

Exemple: 
```
https://verifex.pages.dev/?verify=43874987sdlkjdfls&session=1234567890&token=abc123xyz789&lang=en
```

## Notes

- Le déploiement est gratuit avec Cloudflare Pages
- L'app fonctionne entièrement en frontend (aucun backend requis)
- Les paramètres URL sont generés automatiquement pour chaque session
- Pas besoin de domain custom pour commencer (pages.dev fonctionne)

## Troubleshooting

Si le build échoue:
1. Vérifiez que `npm run build` marche localement
2. Vérifiez que Node.js est à jour
3. Effacez `node_modules` et refaites `npm install`
