# SB Digital — suivi de la refonte

État au 30 décembre 2026. Le domaine public n’a pas encore été basculé sur cette refonte.

## Réalisé

- Projet Supabase `rasqphyhnbkfdtubtnxk` remis en service et renommé SB Digital.
- Connexion vérifiée avec le compte Benjamin sur deux aperçus Vercel.
- Identité sombre, rose vif et symbole de studio ; navigation simplifiée et accueil contrasté.
- Classement collectif, XP, niveaux, points de présence et références nominatives aux anciens membres retirés du code actif.
- Suivi personnel des jetons Stripchat, bilans hebdomadaires et récompenses enregistrées côté serveur.
- Tables hebdomadaires créées dans Supabase et protégées contre les accès directs des clients.
- Secret de planification créé côté Vercel, sans export des secrets existants.
- Calendrier réel et commandes existantes observés sur l’aperçu connecté.
- Cartes de plateformes ajoutées localement : VendsTaCulotte, Stripchat, Snapchat. Les compteurs externes sont indisponibles, jamais simulés.

## Fonctionnement des récompenses

La semaine va du lundi au dimanche, heure de Paris. Le total de jetons gagnés est actuellement saisi manuellement. Benjamin valide un bilan une fois la semaine terminée. Cette validation enregistre automatiquement le résultat de la roue et les avantages atteints. Un contrôle quotidien récupère les bilans validés restés non traités.

Un seul résultat est possible par modèle et par semaine. Les relances techniques réutilisent le résultat conservé. Un bilan validé est verrouillé ; un bilan absent ne devient pas un zéro. Les récompenses nécessitent une organisation humaine, aucun paiement n’est automatisé.

Les seuils de la roue sont conservés : 2 000, 3 000, 5 000, 9 000, 14 000, 24 000, 27 000, 30 000 et 40 000. L’ancien lot de relance est supprimé. Les avantages anciennement liés aux niveaux sont désormais associés à 5 000, 10 000 et 30 000 jetons hebdomadaires. Les probabilités sont calculées uniquement parmi les lots débloqués.

## Connexions externes

- Snapchat : l’API officielle de messagerie documentée vise les marques et créateurs autorisés ; elle ne permet pas de promettre l’accès à une boîte privée ordinaire.
- Stripchat : l’API officielle Studio Statistics expose les modèles, sessions, gains et transactions. Aucun endpoint de messagerie n’est présent dans cette documentation. L’accès studio du compte reste à vérifier.
- VendsTaCulotte : aucun accès de messagerie documenté n’a été identifié dans les recherches effectuées.
- Le widget ouvre les sites ; son heure de dernière ouverture ne signifie pas que les messages ont été lus.

Références : https://www.developers.snap.com/marketing-api/Public-Profile-API/Messaging et https://docs.stripchat.com/

## Validation

17 tests automatisés couvrent l’authentification, les droits administrateur, les seuils, les probabilités, les frontières de semaines à Paris, l’unicité logique des traitements et leur annulation sur erreur. Compilation TypeScript et build réussis, y compris les dernières retouches du widget.

## À terminer avant livraison

- Appliquer `scripts/migrations/20261230_access.sql` puis vérifier les accès réels (cette migration n’a pas encore été exécutée).
- Passer le bucket Drive en privé après vérification des liens signés de la nouvelle version.
- Déployer les dernières retouches, promouvoir la version validée et vérifier le domaine public.
- Vérifier le traitement planifié après publication ; aucun vrai gain ni faux bilan n’a été créé pour les tests.

## Publication et retour arrière

Aperçu validé partiellement : `dpl_5KJTWPYr4J4hh3EnZzkWcVfhf6Hi`.
Version de production précédente : `AaxscEwJZKi6acLdmkkBdo2EDdEG`.
La restriction des données doit rester active en cas de retour arrière du code. L’ancienne interface collective dépend de tables désormais obsolètes et ne constitue pas un retour fonctionnel complet après migration.

L’export local des variables de production a été refusé par le contrôle automatique d’autorisation. Le travail s’est poursuivi avec les variables déjà hébergées, sans les exporter.
