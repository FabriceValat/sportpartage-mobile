-- Publications de démonstration (compte officiel SportPartage : author_id NULL).
-- À exécuter une seule fois, après la migration 20261208190000_social_feed.sql.
insert into public.posts (author_id, content, sport_type, venue_id, created_at)
select null, d.content, d.sport, (select id from public.venues where name = d.venue and city = d.city limit 1), now() - d.age
from (values
 ('Tramontane à 30 nœuds ce matin : session de folie, eau plate et grand ciel bleu. Les ailes de 9 m² sont de sortie ! 🪁','KiteSurf','Plage de Leucate','Leucate',interval '30 minutes'),
 ('Premier birdie de la saison sur le 7. Le parcours est magnifique en décembre, presque personne sur le green ⛳','Golf','Golf de Chantaco','Saint-Jean-de-Luz',interval '2 hours'),
 ('Houle de nord-ouest propre, 1,5 m à marée montante. Parfait pour progresser, il y a de la place pour tout le monde 🏄','Surf','Spot de La Torche','Plomeur',interval '5 hours'),
 ('Bloc de grès, 6B enfin validé après trois séances. Merci aux grimpeurs qui m''ont donné la méthode ! 🧗','Escalade','Forêt de Fontainebleau - Bleau','Fontainebleau',interval '9 hours'),
 ('Thermiques réguliers cet après-midi et vue dingue sur le lac. Décollage tranquille, atterrissage à Doussard 🪂','Parapente','Lac d''Annecy - Talloires','Talloires',interval '1 day'),
 ('Wissant : vent d''ouest bien établi, plage immense à marée basse. Les kiters de la côte d''Opale sont au rendez-vous 💨','KiteSurf','Baie de Wissant','Wissant',interval '28 hours'),
 ('Almanarre, mistral à 25 nœuds : la baie était pleine de windsurfs et de foils. Quel spectacle ! 🌬️','Windsurf','Plage de l''Almanarre','Hyères',interval '2 days'),
 ('Bienvenue sur SportPartage mobile : trouve un spot près de toi, partage ta session et motive la communauté. À toi de jouer ! 🔥','',null,null,interval '3 days')
) as d(content, sport, venue, city, age);
