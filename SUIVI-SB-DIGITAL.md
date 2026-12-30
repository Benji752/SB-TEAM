# SB Digital — suivi de la refonte

État au 30 décembre 2026. La refonte est publiée sur https://www.sb-digital.pro. Dernière publication : `dpl_ExEw785qgMcuh3bKef13q2QzoLND`, avec le nouveau favicon, vérifié par sa réponse HTTP et ses octets identiques au symbole de studio.

## Réalisé

- Projet Supabase `rasqphyhnbkfdtubtnxk` remis en service et renommé SB Digital.
- Connexion vérifiée avec le compte Benjamin sur deux aperçus Vercel.
- Identité sombre, rose vif et symbole de studio ; navigation simplifiée et accueil contrasté. Le favicon et l’icône d’écran d’accueil utilisent le nouveau symbole.
- Classement collectif, XP, niveaux, points de présence et références nominatives aux anciens membres retirés du code actif.
- Suivi personnel des jetons Stripchat, bilans hebdomadaires et récompenses enregistrées côté serveur.
- Tables hebdomadaires créées dans Supabase et protégées contre les accès directs des clients.
- Secret de planification créé côté Vercel, sans export des secrets existants.
- Calendrier réel et commandes existantes observés sur l’aperçu connecté.
- Cartes de plateformes publiées : VendsTaCulotte, Stripchat, Snapchat. Les compteurs externes sont indisponibles, jamais simulés.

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

## Contrôles de publication

- Migration des accès appliquée et vérifiée : accès anonyme refusé sur les sept tables testées, lecture modèle autorisée, modification de rôle bloquée, compte inconnu isolé.
- Drive passé en privé ; aucun objet existant dans ce bucket. Téléversement et téléchargement d’un nouveau fichier restent à vérifier avec un fichier utilisateur.
- Déploiement final promu ; domaine public HTTP 200 et nouvelle page de connexion observés. Connexion en production confirmée avec Benjamin : nouvel accueil, cartes de plateformes et calendrier réel chargés.
- Vérifier le traitement planifié après publication ; aucun vrai gain ni faux bilan n’a été créé pour les tests.

## Publication et retour arrière

Aperçu connecté contrôlé : `dpl_5KJTWPYr4J4hh3EnZzkWcVfhf6Hi`. Version publiée avec le widget puis le favicon : `dpl_ExEw785qgMcuh3bKef13q2QzoLND`.
Version de production précédente : `AaxscEwJZKi6acLdmkkBdo2EDdEG`.
La restriction des données doit rester active en cas de retour arrière du code. L’ancienne interface collective dépend de tables désormais obsolètes et ne constitue pas un retour fonctionnel complet après migration.

L’export local des variables de production a été refusé par le contrôle automatique d’autorisation. Le travail s’est poursuivi avec les variables déjà hébergées, sans les exporter.

Code sauvegardé sur GitHub : branche `codex/sb-digital-refresh`, demande de revue https://github.com/Benji752/SB-TEAM/pull/21. La PR nº21 a été fusionnée dans main avec l’accord de Benjamin (commit 08de6eaaea33647dd479e903156e8004d6aa9b10).


## Simplification des liens de messagerie

À la demande de Benjamin, abandon des compteurs externes et des intégrations. Le grand bloc de cartes est remplacé par un encart « N’oublie pas tes messages », à droite sous la récompense (empilé sur mobile), avec les liens VendsTaCulotte, Stripchat et Snapchat Web. Suppression des statuts inconnus, des dates d’ouverture et de leur stockage local. Aucun changement de données ou de messagerie interne.
Validation : TypeScript, build de production et git diff --check réussis.

## Ambiances saisonnières

Animations automatiques selon la date à Paris : hiver et Noël (neige), Nouvel An (éclats), Saint-Valentin (cœurs), Pâques mobile (œufs), printemps (fleurs), fête de la musique, 14 juillet, été, automne (feuilles) et Halloween (citrouilles). Décoration visuelle uniquement, aucune donnée métier modifiée.
À la demande de Benjamin, effets plus présents : 42 particules sur ordinateur, 24 sur mobile. Neige progressive sur les cartes : fine couche en 240 secondes, petits amas se détachant par cycles décalés de 270 à 390 secondes, sans chute simultanée de toute la bordure. Décors de feuilles et citrouilles également sur les cartes.
Pause mémorisée sur l’appareil, respect de prefers-reduced-motion, suspension des animations en onglet masqué, aucun blocage des clics. Vérification visuelle sur l’aperçu local, pause puis rechargement contrôlés, dimensions ordinateur contrôlées sans débordement. TypeScript, 20 tests et build réussis.

## Seconde direction des ambiances — demande de Benjamin

Remplacement complet des pictogrammes et emojis par un moteur Canvas 2D original, avec trois plans flous/nets, vent cohérent, formes ombrées et réaction à la souris. Calendrier étendu à 29 ambiances courantes en France, calcul des fêtes mobiles. Références et périmètre : AMBIANCES-SAISONNIERES.md.
Neige déposée aux intersections réelles avec les cartes, petits décrochages conditionnés par l’épaisseur et le temps. Nettoyeur occasionnel pour neige/pétales/confettis. Dernière correction demandée : aucune accumulation de feuilles ni robot en automne ; petits cœurs maintenus pour la Saint-Valentin.
25 tests réussis, notamment cycle du nettoyeur, arrêt en arrière-plan et nettoyage des écouteurs.

## Neige au bord inférieur et nettoyage manuel

Suppression des marges de 18 px sur ordinateur et 82 px sur mobile : l’accumulation au sol rejoint maintenant le bord inférieur du viewport. Ajout du bouton « Passer le chasse-neige » (ou « Lancer le nettoyage » pour pétales/confettis), avec indicateur de passage en cours et prévention des doubles lancements. Le passage automatique reste actif ; aucune accumulation de feuilles réintroduite.
Contrôles : 27 tests, TypeScript et build réussis ; déclenchement manuel vérifié dans l’aperçu local, bouton désactivé pendant le passage, aucune erreur navigateur enregistrée.
