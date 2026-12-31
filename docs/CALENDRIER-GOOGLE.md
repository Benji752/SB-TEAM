# Planning Google personnalisé

Google reste la seule source des événements. Le serveur lit le flux public iCalendar de l’agenda déjà configuré dans le profil modèle ; aucune autorisation Google ni visibilité n’est modifiée. Le flux est construit uniquement sur calendar.google.com, sans redirection. Aucun compte ou agenda n’est codé en dur dans la version publiée.

La route GET /api/calendar/events est derrière la vérification Supabase existante. Pour une modèle, elle lit son profil ; pour administration/équipe, le calendrier modèle de l’agence. Fenêtre de 35 jours maximum, réponse privée non mise en cache par CDN, cache serveur de 60 secondes, lecture limitée à 2 Mo. Le client relit toutes les 60 secondes et au retour au premier plan. La propagation du flux côté Google peut ajouter un délai.

node-ical 0.28.0 traite répétitions, exceptions et déplacements. Le rendu découpe les lives à minuit en heure de Paris et conserve les journées entières et la fin exclusive des congés. Les intitulés/descriptions reconnaissent Stripchat, BongaCams (alias BongaGames), VTC/VendsTaCulotte et Snap/Snapchat. Seules ces adresses prédéfinies s’ouvrent ; les repos n’ouvrent rien. Les deux ouvertures d’un double live sont synchrones ; si le navigateur bloque une fenêtre, un lien explicite apparaît.

En cas de flux inaccessible, l’iframe Google existante est proposée en secours ; aucune donnée fictive n’est injectée. L’accueil montre le programme réel du jour. Le calendrier conserve semaine, liste, filtres et fil de journée, sans légende ni fenêtre de détails.

Validation : tsc, build, 33 tests, tests des dates exécutés sous UTC et Europe/Paris. Comparaison du 31/12/2026 avec l’iframe réelle : VTC 08:45–11:45 et double live 20:00–24:00. Aperçu local avec lecture du flux réel, neige et bonnet en simulation Noël.
