'use strict';
const languages = ['en','fr','ar','de'];
const languageNames = ['English','Français','العربية','Deutsch'];
const lexicon = {};
for (const row of `
sim|Simulation|Simulation|محاكاة|Simulation
title|Firewall simulator|Simulateur de pare-feu|محاكي جدار الحماية|Firewall-Simulator
sHome|Home|Accueil|الرئيسية|Start
sTopo|Map|Carte|الشبكة|Netz
sFlow|Flow|Flux|التدفق|Daten
sAlerts|Alerts|Alertes|التنبيهات|Alarme
sRules|Rules|Règles|القواعد|Regeln
sLogs|Log|Journal|السجل|Log
peak|Peak per interval|Pic par intervalle|الذروة لكل فترة|Spitze je Intervall
home|Overview|Vue générale|نظرة عامة|Übersicht
overview|Network overview|Vue du réseau|نظرة عامة على الشبكة|Netzwerkübersicht
topo|Topology|Topologie|مخطط الشبكة|Topologie
network|Network topology|Topologie du réseau|مخطط الشبكة|Netzwerktopologie
flow|Traffic flow|Flux réseau|تدفق البيانات|Datenfluss
alerts|Alert inbox|Alertes|صندوق التنبيهات|Warnmeldungen
rules|Firewall rules|Règles du pare-feu|قواعد جدار الحماية|Firewall-Regeln
logs|Event log|Journal des événements|سجل الأحداث|Ereignisprotokoll
about|Simulator settings|Réglages du simulateur|إعدادات المحاكي|Simulatoreinstellungen
language|Language|Langue|اللغة|Sprache
light|Light theme|Thème clair|المظهر الفاتح|Helles Design
dark|Dark theme|Thème sombre|المظهر الداكن|Dunkles Design
pause|Pause simulation|Suspendre la simulation|إيقاف المحاكاة مؤقتًا|Simulation pausieren
play|Resume simulation|Reprendre la simulation|متابعة المحاكاة|Simulation fortsetzen
paused|Paused|En pause|متوقفة مؤقتًا|Pausiert
test|Test traffic|Tester un flux|اختبار اتصال|Verkehr testen
testTitle|Simulate a connection|Simuler une connexion|محاكاة اتصال|Verbindung simulieren
run|Send simulation|Lancer le test|تشغيل الاختبار|Test starten
again|Test again|Refaire le test|إعادة الاختبار|Erneut testen
local|All traffic is fictional. Tests stay in this browser and never change your computer’s firewall.|Le trafic est fictif. Les tests restent dans ce navigateur et ne modifient jamais votre pare-feu.|كل البيانات افتراضية. تبقى الاختبارات داخل المتصفح ولا تغيّر جدار حماية جهازك.|Alle Daten sind simuliert. Tests bleiben im Browser und verändern die Firewall des Geräts nicht.
active|Firewall active|Pare-feu actif|جدار الحماية نشط|Firewall aktiv
day|Last 24 hours|Dernières 24 h|آخر ٢٤ ساعة|Letzte 24 Stunden
hour|Last hour|Dernière heure|آخر ساعة|Letzte Stunde
globe|Globe|Globe|الكرة الأرضية|Globus
stats|Analytics|Statistiques|الإحصاءات|Statistik
plus|Zoom in|Agrandir|تكبير|Vergrößern
minus|Zoom out|Réduire|تصغير|Verkleinern
fit|Reset zoom|Réinitialiser le zoom|إعادة الحجم|Zoom zurücksetzen
allow|Allow|Autoriser|سماح|Zulassen
deny|Block|Bloquer|حظر|Blockieren
ok|Allowed|Autorisé|مسموح|Zugelassen
blocked|Blocked|Bloqué|محظور|Blockiert
events|Event stream|Événements en direct|آخر الأحداث|Ereignisstream
all|All events|Tous|كل الأحداث|Alle
warnings|Alerts|Alertes|التنبيهات|Alarme
system|System|Système|النظام|System
view|View all events|Voir le journal|عرض كل الأحداث|Alle Ereignisse
connections|Connections|Connexions|الاتصالات|Verbindungen
devices|Devices|Appareils|الأجهزة|Geräte
pending|Open alerts|Alertes ouvertes|تنبيهات مفتوحة|Offene Alarme
volume|Connection volume|Volume des connexions|حجم الاتصالات|Verbindungsvolumen
mix|Traffic by service|Trafic par service|البيانات حسب الخدمة|Verkehr je Dienst
guest|Guest Wi-Fi|Wi-Fi invité|شبكة الضيوف|Gäste-WLAN
office|Workstations|Postes de travail|محطات العمل|Arbeitsplätze
servers|Servers|Serveurs|الخوادم|Server
cloud|Cloud services|Services cloud|خدمات سحابية|Cloud-Dienste
studio|Design studio|Studio graphique|استوديو التصميم|Designstudio
smart|Smart devices|Objets connectés|أجهزة ذكية|Smartgeräte
gateway|AEGIS Gateway|Passerelle AEGIS|بوابة AEGIS|AEGIS Gateway
hq|Marrakech HQ|Siège Marrakech|مقر مراكش|Zentrale Marrakesch
activeRules|Active rules|Règles actives|قواعد نشطة|Aktive Regeln
details|Details|Détails|التفاصيل|Details
inspect|Inspect device|Voir l’appareil|فحص الجهاز|Gerät prüfen
device|Device|Appareil|الجهاز|Gerät
zone|Zone|Zone|المجموعة|Zone
source|Source|Source|المصدر|Quelle
sources|Sources|Sources|المصادر|Quellen
target|Destination|Destination|الوجهة|Ziel
service|Service|Service|الخدمة|Dienst
decisions|Decisions|Décisions|القرارات|Entscheidungen
decision|Decision|Décision|القرار|Entscheidung
schematic|Schematic view|Schéma de principe|رسم توضيحي|Schematische Ansicht
rulesHint|Rules run from top to bottom. The first match decides. Unmatched connections are allowed.|La première règle correspondante s’applique, de haut en bas. Sans correspondance, la connexion est autorisée.|تُطبّق أول قاعدة مطابقة من الأعلى إلى الأسفل. يسمح بالاتصال عند غياب التطابق.|Die erste passende Regel von oben entscheidet. Ohne Treffer wird die Verbindung zugelassen.
add|New rule|Nouvelle règle|قاعدة جديدة|Neue Regel
edit|Edit rule|Modifier la règle|تعديل القاعدة|Regel bearbeiten
save|Save rule|Enregistrer|حفظ القاعدة|Speichern
remove|Delete rule|Supprimer la règle|حذف القاعدة|Regel löschen
removeQ|Delete this simulation rule?|Supprimer cette règle de simulation ?|هل تريد حذف قاعدة المحاكاة هذه؟|Diese Simulationsregel löschen?
up|Move up|Monter|رفع الأولوية|Nach oben
down|Move down|Descendre|خفض الأولوية|Nach unten
enable|Enable|Activer|تفعيل|Aktivieren
disable|Disable|Désactiver|تعطيل|Deaktivieren
any|Any|Tous|الكل|Alle
rule|Rule|Règle|القاعدة|Regel
match|Matched rule|Règle appliquée|القاعدة المطابقة|Passende Regel
default|Default policy|Politique par défaut|السياسة الافتراضية|Standardrichtlinie
priority|Priority|Priorité|الأولوية|Priorität
newFirst|New rules go to the top of the list.|La nouvelle règle sera placée en tête de liste.|تضاف القاعدة الجديدة إلى أعلى القائمة.|Neue Regeln stehen an erster Stelle.
blockDevice|Block this device|Bloquer cet appareil|حظر هذا الجهاز|Gerät sperren
status|Status|État|الحالة|Status
event|Event|Événement|الحدث|Ereignis
time|Time|Heure|الوقت|Uhrzeit
severity|Severity|Gravité|الخطورة|Schweregrad
open|Open|Ouvertes|مفتوحة|Offen
review|In review|En cours|قيد المراجعة|In Prüfung
done|Resolved|Résolues|تم حلها|Erledigt
allStatus|All|Toutes|الكل|Alle
high|High|Haute|عالية|Hoch
medium|Medium|Moyenne|متوسطة|Mittel
low|Low|Faible|منخفضة|Niedrig
start|Start review|Examiner|بدء المراجعة|Prüfung starten
resolve|Resolve|Résoudre|حل التنبيه|Erledigen
reopen|Reopen|Rouvrir|إعادة فتح|Wieder öffnen
alertsGraph|Blocked connections|Connexions bloquées|الاتصالات المحظورة|Blockierte Verbindungen
login|Repeated sign-in attempts|Tentatives de connexion|محاولات دخول متكررة|Mehrere Anmeldeversuche
burst|Unusual traffic volume|Trafic inhabituel|حجم بيانات غير معتاد|Ungewöhnliches Volumen
join|New device detected|Nouvel appareil détecté|اكتشاف جهاز جديد|Neues Gerät erkannt
loginD|The device recorded 12 unsuccessful sign-ins in two minutes. Review its recent connections.|Douze échecs de connexion en deux minutes. Vérifiez les connexions récentes de cet appareil.|سُجلت ١٢ محاولة دخول فاشلة خلال دقيقتين. راجع اتصالات الجهاز الأخيرة.|Zwölf fehlgeschlagene Anmeldungen in zwei Minuten. Prüfe die letzten Verbindungen des Geräts.
burstD|Traffic rose above the usual volume for this device. Compare its recent connections.|Le trafic dépasse le volume habituel de cet appareil. Comparez ses connexions récentes.|تجاوزت حركة البيانات المعدل المعتاد لهذا الجهاز. قارن اتصالاته الأخيرة.|Das Datenvolumen liegt über dem üblichen Wert. Vergleiche die letzten Verbindungen.
joinD|A new device joined this zone. Check its activity before closing this alert.|Un nouvel appareil a rejoint cette zone. Vérifiez son activité avant de clore cette alerte.|انضم جهاز جديد إلى هذه المجموعة. افحص نشاطه قبل إغلاق التنبيه.|Ein neues Gerät ist der Zone beigetreten. Prüfe die Aktivität vor dem Schließen.
denied|Connection blocked|Connexion bloquée|تم حظر الاتصال|Verbindung blockiert
accepted|Connection allowed|Connexion autorisée|تم السماح بالاتصال|Verbindung zugelassen
deniedD|A simulated request matched a blocking rule. Check the recorded decision below.|Une règle a bloqué la requête simulée. La décision figure ci-dessous.|طابق الطلب الافتراضي قاعدة حظر. تحقق من القرار أدناه.|Eine Regel hat die simulierte Anfrage blockiert. Die Entscheidung steht unten.
policy|Rule updated|Règle modifiée|تم تعديل القاعدة|Regel aktualisiert
created|Rule created|Règle ajoutée|تم إنشاء القاعدة|Regel erstellt
deleted|Rule deleted|Règle supprimée|تم حذف القاعدة|Regel gelöscht
changed|Alert updated|Alerte mise à jour|تحديث التنبيه|Alarm aktualisiert
reset|Reset simulation|Réinitialiser la simulation|إعادة ضبط المحاكاة|Simulation zurücksetzen
resetQ|Replace your rules, alerts and events with the original example data?|Remplacer les règles, alertes et événements par les données initiales ?|استبدال القواعد والتنبيهات والأحداث بالبيانات الأصلية؟|Regeln, Alarme und Ereignisse durch die Beispieldaten ersetzen?
help|Choose a device and a service to test the active rules. Blocked tests create an alert. Pause automatic traffic to study one result at a time.|Testez les règles avec un appareil et un service. Un test bloqué crée une alerte. Suspendez le trafic automatique pour étudier chaque résultat.|اختر جهازًا وخدمة لاختبار القواعد. ينشأ تنبيه عند حظر اختبار. أوقف التدفق التلقائي لدراسة كل نتيجة.|Teste Regeln mit einem Gerät und einem Dienst. Blockierte Tests erzeugen einen Alarm. Pausiere den automatischen Verkehr für einzelne Tests.
retention|Local history keeps the latest 3,000 batches and 100 alerts. Each test represents one connection.|Historique local limité à 3 000 lots et 100 alertes. Chaque test représente une connexion.|يحتفظ السجل المحلي بآخر ٣٠٠٠ دفعة و١٠٠ تنبيه. يمثل كل اختبار اتصالًا واحدًا.|Lokal bleiben die letzten 3.000 Gruppen und 100 Alarme. Jeder Test steht für eine Verbindung.
unsaved|Storage unavailable. Changes last until you close this page.|Stockage indisponible. Modifications temporaires.|التخزين غير متاح. التغييرات مؤقتة.|Speicher nicht verfügbar. Änderungen sind temporär.
empty|No matching events|Aucun événement correspondant|لا توجد أحداث مطابقة|Keine passenden Ereignisse
none|No alerts here|Aucune alerte ici|لا توجد تنبيهات هنا|Keine Alarme
cancel|Cancel|Annuler|إلغاء|Abbrechen
close|Close|Fermer|إغلاق|Schließen
next|Next|Suivant|التالي|Weiter
prev|Previous|Précédent|السابق|Zurück
export|Export CSV|Exporter en CSV|تصدير CSV|CSV exportieren
manual|Manual test|Test manuel|اختبار يدوي|Manueller Test
filter|Filter|Filtrer|تصفية|Filtern
back|Back|Retour|رجوع|Zurück
city0|New York|New York|نيويورك|New York
city1|São Paulo|São Paulo|ساو باولو|São Paulo
city2|Dubai|Dubaï|دبي|Dubai
city3|Cape Town|Le Cap|كيب تاون|Kapstadt
city4|Berlin|Berlin|برلين|Berlin
city5|Mexico City|Mexico|مكسيكو|Mexiko-Stadt
city6|Lagos|Lagos|لاغوس|Lagos
city7|Istanbul|Istanbul|إسطنبول|Istanbul
city8|London|Londres|لندن|London
city9|Mumbai|Bombay|مومباي|Mumbai
city10|Caracas|Caracas|كاراكاس|Caracas
city11|Paris|Paris|باريس|Paris
`.trim().split('\n')) {
 const [key,...values]=row.split('|');
 if(values.length!==4)throw Error(key);
 lexicon[key]=values;
}
const t=key=>lexicon[key]?.[languages.indexOf(state.lang)] ?? key;

