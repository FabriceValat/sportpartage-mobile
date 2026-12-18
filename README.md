# SportPartage mobile (Android + iOS)

Application Vue 3 + Capacitor qui réutilise la base Supabase du site. Page d'accueil : recherche de lieux mise en avant + fil de publications sportives (j'aime, commentaires, partage, publication avec lieu et sport).

## Démarrage
Copie `.env.example` en `.env` (à côté de `package.json`) et renseigne `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

```
cd mobile
npm install            # npm.cmd sous PowerShell si les scripts sont bloqués
npm run dev            # aperçu navigateur : http://localhost:5174
```

## Base de données
Appliquer `supabase/migrations/20261208190000_social_feed.sql` (déjà fait sur le projet actuel), puis éventuellement `supabase/seeds/posts_demo.sql` pour les publications de démonstration.

## Android
```
npx cap add android    # une seule fois
npm run android        # build + synchronisation + ouverture d'Android Studio
```
Ajouter dans `android/app/src/main/AndroidManifest.xml` les permissions `ACCESS_COARSE_LOCATION` et `ACCESS_FINE_LOCATION` (géolocalisation).

## iOS (Mac + Xcode obligatoires)
```
npx cap add ios        # une seule fois
npm run ios
```
Ajouter dans `Info.plist` la clé `NSLocationWhenInUseUsageDescription` (ex. « Pour trouver les lieux de pratique près de toi »).

## Limites actuelles
- Liens de confirmation d'e-mail (deep links) non gérés : le membre confirme puis se connecte.
- Icônes et écran de démarrage : à générer (`@capacitor/assets`) à partir de `public/icon.svg`.
