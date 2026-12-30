# Accès CRM minimal pour le brief ChatGPT

Le CRM expose seulement les chiffres commerciaux et les messages récents envoyés par les profils ayant le rôle `model`. Ces routes sont réservées au serveur MCP privé de SBphotography et ne sont jamais appelées depuis le navigateur.

## Sécurité

- Méthode `GET` uniquement : aucune écriture, suppression ou réponse aux messages.
- `Authorization: Bearer <CRM_READ_API_KEY>` avec comparaison en temps constant.
- Clé de 32 caractères minimum, stockée uniquement dans les variables serveur Vercel.
- Réponses `Cache-Control: private, no-store`.
- Fenêtre des messages limitée à 30 jours et 50 messages par appel.
- Les URL d'images et fichiers joints sont remplacées par un libellé invitant à ouvrir le CRM.
- `DATABASE_URL` et les clés Supabase ne quittent jamais le CRM.

## Routes

| Route | Contenu |
| --- | --- |
| `/api/integrations/chatgpt/daily-brief` | Chiffres commerciaux + commandes créées hier par modèle + messages de modèles |
| `/api/integrations/chatgpt/commercial` | CA, factures, commandes payées/en attente, demandes par statut |
| `/api/integrations/chatgpt/model-messages` | Messages directs et de groupe envoyés par un profil `model` |

`daily-brief` et `model-messages` acceptent `days` (1–30, défaut 7) et `limit` (1–50, défaut 20).

Le champ `modelOrdersYesterday` est calculé selon le fuseau `Europe/Paris`. Une ligne est toujours retournée pour chaque profil ayant le rôle `model`, même lorsque son nombre de commandes est égal à zéro. Elle contient le nombre de commandes, leur montant total, leur répartition payé/en attente/annulé et leur détail.

## Configuration Vercel

1. Générer une valeur forte : `openssl rand -base64 48`.
2. Ajouter `CRM_READ_API_KEY` au projet Vercel de `sb-digital.pro`.
3. Ajouter la même valeur comme `SB_CRM_READ_API_KEY` au projet `savonabenjamin.fr`.
4. Ajouter `SB_CRM_API_URL=https://www.sb-digital.pro` au projet `savonabenjamin.fr`.
5. Redéployer d'abord le CRM, puis le site/MCP.

Ne jamais placer la clé dans une variable `VITE_*`, `NEXT_PUBLIC_*` ou dans Git.
