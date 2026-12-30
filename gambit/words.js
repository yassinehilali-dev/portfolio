const langs=['Français','English','العربية','Deutsch']
const stages=[
 ['Échiquier et pièces','Board and pieces','الرقعة والقطع','Brett und Figuren'],
 ['Règles du jeu','Rules of play','قواعد اللعب','Spielregeln'],
 ['Ouverture et tactique','Opening and tactics','الافتتاح والتكتيك','Eröffnung und Taktik'],
 ['Stratégie et finales','Strategy and endgames','الاستراتيجية والنهايات','Strategie und Endspiele'],
 ['Défis de maître','Master challenges','تحديات الأساتذة','Meisteraufgaben']
]
const words=Object.fromEntries(`
chess|Échecs hors ligne|Offline chess|شطرنج بلا إنترنت|Offline-Schach
learn|Apprendre|Learn|تعلّم|Lernen
play|Jouer|Play|العب|Spielen
puzzles|Problèmes|Puzzles|ألغاز|Aufgaben
archive|Mes parties|My games|مبارياتي|Meine Partien
settings|Réglages|Settings|الإعدادات|Einstellungen
offline|Hors ligne|Offline|بلا إنترنت|Offline
profile|Profil local|Local profile|ملف محلي|Lokales Profil
player|Joueur|Player|لاعب|Spieler
you|Vous|You|أنت|Du
coach|Guide|Coach|المدرب|Trainer
white|Blancs|White|الأبيض|Weiß
black|Noirs|Black|الأسود|Schwarz
progress|Mon parcours|My progress|مساري|Mein Fortschritt
path|Toutes les leçons|All lessons|جميع الدروس|Alle Lektionen
course|Parcours|Course|المسار|Lernpfad
lesson|Leçon|Lesson|الدرس|Lektion
puzzle|Problème|Puzzle|لغز|Aufgabe
done|Terminées|Completed|مكتملة|Abgeschlossen
complete|Bien joué !|Well played!|أحسنت!|Gut gespielt!
next|Leçon suivante|Next lesson|الدرس التالي|Nächste Lektion
pnext|Problème suivant|Next puzzle|اللغز التالي|Nächste Aufgabe
finished|Parcours terminé !|Course complete!|أتممت المسار!|Kurs abgeschlossen!
solved|Tous les problèmes résolus !|All puzzles solved!|حُلّت كل الألغاز!|Alle Aufgaben gelöst!
goal|À vous de jouer|Your turn|دورك الآن|Du bist dran
again|Rejouer|Retry|إعادة المحاولة|Wiederholen
reset|Recommencer|Restart|البدء من جديد|Neu starten
hint|Indice|Hint|تلميح|Tipp
hint2|Voir le coup|Show move|إظهار النقلة|Zug zeigen
pick|Sélectionnez|Select|اختر|Wähle
try|Coup légal, mais cherchez une autre idée pour cet exercice.|Legal move. Try a different idea for this exercise.|نقلة قانونية، لكن حاول إيجاد فكرة أخرى لهذا التمرين.|Legal, aber versuche für diese Aufgabe eine andere Idee.
invalid|Coup impossible. Essayez une case marquée.|Illegal move. Try a marked square.|نقلة غير قانونية. جرّب خانة مميزة.|Ungültiger Zug. Versuche ein markiertes Feld.
select|Choisissez une de vos pièces.|Choose one of your pieces.|اختر إحدى قطعك.|Wähle eine eigene Figur.
continue|Continuez la combinaison.|Continue the sequence.|أكمل سلسلة النقلات.|Setze die Kombination fort.
unlock|Terminez 5 leçons pour débloquer Sumi.|Complete 5 lessons to unlock Sumi.|أكمل 5 دروس لفتح سومي.|Schließe 5 Lektionen ab, um Sumi freizuschalten.
unlocked|Sumi débloqué|Sumi unlocked|تم فتح سومي|Sumi freigeschaltet
theme|Thème|Theme|المظهر|Design
club|Club Émeraude|Emerald Club|نادي الزمرد|Smaragdklub
wood|Le Salon|Walnut Room|صالون الجوز|Nussbaumsalon
sound|Son des coups|Move sounds|أصوات النقلات|Zuggeräusche
coords|Coordonnées|Coordinates|إحداثيات الرقعة|Koordinaten
legal|Cases accessibles|Legal moves|النقلات القانونية|Legale Züge
language|Langue|Language|اللغة|Sprache
nickname|Prénom ou pseudo|Name or nickname|الاسم أو اللقب|Name oder Spitzname
local|Sauvegarde automatique dans ce navigateur.|Saved automatically in this browser.|يتم الحفظ تلقائيًا في هذا المتصفح.|Automatisch in diesem Browser gespeichert.
noStore|Le stockage local est indisponible. Progression temporaire.|Storage unavailable. Progress is temporary.|التخزين غير متاح. تقدمك مؤقت.|Speicher nicht verfügbar. Fortschritt nur vorübergehend.
flip|Retourner|Flip board|تدوير الرقعة|Brett drehen
close|Fermer|Close|إغلاق|Schließen
new|Nouvelle partie|New game|مباراة جديدة|Neue Partie
start|Commencer|Start game|بدء المباراة|Partie starten
mode|Adversaire|Opponent|المنافس|Gegner
cpu|Ordinateur|Computer|الحاسوب|Computer
local2|Deux joueurs|Two players|لاعبان|Zwei Spieler
color|Votre couleur|Your side|لونك|Deine Farbe
level|Niveau|Level|المستوى|Stufe
clock|Minutes par joueur|Minutes per player|دقائق لكل لاعب|Minuten pro Spieler
free|Sans limite|Untimed|بلا وقت|Ohne Uhr
quick|Partie rapide|Rapid chess|مباراة سريعة|Schnellschach
friendly|Partie libre|Casual game|مباراة ودية|Freie Partie
custom|Position de départ (FEN)|Starting position (FEN)|وضعية البداية (FEN)|Startstellung (FEN)
normal|Position initiale|Starting position|وضعية البداية|Grundstellung
badfen|Position invalide ou partie déjà terminée.|Invalid position or game already over.|وضعية غير قانونية أو مباراة منتهية.|Ungültige Stellung oder Partie bereits beendet.
willSave|La partie en cours sera archivée.|Your current game will be archived.|سيتم حفظ المباراة الجارية في الأرشيف.|Die laufende Partie wird archiviert.
pause|Pause|Pause|إيقاف مؤقت|Pause
paused|En pause|Paused|متوقفة مؤقتًا|Pausiert
resume|Reprendre|Resume|متابعة|Fortsetzen
turn|Au trait|To move|صاحب الدور|Am Zug
thinking|Gambit réfléchit…|Gambit is thinking…|غامبيت يفكر…|Gambit denkt nach…
moves|Coups|Moves|النقلات|Züge
move|Coup|Move|نقلة|Zug
nomoves|Jouez le premier coup sur l’échiquier.|Play the first move on the board.|العب النقلة الأولى على الرقعة.|Mach den ersten Zug auf dem Brett.
undo|Annuler|Undo|تراجع|Zurück
resign|Abandonner|Resign|استسلام|Aufgeben
confirmResign|Abandonner cette partie ?|Resign this game?|هل تريد الاستسلام؟|Diese Partie aufgeben?
cancel|Retour|Cancel|إلغاء|Abbrechen
check|Échec|Check|كش|Schach
mate|Échec et mat|Checkmate|كش مات|Schachmatt
win|Victoire|Winner|الفائز|Sieg
timeout|Temps écoulé|Time expired|انتهى الوقت|Zeit abgelaufen
loss|Abandon|Resignation|استسلام|Aufgabe
draw|Nulle|Draw|تعادل|Remis
stalemate|Pat|Stalemate|تعادل بالخنق|Patt
material|Matériel insuffisant|Insufficient material|قطع غير كافية للإماتة|Ungenügendes Material
three|Triple répétition|Threefold repetition|تكرار الوضعية ثلاث مرات|Dreifache Wiederholung
fifty|Règle des 50 coups|50-move rule|قاعدة الخمسين نقلة|50-Züge-Regel
promote|Promouvoir le pion|Promote pawn|ترقية البيدق|Bauernumwandlung
p|Pion|Pawn|بيدق|Bauer
b|Fou|Bishop|فيل|Läufer
r|Tour|Rook|رخ|Turm
n|Cavalier|Knight|حصان|Springer
k|Roi|King|ملك|König
q|Dame|Queen|وزير|Dame
empty|Vide|Empty|فارغة|Leer
first|Début|First|البداية|Anfang
prev|Précédent|Previous|السابق|Vorheriger
forward|Suivant|Next|التالي|Nächster
end|Fin|Last|النهاية|Ende
review|Revoir|Replay|مراجعة|Nachspielen
live|Retour à la partie|Back to game|العودة للمباراة|Zur Partie
current|En cours|In progress|جارية|Läuft
saved|Sauvegardée|Saved|محفوظة|Gespeichert
emptyArchive|Vos parties apparaîtront ici.|Your games will appear here.|ستظهر مبارياتك هنا.|Deine Partien erscheinen hier.
lastGames|Les 30 dernières parties de ce navigateur.|Last 30 games in this browser.|آخر 30 مباراة في هذا المتصفح.|Letzte 30 Partien in diesem Browser.
export|Exporter en PGN|Export PGN|تصدير PGN|PGN exportieren
tree|Arbre de calcul|Search tree|شجرة الحساب|Suchbaum
depth|Profondeur|Depth|العمق|Tiefe
nodes|positions|positions|وضعية|Stellungen
calc|Calcul en cours…|Calculating…|جارٍ الحساب…|Berechnung läuft…
eval|Évaluation|Evaluation|التقييم|Bewertung
explain|Un score positif favorise les blancs. Estimation du moteur local, en pions.|Positive scores favor White. Local engine estimate in pawns.|القيمة الموجبة لصالح الأبيض. تقدير المحرك المحلي بوحدة البيدق.|Positive Werte begünstigen Weiß. Lokale Schätzung in Bauerneinheiten.
preview|Explorer la variante|Preview variation|استكشف التفرع|Variante ansehen
return|Retour à la position|Back to position|العودة للوضعية|Zurück zur Stellung
suggest|Coup proposé|Suggested move|نقلة مقترحة|Empfehlung
after|Après|After|بعد|Nach
captures|Capture|Capture|أخذ|Schlägt
castle|Le roque met le roi à l’abri et active la tour.|Castling shelters the king and activates the rook.|التبييت يحمي الملك وينشّط الرخ.|Die Rochade schützt den König und aktiviert den Turm.
center|Ce coup renforce la présence au centre.|This move increases central presence.|تقوّي هذه النقلة السيطرة على المركز.|Dieser Zug stärkt das Zentrum.
develop|Cette pièce quitte sa case de départ et entre en jeu.|This piece leaves its starting square and joins the action.|تغادر القطعة خانتها الأولى لتشارك في اللعب.|Diese Figur verlässt ihr Startfeld und kommt ins Spiel.
pressure|Cette pièce attaque|This piece attacks|هذه القطعة تهاجم|Diese Figur greift an
line|Comparez la réponse adverse dans la variante.|Compare the opponent’s reply in the variation.|قارن رد الخصم في التفرع.|Vergleiche die gegnerische Antwort in der Variante.
reviewHint|Comparez votre coup au choix du moteur.|Compare your move with the engine’s choice.|قارن نقلتك باختيار المحرك.|Vergleiche deinen Zug mit der Empfehlung.
before|Coup joué|Move played|النقلة الملعوبة|Gespielter Zug
puzzlelist|Tous les problèmes|All puzzles|كل الألغاز|Alle Aufgaben
mate1|Mat en un coup|Mate in one|مات في نقلة|Matt in einem Zug
mate2|Mat en deux coups|Mate in two|مات في نقلتين|Matt in zwei Zügen
mateTeach|Repérez les cases de fuite du roi. Cherchez un échec que personne ne peut bloquer.|Look for the king’s escape squares. Find a check that cannot be blocked.|ابحث عن خانات هروب الملك، ثم عن كش لا يمكن صده.|Prüfe die Fluchtfelder des Königs. Suche ein Schach, das sich nicht abwehren lässt.
mateGoal|Donnez le coup de grâce.|Deliver checkmate.|نفّذ كش مات.|Setze den König matt.
mateWhy|Le roi est en échec. Il ne peut ni fuir, ni bloquer l’attaque, ni faire prendre la pièce qui donne échec.|The king is in check. There is no escape, no block and no way to capture the attacker.|الملك في كش ولا توجد خانة للهروب، ولا يمكن الحجب أو أخذ القطعة المهاجمة.|Der König steht im Schach. Es gibt kein Fluchtfeld, und der Angriff lässt sich weder blocken noch durch Schlagen abwehren.
twoTeach|Imaginez toutes les réponses possibles avant de déplacer votre première pièce.|Picture every possible reply before moving your first piece.|تخيّل كل رد ممكن قبل تحريك أول قطعة.|Stelle dir vor deinem ersten Zug alle möglichen Antworten vor.
twoGoal|Forcez le mat en deux coups.|Force mate in two moves.|افرض المات في نقلتين.|Erzwinge Matt in zwei Zügen.
daily|Défi du jour|Daily challenge|تحدي اليوم|Tagesaufgabe
practice|S’entraîner|Practice|تدرّب|Üben
blackmove|Aux noirs de jouer|Black to move|دور الأسود|Schwarz am Zug
whitemove|Aux blancs de jouer|White to move|دور الأبيض|Weiß am Zug
`.trim().split('\n').map(line=>{const [k,...txt]=line.split('|');return [k,txt]}))
words.illegal=['Ce coup est impossible.','That move is illegal.','هذه النقلة غير قانونية.','Dieser Zug ist nicht erlaubt.']
words.blocked=['Cette pièce ne peut pas bouger. Essayez une autre pièce.','This piece cannot move. Try another piece.','لا يمكن تحريك هذه القطعة. اختر قطعة أخرى.','Diese Figur kann nicht ziehen. Wähle eine andere Figur.']
words.previewMode=['Quittez Brain Mode pour jouer.','Exit Brain Mode to play.','اخرج من Brain Mode للعب.','Verlasse den Brain Mode zum Spielen.']
words.drill=['Retrouver le mat','Find the checkmate','اعثر على المات','Das Matt finden']
words.drillPrompt=['Voici votre partie, un coup avant la fin. Trouvez le mat, même si vous jouiez dans le camp adverse.','This is your game one move before the end. Find the mate, even if you were on the other side.','هذه مباراتك قبل النقلة الأخيرة. اعثر على المات حتى لو كنت تلعب بالطرف الآخر.','Deine Partie, einen Zug vor Schluss. Finde das Matt, auch wenn du die andere Seite gespielt hast.']
words.escape=['Le roi est en échec, mais il reste une défense.','That gives check, but the opponent still has a defense.','هذه نقلة كش، لكن لا يزال لدى الخصم دفاع.','Das ist Schach, aber es gibt noch eine Verteidigung.']
words.needCheck=['Le roi adverse doit être en échec pour qu’il y ait mat.','For checkmate, the opposing king must be in check.','يجب تهديد ملك الخصم أولًا حتى يتحقق المات.','Für ein Matt muss der gegnerische König im Schach stehen.']
words.staleTry=['Pat ! Le roi adverse n’est pas en échec et son camp n’a aucun coup légal.','Stalemate! The opposing king is safe and its side has no legal move.','تعادل بالخنق! ملك الخصم ليس في كش وليس لدى الخصم أي نقلة قانونية.','Patt! Der gegnerische König steht nicht im Schach und die Gegenseite hat keinen legalen Zug.']
words.drawTry=['Il ne reste plus assez de matériel pour mater.','There is no longer enough material to checkmate.','لم تعد هناك قطع كافية لتحقيق المات.','Es bleibt nicht genug Material zum Mattsetzen.']
words.basics=['Règles de base','How to play','كيف تلعب','Spielregeln']
words.rules=[
 'Les blancs commencent. Chaque joueur joue un coup à tour de rôle. Pour gagner, mettez le roi adverse en échec sans lui laisser de défense. C’est le mat.',
 'White starts, then players take turns. Win by attacking the other king so that no legal move can save it. That’s checkmate.',
 'يبدأ الأبيض ثم يتناوب اللاعبان على اللعب. للفوز، هدّد ملك الخصم بحيث لا يستطيع إنقاذه بأي نقلة قانونية. هذا هو الكش مات.',
 'Weiß beginnt, dann ziehen beide Seiten abwechselnd. Greife den gegnerischen König so an, dass ihn kein legaler Zug retten kann. Das ist Schachmatt.'
]
words.tryPiece=['Choisissez une pièce pour voir ses coups.','Pick a piece to see its moves.','اختر قطعة لترى نقلاتها.','Wähle eine Figur, um ihre Züge zu sehen.']
words.controls=[
 'Sélectionnez une pièce, puis sa case d’arrivée. Un point indique une case libre et un cercle une capture possible.',
 'Select a piece, then its destination. A dot marks an empty square you can move to. A ring means you can capture there.',
 'اختر قطعة ثم خانة الوصول. تشير النقطة إلى خانة فارغة يمكنك الانتقال إليها، وتشير الحلقة إلى إمكانية أخذ قطعة.',
 'Wähle eine Figur, dann das Zielfeld. Punkte zeigen freie Zielfelder. Ringe markieren Figuren, die du schlagen kannst.'
]
words.notation=['Lire les coups','Reading the moves','قراءة النقلات','Züge lesen']
words.notationText=[
 'Dans l’historique, les lettres anglaises désignent les pièces. Un pion se note sans lettre. Nf3 amène un cavalier en f3. Le signe × (x) indique une prise, + un échec, # un mat et O-O le petit roque.',
 'Move history uses English initials. Pawns have no initial. Nf3 moves a knight to f3. An x means capture, + means check, # means checkmate, and O-O means kingside castling.',
 'يُكتب سجل النقلات بحروف إنجليزية، ولا يُكتب حرف للبيدق. تعني Nf3 انتقال الحصان إلى f3. الرمز x للأخذ، و+ للكش، و# للمات، وO-O للتبييت القصير.',
 'Die Zugliste nutzt englische Kürzel. Bauern haben kein Kürzel. Nf3 bedeutet Springer nach f3. Ein x steht für Schlagen, + für Schach, # für Schachmatt und O-O für die kurze Rochade.'
]
words.pawnGuide=[
 'Un pion avance d’une case, ou de deux depuis sa case de départ si le chemin est libre. Il prend en diagonale vers l’avant.',
 'A pawn moves one square forward, or two from its starting square if both are empty. It captures diagonally forward.',
 'يتقدم البيدق خانة واحدة، أو خانتين من موقع البداية إذا كانتا فارغتين. ويأخذ قطريًا إلى الأمام.',
 'Der Bauer zieht ein Feld vorwärts, vom Startfeld auch zwei, wenn beide frei sind. Er schlägt schräg nach vorn.'
]
words.fromHere=['Jouer cette position','Play this position','العب من هذه الوضعية','Stellung spielen']
words.reviewCourse=['Retour au cours','Back to lesson','العودة للدرس','Zur Lektion']
