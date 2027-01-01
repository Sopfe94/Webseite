/* Inhalte der Lernpuls-Seiten. Kursiv und in Gold: *so* */
export const SEITEN = [
  ['/lp', 'Übersicht'],
  ['/lp/funktionen', 'Funktionen'],
  ['/lp/screenshots', 'Screenshots'],
  ['/lp/preise', 'Preise'],
  ['/lp/faq', 'FAQ'],
  ['/lp/mission', 'Mission'],
  ['/lp/kontakt', 'Kontakt'],
];

export const kursiv = (t) => t.replace(/\*([^*]+)\*/g, '<em>$1</em>');

/* Funktionen, in der Reihenfolge des Scroll-Films: [Sprungmarke, Nummer im Film, Titel, Text, Pro-Hinweis].
   Wer eine Szene ergänzt, ergänzt auch ihre Sprungmarke in styles/film.css */
export const SZENEN = [
 ['karteikarten',0,'Karteikarten','Gestalte Vorder- und Rückseite mit Text und Bildern, wie du sie brauchst. Deine Karten liegen in Stapeln und Ordnern, und bei jedem Stapel siehst du, wie weit du schon bist.','Mehr Schriftarten, farbig markieren, Bilder freistellen und Karten mit einem PDF verknüpfen.'],
 ['lernen',1,'Lernen und wiederholen','Karte ansehen, umdrehen, ehrlich bewerten. „Gewusst“ schickt sie jedes Mal ein Stück weiter in die Zukunft, „Noch üben“ holt sie bald zurück. So lernst du nur, was heute fällig ist.',''],
 ['tagesziel',10,'Tagesziel und Streak','Leg fest, wie viele Karten du am Tag lernen willst. Mit jeder Karte wächst deine Flamme. Schaffst du dein Ziel, zählt dein Streak einen Tag weiter.',''],
 ['fragen',2,'Auswahlfragen','Schreib eine Frage und die Antworten dazu. Ob Single oder Multiple Choice, erkennt Lernpuls daran, wie viele Antworten du als richtig markierst.',''],
 ['kalender',3,'Kalender und Lernempfehlungen','Trag deine Klausuren, Tests und Referate ein. Steht bald etwas an, erinnert dich die Startseite daran und schlägt dir die passenden Stapel vor.',''],
 ['unterlagen',4,'Unterlagen','Lade PDFs hoch oder fotografiere deine Blätter, Lernpuls macht ein PDF daraus. Im PDF Viewer füllst du PDFs aus, markierst und unterstreichst Texte, zeichnest mit dem Stift, schreibst Notizen dazu und ordnest Seiten.',''],
 ['ordnen',9,'Organisiere deine Unterlagen','Leg für jedes Fach einen eigenen Ordner an, auch mit Unterordnern. So findest du jedes Blatt dort, wo es hingehört.','Ordne nach Quartalen, blende alte einfach aus und lies ganze Ordner offline.'],
 ['assistent',5,'Lern-Assistent','Stell Fragen zu deinen Unterlagen oder lass dir daraus Karteikarten erstellen. Du prüfst jede Karte in der Vorschau und gibst sie erst dann frei. Dafür brauchst du einmalig einen eigenen Schlüssel von einem KI-Anbieter.',''],
 ['klausuren',6,'KI-Klausuren','Die KI schreibt dir aus deinen Karten und Unterlagen eine Klausur. Du bearbeitest sie am Bildschirm oder auf Papier und bekommst deine Note, die Punkte je Frage und eine Rückmeldung.','So viele Klausuren, wie du willst, statt fünf im Monat. Dazu dein eigener Notenschlüssel.'],
 ['gruppen',7,'Netzwerk und Gruppen','Füge Freunde hinzu und schick ihnen einen Stapel als eigene Kopie. Oder gründe eine Gruppe mit Chat: Dort nutzt ihr dieselben Stapel, und ändert jemand eine Karte, sehen es alle. Dein Lernstand bleibt nur deiner.','Beliebig viele eigene Gruppen mit doppelt so viel Platz.'],
 ['duelle',8,'Duelle','Fordere einen Freund heraus, der gerade online ist. Jeder beantwortet eigene Fragen aus den eigenen Fächern. Wer mehr richtig hat, gewinnt, und beide bekommen Münzen.','Zehn statt fünf Duelle mit Münzen am Tag.'],
 ['daten',11,'Deine Daten gehören dir','Deine Karteikarten, dein Lernstand, deine Unterlagen, Klausuren und Chats liegen in deinem eigenen Google Drive. Auf unserem Server liegt nur, was die App zum Laufen braucht oder was ihr gemeinsam nutzt, zum Beispiel dein Konto, Gruppen und Duelle.',''],
];

/* Screenshots: [Bild, Titel] */
export const HANDY = [['start','Startseite'],['editor','Karteikarten Editor'],['lernen','Lernen'],['fragen','Auswahlfrage'],['explorer','Learn Explorer'],['unterlagen','PDF Viewer'],['kalender','Kalender'],['assistent','Lern-Assistent'],['klausur','KI-Klausur'],['gruppe','Gruppe'],['duell','Duell'],['sieg','Siegerehrung']];
export const TABLET = [['start','Startseite'],['editor','Karteikarten Editor'],['explorer','Learn Explorer'],['kalender','Kalender'],['unterlagen','PDF Viewer'],['karten','Lern-Assistent'],['klausur','KI-Klausur'],['gruppe','Gruppe']];

/* Tabelle wie auf der Pro-Seite der App: [Zeichen, Name, ohne Pro, mit Pro] */
export const TARIFE = [['M4 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z M1.500 17a5.500 5.500 0 0 1 11 0M13 4.300a3 3 0 0 1 0 5.400M15 12.300a5.500 5.500 0 0 1 3.500 4.700','Eigene Gruppen','1','unbegrenzt'],
 ['M3 6.500h14v10H3zM5.500 3.500h9M3 11.500h14','Platz je Gruppe','17 MB','34 MB'],
 ['M2.500 10a7.500 7.500 0 1 0 15 0a7.500 7.500 0 1 0 -15 0z M10 6.500v7M7.500 10h5','Duelle mit Münzen','5 am Tag','10 am Tag'],
 ['M5 2.500h7l3.500 3.500v11.500H5zM8 10l1.500 1.500L13 8.500','KI-Klausuren','5 im Monat','unbegrenzt'],
 ['M10 3v9m-3.500-3.500L10 12l3.500-3.500M3.500 16.500h13','Ordner offline','','inklusive'],
 ['M4 16L16 4M3.500 6a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0zM11.500 14a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0z','Eigener Notenschlüssel','','inklusive'],
 ['M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z','Quartale','','inklusive'],
 ['M4 16l1-4L14 3l3 3-9 9zM12 5l3 3','Alle Editor-Werkzeuge','','inklusive']];

export const FRAGEN = [['Ist Lernpuls kostenlos?','Ja. Karteikarten, Kalender, Unterlagen, Netzwerk und Duelle kannst du kostenlos nutzen. Einige Werkzeuge und größere Kontingente gehören zu Lernpuls Pro.'],
 ['Was ist Lernpuls Pro?','Mit Pro bekommst du mehr Werkzeuge im Editor, mehr Platz für Gruppen, Ordner ohne Internet und KI-Klausuren ohne Limit. In der Beta-Phase ist Pro kostenlos, den Zugang schalten wir dir persönlich frei.'],
 ['Auf welchen Geräten läuft Lernpuls?','Lernpuls läuft auf iOS, Android, Tablet und Desktop, direkt im Browser oder als installierte App auf dem Homescreen.'],
 ['Muss ich etwas installieren?','Nein, Lernpuls läuft direkt im Browser. Du kannst die App aber auf deinem Homescreen installieren, dann startet sie wie jede andere App.'],
 ['Werden meine Daten getrackt?','Nein. Lernpuls verwendet keine Tracking-Cookies. Details findest du in der Datenschutzerklärung.'],
 ['Kann ich mit Freunden zusammen lernen?','Ja, im Netzwerk: Freunde hinzufügen, Gruppen gründen, im Chat austauschen und im Duell gegeneinander antreten.']];
