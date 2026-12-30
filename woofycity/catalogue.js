'use strict';
// Values in dirhams. Local demonstration assortment, independent of supplier prices.
const categories={
 toys:['bone','Jouets','Toys'],walk:['dog','Balade','Walking'],food:['bowl','Repas','Feeding'],
 care:['comb','Toilettage','Grooming'],travel:['bag','Transport','Travel'],sale:['tag','Promos','Offers']
};
const pets={all:['Tous','All'],dog:['Chiens','Dogs'],cat:['Chats','Cats']};
const colours=['#e3efff','#ffe7d6','#efe7ff','#fff0bd','#d9f1ed','#ffdfeb'];
const catalogue=[
 ['balls','dog','toys',95,'Wild One','balls ball-dog',0,'Balles de tennis bleu ciel','Sky blue tennis balls','Quatre balles à glisser dans le sac pour vos parties de lancer au parc.','Four blue tennis balls for your next game of fetch in the park.',0,'4'],
 ['harness','dog','walk',249,'Wild One','harness dog-hero',1,'Harnais réglable Pop','Pop adjustable harness','Un harnais rembourré aux couleurs rétro, avec des sangles à ajuster au fil des balades.','A padded harness with retro colours and adjustable straps for everyday walks.',0,'size'],
 ['whale','dog','toys',179,'Lambwolf','l29 l31',2,'Baleine en peluche','Whale plush','Une baleine en tissu bleu avec une poignée en corde pour jouer à deux.','A soft blue whale with a knotted rope for shared playtime.',0,'new'],
 ['plush','dog','toys',159,'Wild One','plush',3,'Trio de jouets rigolos','Playful plush trio','Une balle, une fleur souriante et un champignon. Trois formes pour varier les jeux à la maison.','A ball, a smiley flower and a mushroom. Three shapes to mix up indoor play.',212,'3'],
 ['water','both','food',459,'PETKIT','water2 cat-hero',4,'Fontaine EverSweet Solo 2','EverSweet Solo 2 fountain','Une fontaine de 2 litres pour les chats et les petits chiens, avec une fenêtre pour vérifier le niveau d’eau.','A two-litre drinking fountain for cats and small dogs with a water level window.',0,'new'],
 ['brush','both','care',79,'PETKIT','brushing brushes massage groomdog',5,'Brosse de massage','Massage brush','Des picots souples et une forme arrondie qui tient dans la main. Une brosse, coloris selon disponibilité.','Flexible bristles and a rounded shape that fits in your palm. One brush, colour may vary.'],
 ['carrier','cat','travel',690,'PETKIT','backpack walk',3,'Sac de transport Crème','Cream travel backpack','Un sac à dos avec hublot et aérations pour laisser votre chat observer le trajet.','A cream backpack with vents and a large viewing window for curious cats on the move.'],
 ['feeder','cat','food',899,'PETKIT','feeder2',2,'Distributeur Solo','Solo automatic feeder','Programmez les repas de votre chat depuis votre téléphone. Le bol se retire pour le nettoyage.','Schedule your cat’s mealtimes from your phone and lift out the bowl for cleaning.'],
 ['kit','dog','walk',399,'Wild One','kit',2,'Kit de promenade lilas','Lilac walk kit','Le trio assorti pour sortir ensemble. Harnais, laisse et étui pour sacs de propreté.','A coordinated set with a harness, leash and waste bag holder.',0,'size'],
 ['catlead','cat','walk',199,'Zee.Cat','z127',0,'Harnais et laisse Marine','Marine harness and leash','Un harnais bleu et sa laisse assortie pour les sorties de votre chat.','A blue harness and matching leash for outings with your cat.',0,'size'],
 ['collar','dog','walk',149,'Wild One','collar wearing',3,'Collier Sable','Sand collar','Un collier beige avec boucle contrastée et anneau pour attacher la laisse.','A beige collar with a contrast buckle and a ring for your leash.',0,'size'],
 ['bowl','both','food',89,'Zee.Dog','z123 z124',1,'Gamelle Cacao','Cocoa bowl','Une gamelle brune avec une base évasée pour le coin repas. Vendue à l’unité.','A cocoa-coloured bowl with a flared base for your feeding station. Sold individually.'],
 ['bear','dog','toys',229,'Lambwolf','l26',1,'Ourson en peluche','Teddy bear','Un grand ourson à la fourrure bouclée pour les moments calmes après la promenade.','A curly teddy bear for winding down after a long walk.'],
 ['catcollar','cat','walk',96,'Zee.Cat','z125',5,'Collier pour chat Brique','Brick cat collar','Un collier ajustable aux tons chauds, avec un petit motif de chat sur la boucle.','An adjustable collar in warm terracotta with a cat detail on the clasp.',120],
 ['leash','dog','walk',189,'Wild One','leash',0,'Laisse mains libres','Hands-free leash','Une laisse en corde bleu pastel à porter en bandoulière ou à tenir en main.','A pastel blue rope leash that can be worn across your body or held in your hand.'],
 ['solo','both','food',379,'PETKIT','fountain',4,'Fontaine Solo SE','Solo SE fountain','Un point d’eau compact avec un filet d’eau qui coule comme au robinet.','A compact drinking station with a gently flowing tap-style stream.'],
 ['line','dog','walk',349,'Non-stop dogwear','n46',1,'Harnais Line 5.0','Line 5.0 harness','Un harnais orange pour les longues marches et les chemins de randonnée.','A bright orange harness for long walks and weekend trails.',0,'size'],
 ['trail','dog','walk',229,'Non-stop dogwear','n54',3,'Laisse élastique','Bungee leash','Une laisse extensible pour les balades sportives et les changements de rythme.','A stretchy leash for running and walking at different speeds.'],
 ['coat','dog','travel',479,'Non-stop dogwear','n67',4,'Veste de pluie Fjord','Fjord raincoat','Une veste de pluie orange et noire pour les escapades par temps humide.','An orange and black raincoat for wet weekends away.',0,'size'],
 ['boots','dog','travel',129,'Non-stop dogwear','n81',0,'Bottines de trail','Trail booties','Des bottines textiles bleues pour les sorties sur sentier.','Blue fabric booties for days on the trail.',0,'size']
].map(([id,pet,cat,price,brand,pics,tint,fr,en,desc,info,old,option])=>({id,pet,cat,price,brand,pics:pics.split(' '),bg:colours[tint],names:[fr,en],details:[desc,info],old,option,sized:option==='size'}));
const items=new Map(catalogue.map(p=>[p.id,p]));
const suited=(p,pet)=>pet==='all'||p.pet==='both'||p.pet===pet;
const sizedOptions=['S','M','L'];
