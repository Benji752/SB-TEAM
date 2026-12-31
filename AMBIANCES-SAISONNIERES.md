# Ambiances SB Digital

## Direction visuelle

Décor dessiné dans trois plans : arrière-plan diffus, plan central net et premier plan plus grand, légèrement flou. Vent partagé, vitesses liées à la profondeur, inclinaison des feuilles, pétales en rotation, lumière douce. Les éléments proches de la souris sont repoussés avec inertie. Aucun son, capture de pointeur ou interaction bloquante.

Les anciennes icônes répétées et décorations emoji ont été remplacées. Les citrouilles d’Halloween et leur lanterne sont intégrées aux cartes ; elles ne flottent plus en bas de l’écran. Les feuilles traversent l’écran et disparaissent sans s’accumuler. La Saint-Valentin mêle petits cœurs pleins et pétales.

La neige se dépose progressivement lorsqu’un flocon croise le rebord d’une carte. Les dépôts sont plafonnés ; de petits morceaux peuvent se détacher après au moins quatre minutes et seulement si la couche est assez épaisse. L’accumulation ne suit plus une boucle décorative imposée identique sur chaque carte.

Le petit robot aux couleurs du studio nettoie les dépôts au sol de neige, pétales ou confettis après environ deux minutes, puis à intervalles espacés. Il ne vient pas en automne. Ses remarques brèves sont uniquement décoratives. Les interactions tactiles n’activent pas le souffle de souris. Pause persistante sur l’appareil, réduction des animations respectée, arrêt du dessin quand l’onglet est masqué.

## Calendrier

29 ambiances : les quatre saisons, Noël, Nouvel An, Épiphanie, Chandeleur, Mardi gras, Saint-Valentin, fête des grands-mères, journée des droits des femmes, Saint-Patrick, 1er avril, Pâques, 1er mai, commémorations des 8 mai et 11 novembre, Ascension, Pentecôte, fête des mères, fête des pères, fête de la musique, Fiertés, 14 juillet, Assomption, fête des grands-pères, Halloween, Toussaint et Saint-Nicolas.

Périmètre : calendrier des célébrations courantes en France. Date évaluée à Paris. Les fêtes mobiles se recalculent chaque année, dont le report de la fête des mères si elle coïncide avec la Pentecôte. Les commémorations et la Toussaint utilisent une ambiance lumineuse sobre.

## Références consultées

- [Codrops — Fractals to Forests](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/) : imperfections naturelles et vent à plusieurs fréquences.
- [Codrops — Emotion Agency](https://tympanus.net/codrops/2026/12/18/emotion-agency/) : vent cohérent entre éléments, composition atmosphérique et budget de performance.
- [Calendrier France 2027](https://www.timeanddate.com/holidays/france/2027) : contrôle des fêtes mobiles.
- [Légifrance — article D215-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006905391/2026-10-20) : calcul de la fête des mères.

Implémentation originale Canvas 2D ; aucun code ou visuel de ces sites n’a été repris.

## Vérification

25 tests réussis : dates, transitions, fêtes mobiles, pause en arrière-plan, arrêt des écouteurs et animations, passage tardif du robot après accumulation et absence de robot pour les feuilles. Vérification visuelle des aperçus locaux ; données fictives uniquement.

## Décorations de Noël (31 décembre 2026)

Le thème actif définit `data-seasonal-theme` sur le document. Pendant Noël seulement, un bonnet rose profond et blanc se pose sur le logo, des branches de sapin et étoiles habillent quelques cartes, et des points lumineux ponctuent l’en-tête. Les ornements sont non interactifs et ne modifient pas le logo source. Ils restent statiques si la réduction des animations est activée. Le 31 décembre, le thème Nouvel An prend la relève et les bonnets disparaissent.

### Ajustement des ornements

Le bonnet est désormais ancré à un composant `BrandMark` de dimensions fixes, utilisé dans la navigation, la connexion et le raccourci studio. Taille proportionnelle au symbole, inclinaison unique ; l’en-tête mobile réserve l’espace nécessaire au-dessus. Les branches ont des feuilles pleines et de petites baies ; elles longent l’intérieur du coin des cartes, derrière leur texte, sans débordement flottant. Suppression des points lumineux fixes isolés de l’en-tête. Contrôles visuels sur ordinateur et à 390 px.

## Décors des 29 ambiances

Chaque ambiance dispose d’une miniature SVG originale, générée par `scripts/generate-seasonal-art.mjs` : volumes ombrés, matières satinées, ombres de contact et palette assortie au studio. Noël associe sapin, cadeaux et cloche ; Halloween, citrouilles, lanterne et chauves-souris ; la Saint-Valentin, cœur, rose, enveloppe et cadeau ; Pâques, cloche et œufs ; l’été, parasol, transat et coquillage. Les autres fêtes ont leur composition dédiée, avec un traitement sobre pour les commémorations.

Les illustrations occupent un emplacement réservé dans le planning et remplacent le cercle abstrait de la carte d’objectif. La carte de récompense voisine ne répète pas la même composition. Aucun texte ni bouton ne passe sous les objets. Un chapeau de sorcière et un petit cœur adaptent aussi le logo. Ces ornements restent statiques ; les particules existantes conservent leurs effets de profondeur et de souris, la pause et la réduction des animations.

Aperçu local : menu d’ambiance sur les vues du planning et de l’accueil. Le planning utilise les données Google réelles ; les autres données de cet aperçu sont des exemples.
