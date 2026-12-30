const languages={fr:"Français",en:"English",ar:"العربية",de:"Deutsch"};
const words={fr:{},en:{},ar:{},de:{}};
const rows=`
project|Mes projets|My projects|مشاريعي|Meine Projekte
architecture|Architecture|Architecture|المعمارية|Architektur
saved|Enregistré ici|Saved locally|محفوظ محلياً|Lokal gespeichert
offline|Session temporaire|Temporary session|جلسة مؤقتة|Temporäre Sitzung
test|Tester le parcours|Test the flow|جرّب النموذج|Ablauf testen
brand|Identité de marque|Brand identity|هوية العلامة|Markenidentität
activity|Activité|Business|النشاط|Branche
config|Configurateur|Configurator|الإعدادات|Konfigurator
features|Sélection des fonctionnalités|Choose features|اختر الخصائص|Funktionen auswählen
add|Ajouter un module|Add module|إضافة وحدة|Modul hinzufügen
modules|Modules|Modules|الوحدات|Module
book|Rendez-vous|Appointments|المواعيد|Termine
quote|Devis & factures|Quotes & invoices|العروض والفواتير|Angebote & Rechnungen
notify|Notifications|Notifications|الإشعارات|Mitteilungen
admin|Administration|Administration|الإدارة|Verwaltung
stock|Gestion du stock|Inventory|المخزون|Lagerbestand
review|Avis clients|Customer reviews|تقييمات العملاء|Bewertungen
loyal|Fidélité|Loyalty|الولاء|Treuepunkte
support|Messagerie|Messages|الرسائل|Nachrichten
web|Site web|Website|الموقع|Website
app|App client|Customer app|تطبيق العميل|Kunden-App
desk|Gestion|Dashboard|لوحة الإدارة|Dashboard
linked|Interfaces reliées|Linked interfaces|واجهات متصلة|Verbundene Ansichten
active|Modules actifs|Active modules|وحدات نشطة|Aktive Module
estimate|Estimation indicative|Estimated effort|الجهد التقديري|Geschätzter Aufwand
days|jours|days|يوم|Tage
plan|Voir le plan technique|View technical plan|الخطة التقنية|Technikplan ansehen
gallery|Supports de marque|Brand gallery|معرض الهوية|Markengalerie
edit|Modifier|Edit|تعديل|Bearbeiten
name|Nom de la marque|Brand name|اسم العلامة|Markenname
title|Accroche|Headline|العنوان|Überschrift
location|Ville et pays|City and country|المدينة والدولة|Stadt und Land
sector|Secteur|Industry|القطاع|Branche
service|Service principal|Main service|الخدمة الرئيسية|Hauptleistung
contact|Contact|Contact|التواصل|Kontakt
create|Nouveau projet|New project|مشروع جديد|Neues Projekt
import|Importer un projet|Import project|استيراد مشروع|Projekt importieren
export|Exporter le projet|Export project|تصدير المشروع|Projekt exportieren
exportDemo|Télécharger le prototype|Download prototype|تنزيل النموذج|Prototyp herunterladen
clear|Réinitialiser la démo|Reset demo|إعادة ضبط التجربة|Demo zurücksetzen
local|Les projets restent dans ce navigateur. Exportez un fichier JSON pour garder une copie.|Projects stay in this browser. Export a JSON file to keep a backup.|تبقى المشاريع في هذا المتصفح. صدّر ملف JSON للاحتفاظ بنسخة.|Projekte bleiben in diesem Browser. Für ein Backup eine JSON-Datei exportieren.
remove|Supprimer ce projet ?|Delete this project?|هل تريد حذف المشروع؟|Projekt löschen?
delete|Supprimer|Delete|حذف|Löschen
cancel|Annuler|Cancel|إلغاء|Abbrechen
apply|Appliquer|Apply|تطبيق|Übernehmen
upload|Importer un logo|Upload logo|تحميل شعار|Logo hochladen
auto|Monogramme|Monogram|حروف العلامة|Monogramm
logo|Symbole|Symbol|الرمز|Symbol
palette|Palette|Palette|الألوان|Farbpalette
main|Principal|Primary|أساسي|Primär
accent|Accent|Accent|إبراز|Akzent
soft|Clair|Tint|فاتح|Hell
paper|Fond|Background|خلفية|Hintergrund
close|Fermer|Close|إغلاق|Schließen
lang|Langue|Language|اللغة|Sprache
pointer|Sélection et déplacement|Select and move|تحديد وتحريك|Auswählen und bewegen
reset|Recentrer le circuit|Reset layout|استعادة الترتيب|Ansicht zurücksetzen
zoom|Ajuster à l’écran|Fit to screen|ملاءمة الشاشة|Ansicht einpassen
more|Agrandir|Zoom in|تكبير|Vergrößern
less|Réduire|Zoom out|تصغير|Verkleinern
invalid|Fichier invalide ou trop volumineux.|File is invalid or too large.|ملف غير صالح أو كبير جداً.|Datei ungültig oder zu groß.
temp|Stockage indisponible. Exportez votre projet.|Storage unavailable. Export your project.|التخزين غير متاح. صدّر مشروعك.|Speicher nicht verfügbar. Projekt exportieren.
disabled|Activer la gestion|Enable dashboard|تفعيل الإدارة|Dashboard aktivieren
preview|Prototype interactif|Interactive prototype|نموذج تفاعلي|Interaktiver Prototyp
simulation|Démonstration locale · Aucune donnée envoyée|Local demo · No data sent|تجربة محلية · لا يتم إرسال البيانات|Lokale Demo · Kein Datenversand
home|Accueil|Home|الرئيسية|Startseite
services|Services|Services|الخدمات|Leistungen
hello|Bonjour|Welcome|مرحباً|Willkommen
bookNow|Prendre rendez-vous|Book a visit|احجز موعداً|Termin buchen
quoteNow|Demander un devis|Request a quote|طلب عرض سعر|Angebot anfragen
request|Envoyer|Send|إرسال|Senden
customer|Client|Customer|العميل|Kunde
date|Date|Date|التاريخ|Datum
time|Heure|Time|الوقت|Uhrzeit
message|Message|Message|رسالة|Nachricht
rating|Note|Rating|التقييم|Bewertung
points|Points|Points|النقاط|Punkte
earn|Gagnez 10 points par demande confirmée.|Earn 10 points per confirmed request.|احصل على 10 نقاط عند تأكيد كل طلب.|10 Punkte pro bestätigter Anfrage.
status|Statut|Status|الحالة|Status
pending|En attente|Pending|قيد الانتظار|Ausstehend
confirmed|Confirmé|Confirmed|مؤكد|Bestätigt
confirm|Confirmer|Confirm|تأكيد|Bestätigen
invoice|Facture|Invoice|فاتورة|Rechnung
issue|Créer la facture|Create invoice|إنشاء فاتورة|Rechnung erstellen
amount|Montant|Amount|المبلغ|Betrag
done|Demande enregistrée|Request recorded|تم تسجيل الطلب|Anfrage gespeichert
back|Retour|Back|رجوع|Zurück
recent|Activité récente|Recent activity|آخر الأنشطة|Letzte Aktivitäten
empty|Aucune activité pour le moment.|No activity yet.|لا يوجد نشاط بعد.|Noch keine Aktivität.
units|Unités|Units|وحدات|Einheiten
available|Disponible|Available|متاح|Verfügbar
van|Véhicule|Vehicle|سيارة|Fahrzeug
sign|Enseigne|Storefront|الواجهة|Ladenschild
uniform|Polo|Polo shirt|قميص العمل|Poloshirt
card|Carte de visite|Business card|بطاقة العمل|Visitenkarte
print|Imprimer / PDF|Print / PDF|طباعة / PDF|Drucken / PDF
road|Feuille de route|Roadmap|خارطة الطريق|Projektplan
database|Modèle de données|Data model|نموذج البيانات|Datenmodell
base|Identité et cadrage|Brand and scope|الهوية والنطاق|Marke und Umfang
build|Interfaces|Interfaces|الواجهات|Oberflächen
logic|Fonctionnalités|Features|الخصائص|Funktionen
qa|Tests et livraison|Testing and handover|الاختبار والتسليم|Tests und Übergabe
calc|Jours de travail pour une personne. Ajustez les durées par poste. Hors hébergement et services externes.|Working days for one person. Adjust each task below. Hosting and third-party services excluded.|أيام عمل لشخص واحد. يمكنك تعديل مدة كل مهمة. لا تشمل الاستضافة والخدمات الخارجية.|Arbeitstage für eine Person. Dauer pro Aufgabe anpassbar. Ohne Hosting und externe Dienste.
sample|Données d’exemple|Sample data|بيانات تجريبية|Beispieldaten
newname|Votre entreprise|Your business|شركتك|Ihr Unternehmen
default|Automatique selon la langue|Automatic by language|تلقائي حسب اللغة|Automatisch nach Sprache
homeBiz|Services à domicile|Home services|خدمات منزلية|Haushaltsdienste
hvac|Chauffage & climatisation|Heating & cooling|تدفئة وتكييف|Heizung & Klima
comfort|Le confort, en toute saison.|Comfort in every season.|راحة في كل الفصول.|Komfort zu jeder Jahreszeit.
autoBiz|Automobile|Automotive|السيارات|Auto
cars|Location de voitures|Car rental|تأجير السيارات|Autovermietung
drive|Partez à votre rythme.|Drive at your own pace.|انطلق على طريقتك.|Unterwegs im eigenen Tempo.
foodBiz|Restauration|Restaurant|المطاعم|Restaurant
table|Réservation de table|Table reservation|حجز طاولة|Tischreservierung
dine|Une table vous attend.|Your table is waiting.|طاولتك بانتظارك.|Ihr Tisch wartet.
studioBiz|Studio créatif|Creative studio|استوديو إبداعي|Kreativstudio
design|Design de marque|Brand design|تصميم الهوية|Markendesign
createTitle|Donnons vie à vos idées.|Bring your ideas to life.|لنحوّل أفكارك إلى واقع.|Ideen werden lebendig.
otherBiz|Autre activité|Other business|نشاط آخر|Andere Branche
consult|Conseil|Consulting|استشارة|Beratung
general|Parlons de votre projet.|Let’s discuss your project.|لنتحدث عن مشروعك.|Besprechen wir Ihr Projekt.
city|Marrakech, Maroc|Marrakesh, Morocco|مراكش، المغرب|Marrakesch, Marokko
`;
for(const row of rows.trim().split('\n')){
 const [id,...s]=row.split('|'); if(s.length!==4)throw Error(id)
 Object.keys(words).forEach((l,j)=>words[l][id]=s[j])
}
const sectors={homeBiz:['hvac','comfort'],autoBiz:['cars','drive'],foodBiz:['table','dine'],studioBiz:['design','createTitle'],otherBiz:['consult','general']};
const modules={book:'cal',quote:'invoice',notify:'bell',admin:'grid',stock:'box',review:'spark',loyal:'layers',support:'chat'};
const costs={base:1,web:2,app:3,book:2,quote:2,notify:1,admin:2,stock:2,review:1,loyal:2,support:2,qa:1};
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const iconSVG=(p,sun)=>p.logo|| (p.sun?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sun.replaceAll('#092C45',p.colors[0]).replaceAll('#007F83',p.colors[1])):'');
function describe(p,t){let cat=sectors[p.sector];return {...p,title:p.title||t[cat[1]],service:p.service||t[cat[0]],location:p.location||(p.sun?t.city:''),initial:[...p.name][0]?.toUpperCase()||'F'}}

