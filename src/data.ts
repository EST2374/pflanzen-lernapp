export type Season = "winter" | "sommer";

export interface PlantImage {
  url: string;
  /** Saison des Bildes, aus dem Dateinamen abgeleitet (z. B. "...-winter.jpg", "...-knospe.jpg"). */
  season?: Season;
  blob?: Blob;
  isStatic: boolean;
}

export interface Plant {
  b: string;
  d: string;
  al: string[];
  c: string;
  mk: string;
  vw: string;
  k: string;
  kd: string;
  w: string[];
  wg: string[];
  wgs: string[][];
  images: PlantImage[];
  slug: string;
  /** Prüfungen, in denen die Pflanze vorkommt. Optional manuell überschreibbar über SEASON_OVERRIDE. */
  seasons: Season[];
}

export const normalizeKey = (s: string): string =>
  s.toLowerCase().replace(/[^a-zäöüß]/g, "");

export const tokenizeWords = (s: string): string[] =>
  s
    .toLowerCase()
    .split(/[^a-zäöüß]+/)
    .filter((w) => w && !["x", "subsp", "var", "sect", "in", "sorten"].includes(w));

const D: Record<string, string> = {
  "Laubgehölze": `Acer campestre=Feld-Ahorn;Acer negundo=Eschen-Ahorn;Acer palmatum=Fächer-Ahorn;Acer platanoides=Spitz-Ahorn;Acer pseudoplatanus=Berg-Ahorn;Acer saccharinum=Silber-Ahorn;Acer tataricum subsp. ginnala=Feuer-Ahorn;Aesculus hippocastanum=Gewöhnliche Rosskastanie;Alnus glutinosa=Schwarz-Erle;Amelanchier lamarckii=Kupfer-Felsenbirne;Berberis julianae=Großblütige Berberitze;Berberis thunbergii=Grüne Hecken-Berberitze;Berberis thunbergii 'Atropurpurea'=Rote Hecken-Berberitze;Berberis vulgaris=Gewöhnliche Berberitze;Betula pendula=Hänge-Birke;Buddleja davidii=Sommerflieder;Buxus sempervirens=Europäischer Buchsbaum;Calluna vulgaris=Heidekraut;Caragana arborescens=Gewöhnlicher Erbsenstrauch;Carpinus betulus=Gewöhnliche Hainbuche;Chaenomeles x superba=Scheinquitte;Clematis vitalba=Gewöhnliche Waldrebe;Cornus mas=Kornelkirsche;Corylus avellana=Gewöhnliche Hasel;Corylus colurna=Baum-Hasel;Cotoneaster dammeri=Teppich-Zwergmispel;Cotoneaster horizontalis=Fächer-Zwergmispel;Crataegus monogyna=Eingriffliger Weißdorn;Cytisus scoparius=Edel-Ginster;Daphne mezereum=Gewöhnlicher Seidelbast;Deutzia gracilis=Zierliche Deutzie;Erica carnea=Schnee-Heide;Euonymus alatus=Flügel-Spindelstrauch;Euonymus europaeus=Gewöhnliches Pfaffenhütchen;Euonymus fortunei var. radicans=Kriechender Spindelstrauch;Fagus sylvatica 'Atropunicea'=Blut-Buche;Fallopia baldschuanica=Schling-Flügelknöterich;Forsythia x intermedia=Forsythie;Fraxinus excelsior=Gewöhnliche Esche;Hamamelis japonica=Japanische Zaubernuss;Hamamelis mollis=Chinesische Zaubernuss;Hedera helix=Gewöhnlicher Efeu;Hippophae rhamnoides=Sanddorn;Hydrangea anomala subsp. petiolaris=Kletter-Hortensie;Hypericum calycinum=Großblütiges Johanniskraut;Ilex aquifolium=Gewöhnliche Stechpalme;Jasminum nudiflorum=Gelber Winter-Jasmin;Kerria japonica=Ranunkelstrauch;Laburnum anagyroides=Gewöhnlicher Goldregen;Lavandula angustifolia=Echter Lavendel;Ligustrum ovalifolium=Wintergrüner Liguster;Ligustrum vulgare=Gewöhnlicher Liguster;Lonicera nitida 'Elegant'=Heckenmyrte;Lonicera tatarica=Tatarische Heckenkirsche;Mahonia aquifolium=Gewöhnliche Mahonie;Pachysandra terminalis=Dickmännchen;Parthenocissus quinquefolia=Wilder Wein;Parthenocissus tricuspidata 'Veitchii'=Selbstklimmender Wilder Wein;Platanus x hispanica=Ahornblättrige Platane;Potentilla fruticosa=Fingerstrauch;Prunus cerasifera 'Nigra'=Blut-Pflaume;Prunus laurocerasus=Kirschlorbeer;Prunus serrulata=Japanische Blüten-Kirsche;Pyracantha coccinea=Mittelmeer-Feuerdorn;Quercus petraea=Trauben-Eiche;Quercus robur=Stiel-Eiche;Quercus rubra=Amerikanische Rot-Eiche;Rhododendron catawbiense=Catawba-Rhododendron;Rhododendron molle subsp. japonicum=Japanische Azalee;Rhus typhina=Essigbaum;Ribes sanguineum=Blut-Johannisbeere;Robinia pseudoacacia=Gewöhnliche Robinie;Rosa canina=Hunds-Rose;Rosa multiflora=Vielblütige Rose;Rosa nitida=Glanzblättrige Rose;Rosa rugosa=Kartoffel-Rose;Salix alba 'Tristis'=Trauer-Weide;Salix caprea=Sal-Weide;Sambucus nigra=Schwarzer Holunder;Sorbus aucuparia=Gewöhnliche Eberesche;Spiraea x arguta=Braut-Spierstrauch;Symphoricarpos albus var. laevigatus=Dickichtbildende Schneebeere;Syringa vulgaris=Gewöhnlicher Flieder;Tilia cordata=Winter-Linde;Viburnum opulus 'Roseum'=Gefüllter Schneeball;Vinca major=Gemeines Großes Immergrün;Vinca minor=Kleines Immergrün;Weigela florida=Liebliche Weigelie;Wisteria sinensis=Chinesischer Blauregen`,
  "Nadelgehölze": `Abies concolor=Grau-Tanne;Abies nordmanniana=Nordmanns-Tanne;Cedrus atlantica 'Glauca'=Blaue Atlas-Zeder;Chamaecyparis lawsoniana=Lawsons Scheinzypresse;Chamaecyparis obtusa 'Nana Gracilis'=Zwerg-Muschel-Scheinzypresse;Ginkgo biloba=Ginkgo;Juniperus chinensis=Chinesischer Wacholder;Juniperus communis 'Hibernica'=Irischer Säulen-Wacholder;Larix decidua=Europäische Lärche;Larix kaempferi=Japanische Lärche;Picea abies=Gewöhnliche Fichte;Picea omorika=Serbische Fichte;Pinus mugo=Berg-Kiefer;Pinus nigra subsp. nigra=Österreichische Schwarz-Kiefer;Pinus sylvestris=Gemeine Kiefer;Taxus baccata=Europäische Eibe`,
  "Stauden": `Achillea filipendulina=Gold-Garbe;Ajuga reptans 'Atropurpurea'=Rotlaubiger Kriechender Günsel;Alchemilla mollis=Weicher Frauenmantel;Armeria maritima=Gewöhnliche Grasnelke;Astilbe x arendsii=Garten-Astilbe;Aubrieta x cultorum=Blaukissen;Bergenia cordifolia=Altai-Herzblatt-Bergenie;Bistorta affinis=Teppich-Knöterich;Campanula glomerata=Knäuel-Glockenblume;Cerastium biebersteinii=Silber-Hornkraut;Delphinium in Sorten=Garten-Rittersporn;Dicentra spectabilis=Tränendes Herz;Digitalis purpurea=Roter Fingerhut;Doronicum orientale=Gämswurz;Euphorbia epithymoides=Vielfarbige Wolfsmilch;Geranium macrorrhizum=Felsen-Storchschnabel;Geranium sanguineum=Blutroter Storchschnabel;Hosta in Sorten=Funkie;Iberis sempervirens=Immergrüne Schleifenblume;Iris sibirica=Sibirische Schwertlilie;Iris x germanica=Deutsche Schwertlilie;Omphalodes verna=Frühlings-Nabelnüsschen;Paeonia lactiflora=Chinesische Pfingstrose;Paeonia officinalis=Bauerngarten-Pfingstrose;Papaver orientale=Türkischer Mohn;Phlox subulata=Polster-Phlox;Primula vulgaris=Kissen-Primel;Sedum telephium=Purpur-Fetthenne;Tiarella cordifolia=Herzblättrige Schaumblüte;Waldsteinia ternata=Dreiblättrige Waldsteinie;Yucca filamentosa=Palmlilie`,
  "Farne, Zwiebeln, Wasser": `Asplenium scolopendrium=Hirschzunge;Matteuccia struthiopteris=Europäischer Straußenfarn;Leucojum vernum=Märzenbecher;Schoenoplectus lacustris=Gewöhnliche Teichsimse`,
  "Beet- und Balkonpflanzen": `Ageratum houstonianum=Leberbalsam;Fuchsia in Sorten=Fuchsie;Pelargonium peltatum=Hängende Pelargonie;Pelargonium zonale=Zonal-Pelargonie;Senecio cineraria=Silber-Greiskraut;Viola x wittrockiana=Garten-Stiefmütterchen`,
  "Wildkräuter": `Aegopodium podagraria=Gewöhnlicher Giersch;Plantago lanceolata=Spitz-Wegerich;Plantago major=Breit-Wegerich;Stellaria media=Vogelmiere;Taraxacum sect. Ruderalia=Wiesen-Löwenzahn;Urtica dioica=Große Brennnessel`
};

const G: Record<string, string> = {
  "Asplenium scolopendrium": "Farne",
  "Matteuccia struthiopteris": "Farne",
  "Leucojum vernum": "Zwiebel- und Knollenpflanzen",
  "Schoenoplectus lacustris": "Sumpf- und Wasserpflanzen"
};

const X: Record<string, string> = Object.fromEntries(
  `Alnus glutinosa=Rot-Erle;Berberis julianae=Julianes Berberitze;Berberis thunbergii=Thunbergs Berberitze;Berberis thunbergii 'Atropurpurea'=Blut-Berberitze;Berberis vulgaris=Sauerdorn;Betula pendula=Sand-Birke;Buddleja davidii=Schmetterlingsstrauch;Buxus sempervirens=Gewöhnlicher Buchsbaum;Calluna vulgaris=Besenheide;Carpinus betulus=Weißbuche;Chaenomeles x superba=Zierquitte;Corylus avellana=Haselnussstrauch;Corylus colurna=Türkische Hasel;Cotoneaster dammeri=Kriechmispel;Cytisus scoparius=Besenginster;Daphne mezereum=Kellerhals;Deutzia gracilis=Maiblumenstrauch;Erica carnea=Winter-Heide;Euonymus alatus=Korkspindel;Fallopia baldschuanica=Silberregen;Forsythia x intermedia=Goldglöckchen;Hamamelis mollis=Lichtmess-Zaubernuss;Hypericum calycinum=Immergrünes Johanniskraut;Ilex aquifolium=Hülse;Kerria japonica=Japanisches Goldröschen;Laburnum anagyroides=Bohnenbaum;Ligustrum vulgare=Rainweide;Lonicera nitida 'Elegant'=Immergrüne Heckenkirsche;Pachysandra terminalis=Schattengrün/Japanischer Ysander;Parthenocissus quinquefolia=Gewöhnliche Jungfernrebe;Parthenocissus tricuspidata 'Veitchii'=Dreilappige Jungfernrebe;Platanus x hispanica=Bastard-Platane;Prunus cerasifera 'Nigra'=Purpur-Pflaume;Prunus laurocerasus=Lorbeer-Kirsche;Prunus serrulata=Mahagoni-Kirsche;Quercus petraea=Winter-Eiche;Quercus robur=Sommer-Eiche;Rhus typhina=Hirschkolben-Sumach;Robinia pseudoacacia=Scheinakazie;Rosa rugosa=Apfel-Rose;Salix alba 'Tristis'=Hänge-Weide;Sorbus aucuparia=Vogelbeere;Spiraea x arguta=Schnee-Spierstrauch;Viburnum opulus 'Roseum'=Echter Schneeball;Vinca major=Großblättriges Immergrün;Vinca minor=Kleinblättriges Immergrün;Wisteria sinensis=Chinesische Glycine;Abies concolor=Colorado-Tanne;Abies nordmanniana=Kaukasus-Tanne;Cedrus atlantica 'Glauca'=Blau-Zeder;Ginkgo biloba=Fächertanne/Mädchenhaarbaum;Juniperus communis 'Hibernica'=Heide-Wacholder;Picea abies=Rot-Fichte;Picea omorika=Omorika-Fichte;Pinus mugo=Krummholz-Kiefer;Pinus nigra subsp. nigra=Gewöhnliche Schwarz-Kiefer;Pinus sylvestris=Wald-Kiefer/Föhre;Taxus baccata=Gewöhnliche Eibe;Achillea filipendulina=Gelbe Schafgarbe;Alchemilla mollis=Großblättriger Frauenmantel;Armeria maritima=Strand-Grasnelke;Astilbe x arendsii=Arends Pracht-Spiere;Aubrieta x cultorum=Bastard-Blaukissen;Bergenia cordifolia=Riesensteinbrech;Bistorta affinis=Schnecken-Knöterich;Dicentra spectabilis=Herzblume;Doronicum orientale=Kaukasus-Gämswurz;Euphorbia epithymoides=Bunte-Wolfsmilch;Geranium macrorrhizum=Balkan-Storchschnabel;Iberis sempervirens=Immergrünes Schneekissen;Iris sibirica=Wiesen-Schwertlilie;Omphalodes verna=Frühlings-Gedenkemein;Paeonia lactiflora=Edel-Pfingstrose;Papaver orientale=Stauden-Mohn;Phlox subulata=Moos-Phlox;Primula vulgaris=Stängellose Schlüsselblume;Sedum telephium=Große Fetthenne;Tiarella cordifolia=Wald-Schaumkerze;Waldsteinia ternata=Teppich-Waldsteinie;Yucca filamentosa=Fädige Palmlilie;Asplenium scolopendrium=Hirschzungenfarn;Matteuccia struthiopteris=Trichterfarn;Leucojum vernum=Frühlings-Knotenblume;Schoenoplectus lacustris=Seebinse;Pelargonium peltatum=Efeublättrige Pelargonie;Senecio cineraria=Silberblatt;Aegopodium podagraria=Geißfuß;Plantago major=Großer Wegerich;Stellaria media=Vogel-Sternmiere;Taraxacum sect. Ruderalia=Kuhblume`
    .split(";")
    .map((s) => s.split("="))
);

const M: Record<string, string> = {
  "Laubgehölze": `kleine 5-lappige Blätter, stumpfe Lappen, Korkleisten an Zweigen|gefiederte Blätter (3–7), grünliche bereifte Triebe|5–9 tief geteilte, schmale Lappen, zierlicher Wuchs|spitze Lappen, Milchsaft im Blattstiel, gelbe Herbstfarbe|5 grob gezähnte Lappen, plattig abschuppende Rinde|tief geschlitzte Blätter, Unterseite silbrig-weiß|dreilappig, leuchtend rote Herbstfärbung|gefingerte Blätter, klebrige Knospen, weiße Blütenkerzen|rundlich-verkehrt eiförmige Blätter, kleine Zapfen, Nassstandorte|kupferroter Austrieb, weiße Blüten, blauschwarze Beeren|immergrün, dornig, derbe schmale Blätter|grüne Blätter, einfache Dornen, rote Beeren|rotbraunes Laub, einfache Dornen|dreiteilige Dornen, gelbe Blütentrauben, rote Beeren|weiße Rinde mit schwarzen Rissen, hängende Zweige|unterseits filzig, violette Rispen Juli–Oktober|immergrün, kleine ovale gegenständige Blätter|schuppenförmige Blätter, Blüte August–Oktober|gefiederte Blätter, gelbe Schmetterlingsblüten, Hülsen|gefaltete, doppelt gesägte Blätter, gedrehter Stamm|dornig, rote Blüten im Frühjahr, gelbe Früchte|Kletterer mit gefiederten Blättern, bärtige Fruchtstände|gelbe Blüten vor dem Laub, rote essbare Früchte|rundlich-herzförmige Blätter, Kätzchen im Februar|baumförmig, korkige Rinde, stachelige Fruchthülle|immergrün, kriechend, rote Beeren|fischgrätenartig verzweigt, rote Herbstfärbung|3–7-lappige Blätter, Dornen, rote Früchte mit einem Kern|grüne kantige Triebe, gelbe Blüten im Mai|giftig, rosa Duftblüten vor dem Laub, rote Beeren|Sternhaare, weiße Blüten Mai–Juni, abblätternde Rinde|blüht Dezember–April, nadelförmige Blätter in Quirlen|Korkleisten an den Zweigen, rote Herbstfärbung|vierkantige grüne Zweige, rosa Früchte mit orangem Samenmantel|immergrün, Haftwurzeln, Bodendecker oder Kletterer|dunkelrotes Laub, glatte graue Rinde|starkwüchsiger Schlinger, weiße Rispen im Spätsommer|gelbe Blüten vor dem Laub, gefächertes Mark|gefiederte Blätter, schwarze Knospen, gegenständig|gelbe kräuselige Winterblüten, rundliche Blätter|stark duftende Winterblüten, große Blätter, unterseits filzig|gelappte Blätter, Haftwurzeln, immergrün|schmale silbrige Blätter, Dornen, orange Beeren|Haftwurzeln, weiße Schirmblüten, abblätternde Rinde|große gelbe Blüten mit vielen Staubblättern, halbimmergrün|glänzende dornig gezähnte Blätter, rote Beeren|grüne Zweige, gelbe Blüten Dezember–März|grüne Zweige, goldgelbe Blüten, doppelt gesägte Blätter|dreizählige Blätter, gelbe Blütentrauben, sehr giftig|graugrün, schmal, violette Blüten, aromatischer Duft|halbimmergrün, glänzende ovale Blätter|lanzettliche Blätter, weiße Rispen, schwarze Beeren|winzige immergrüne Blätter, sehr dicht|rosa Blüten im Mai, paarige rote Beeren|immergrün, gefiedert, dornig, gelbe Blüten, blaue Beeren|immergrüner Bodendecker, Blätter in Quirlen, weiße Ähren|fünfzählige Blätter, Ranken ohne Haftscheiben|dreilappige Blätter, Ranken mit Haftscheiben|plattig abschuppende Rinde, Fruchtkugeln, ahornähnliche Blätter|gefiederte Blätter, gelbe Blüten Juni–Oktober|rotes Laub, rosa Blüten im Frühjahr|immergrün, ledrig glänzend, weiße Blütenkerzen|rosa Blüten, Rinde mit waagerechten Bändern|immergrün, dornig, rote bis orange Beeren|Blätter lang gestielt, Früchte ungestielt|Blätter fast ungestielt, Früchte langgestielt|spitze Lappen, rote Herbstfärbung|immergrün, große ledrige Blätter, lila Blüten|sommergrün, orange-gelbe Blüten|gefiederte Blätter, samtige Triebe, rote Fruchtkolben|rosa-rote Blütentrauben im April, dreilappige Blätter|gefiederte Blätter, Nebenblattdornen, weiße Blütentrauben|überhängend, hakige Stacheln, rosa Blüten, Hagebutten|kleine weiße Blütenrispen, fransige Nebenblätter|kleine glänzende Fiederblätter, rosa Blüten, rote Herbstfarbe|runzliges Laub, dicht bestachelt, große rote Hagebutten|hängende Zweige, gelbliche Rinde|breite eiförmige Blätter, gelbe Kätzchen im März|gefiederte Blätter, weißes Mark, weiße Schirmrispen|gefiedert, weiße Doldenrispen, orangerote Beeren|überhängende Zweige, weiße Blütenfülle April–Mai|weiße Beeren, kleine rosa Glocken|herzförmige Blätter, duftende Rispen im Mai|herzförmig, rostbraune Haarbüschel in den Nervenwinkeln|dreilappige Blätter, kugelige gefüllte Blüten ohne Früchte|große Blätter, Rand bewimpert, blaue Blüten|kleine glänzende Blätter, blaue Blüten, Bodendecker|trichterförmige rosa Blüten Mai–Juni, gegenständige Blätter|Linkswinder, gefiederte Blätter, blaue Blütentrauben`,
  "Nadelgehölze": `lange blaugrüne Nadeln, Zitrusduft|dunkle glänzende Nadeln, unten weiße Streifen, Zapfen aufrecht|blaue Nadelbüschel, ausladender Wuchs|überhängende Triebspitzen, flache Zweige|zwergig, muschelförmig gewellte Zweige|fächerförmige Blätter, sommergrün|Schuppen- und Nadelblätter, viele Sorten|schlank säulenförmig, blaugrüne Nadeln|sommergrün, weiche Nadelbüschel|bläuliche Nadeln, Zapfenschuppen zurückgebogen|einzelne spitze vierkantige Nadeln, hängende Zapfen|schmale Krone, flache Nadeln mit weißen Streifen|paarige Nadeln, niederliegender Wuchs|lange paarige Nadeln, dunkle Rinde|gedrehte blaugrüne Paarnadeln, orange Rinde oben|weiche flache Nadeln, rote Samenmäntel, giftig`,
  "Stauden": `flache goldgelbe Schirme, gefiederte Blätter|rotbraunes Laub, Ausläufer, blaue Kerzen|weiche behaarte Blätter, gelbgrüne Blüten|grasartige Polster, rosa Kugelblüten|gefiederte Blätter, Blütenwedel im Sommer|Polster, blauviolette Blüten April–Mai|immergrün, ledrig, rosa Blüten im Frühjahr|Teppich, rosa Kerzen, Herbstfärbung|Blüten in Knäueln, violett|grau behaart, weiße Blüten, Polster|hohe Blütenkerzen, handförmig geteilte Blätter|hängende rosa Herzblüten|zweijährig, purpurne Glocken, giftig|gelbe Korbblüten im April, herzförmige Blätter|gelbgrüne Hochblätter, Milchsaft, Polster|aromatisch duftend, Rhizom, rosa Blüten|tiefrote Blüten, tief geteilte Blätter|breite Blattschmuckstaude, Schatten|immergrün, weiße Blüten, Polster|schmale Blätter, kleine blau-violette Blüten|Schwertblätter, große Blüten, Rhizom oberirdisch|Ausläufer, blaue Vergissmeinnicht-Blüten|gefüllte duftende Blüten, glatte Blätter|tiefrote Blüten, breit gelappte Blätter|große rote Blüten, borstig behaart|Polster, nadelartige Blätter, Blütenmeer|hellgelbe Einzelblüten, runzelige Rosette|dickfleischig, rosa Doldenblüten|herzförmige gelappte Blätter, weiße Blütenähren|dreizählig, gelbe Blüten, Bodendecker|schwertförmige Blätter mit Fäden, weiße Glocken`,
  "Farne, Zwiebeln, Wasser": `ungeteilte zungenförmige Wedel|trichterförmige Wedelrosette|weiße Glocken mit grünem Fleck|runde grüne Halme am Teichufer`,
  "Beet- und Balkonpflanzen": `blauviolette Pölsterchen, pinselartige Blüten|hängende zweifarbige Blüten|efeuartig hängend, glatte Blätter|aufrecht, Blätter mit dunkler Zone|silbrig filzig, gelappt|Gesichtsmuster, große Blüten`,
  "Wildkräuter": `doppelt dreizählige Blätter, Dolden, Ausläufer|lanzettlich, 3–5 Nerven, Blütenähre|breit eiförmig, bogige Nerven|kleine Blätter, einzeilige Haarleiste|gezähnte Rosette, Milchsaft, gelbe Köpfe|Brennhaare, gegenständige Blätter`
};

const V: Record<string, string> = {
  "Laubgehölze": `Heckenpflanze, Stadtbaum, Bienenweide|Parkbaum, schnellwüchsiger Schattenspender|Ziergehölz für Gärten und Kübel|Park- und Straßenbaum, Bienenweide|Park- und Forstbaum, Nutzholz|Park- und Alleebaum|Ziergehölz mit Herbstfärbung|Park- und Biergartenbaum, Bienenweide|Uferbefestigung, Nutzholz, Feuchtstandorte|Ziergehölz, essbare Früchte|immergrüne Hecke, Vogelschutz|Hecke, Zierstrauch|Zierstrauch, Farbakzent in Hecken|Wildhecke, Vogelnährgehölz|Zier- und Pionierbaum|Schmetterlingsweide, Zierstrauch|Hecke, Formschnitt, Beeteinfassung|Heidegarten, Bienenweide, Grabbepflanzung|Hecke, Windschutz|Schnitthecke, Allee, Nutzholz|Ziergehölz, Hecke|Wildkletterpflanze, Insektenweide|Wildobst, Heckenstrauch, Bienenweide|Nusslieferant, Wildhecke, Pollenspender|Straßenbaum, Nüsse|Bodendecker, Böschungsbepflanzung|Bodendecker, Steingarten|Wildhecke, Vogelschutz, Heilpflanze|Zierstrauch, Heidegarten|Ziergehölz, Giftpflanze|Blütenstrauch, Hecke|Winterblüher, Bodendecker, Bienenweide|Zierstrauch mit Herbstfärbung|Wildhecke, Fruchtschmuck, Giftpflanze|Bodendecker, Wandbegrünung|Park- und Solitärbaum|schnelle Fassaden- und Zaunbegrünung|Frühlingsblüher, Blütenhecke|Park- und Forstbaum, Nutzholz|Winterblüher, Ziergehölz|duftender Winterblüher, Ziergehölz|Bodendecker, Fassadenbegrünung, Vogelschutz|Vitaminfrüchte, Wildhecke, Küstenbefestigung|Fassadenbegrünung im Schatten|Bodendecker, Zierstrauch|Hecke, Zweigschmuck, Vogelnährgehölz|Winterblüher, Wandbegrünung|Zierstrauch für Halbschatten|Zierbaum, Giftpflanze|Duftpflanze, Heilpflanze, Bienenweide|Schnitthecke|Wildhecke, Vogelschutz, Bienenweide|Formhecke, Einfassung|Wildhecke, Zierstrauch|Bodendecker, Hecke, Bienenweide|Bodendecker im Schatten|Fassadenbegrünung, Herbstfärbung|selbstklimmende Wandbegrünung|Straßen- und Parkbaum|Zierstrauch, Einfassung|Ziergehölz, Straßenbaum|immergrüne Hecke, Sichtschutz|Zierbaum, Frühjahrsblüher|immergrüne Hecke, Vogelschutz|Park- und Forstbaum, Nutzholz|Park- und Forstbaum, Nutzholz|Park- und Straßenbaum|Blütenstrauch, Schattengarten|Blütenstrauch, Herbstfärbung|Ziergehölz, Herbstfärbung|Blütenstrauch, Bienenweide|Straßenbaum, Nutzholz, Bienenweide|Wildhecke, Hagebutten, Heilpflanze|Wildhecke, Rosenunterlage|Bodendecker, Zierrose|Hecke, Hagebutten, Straßenbegleitgrün|Zierbaum am Wasser|Bienenweide, Pionierbaum|Küche, Heilpflanze, Vogelnährgehölz|Vogelnährgehölz, Zierbaum|Blütenstrauch, Hecke|Hecke, Unterpflanzung|Duft- und Zierstrauch|Park- und Alleebaum, Bienenweide, Heilpflanze|Zierstrauch|Bodendecker, Kübelpflanze|Bodendecker im Schatten|Blütenstrauch|Pergolen- und Fassadenbegrünung`,
  "Nadelgehölze": `Zier- und Parkbaum|Weihnachtsbaum, Parkbaum|Solitärbaum, Parkbaum|Hecke, Sichtschutz|Steingarten, Grabbepflanzung|Zier- und Straßenbaum, Heilpflanze|Ziergehölz, Bodendecker|Akzentpflanze, Grabbepflanzung|Forstbaum, Nutzholz|Forst- und Parkbaum|Forstbaum, Nutzholz, Weihnachtsbaum|Zierbaum für kleine Gärten|Böschung, Steingarten|Park- und Windschutzbaum, Nutzholz|Forstbaum, Nutzholz|Schnitthecke, Formschnitt, Giftpflanze`,
  "Stauden": `Schnitt- und Trockenblume|Bodendecker, Bienenweide|Bodendecker, Heilpflanze|Steingarten, Einfassung|Schattenbeet, Schnittblume|Steingarten, Mauerkrone|Bodendecker, Schattenbeet|Bodendecker, Bienenweide|Schnittblume, Bienenweide|Steingarten, Einfassung|Beetstaude, Schnittblume, Giftpflanze|Schattenbeet, Frühlingsblüher|Bauerngarten, Bienenweide, Giftpflanze|Frühlingsblüher, Schnittblume|Frühjahrsbeet|Bodendecker im Schatten|Steingarten, Bodendecker|Schattenbeet, Blattschmuck|Steingarten, Mauerkrone|Teichrand, Schnittblume|Beetstaude, Schnittblume|Bodendecker im Schatten|Schnittblume, Beetstaude|Bauerngarten, Beetstaude|Beetstaude, Bienenweide|Steingarten, Mauerkrone|Frühlingsblüher, Beeteinfassung|Herbstblüher, Bienenweide|Bodendecker im Schatten|Bodendecker im Schatten|Solitärstaude, Kübelpflanze`,
  "Farne, Zwiebeln, Wasser": `Schattengarten, Mauerfugen|Schattengarten, Wasserrand|Frühlingsblüher, geschützte Art|Teichbepflanzung, Wasserreinigung`,
  "Beet- und Balkonpflanzen": `Beet, Einfassung|Balkon, Kübel, Ampel|Balkon, Blumenkasten|Balkon, Beet|Beet, Blattschmuck|Frühjahrs- und Winterbepflanzung`,
  "Wildkräuter": `Wildgemüse, Unkraut|Heilpflanze, Wildkraut|Heilpflanze, Trittpflanze|Wildgemüse, Unkraut|Wildgemüse, Heilpflanze, Bienenweide|Heilpflanze, Wildgemüse, Pflanzenjauche`
};

export const plants: Plant[] = [];

for (const [c0, s] of Object.entries(D)) {
  s.split(";").forEach((x, ix) => {
    const [b, d] = x.split("=");
    const c = G[b] || c0;
    const al = [d, ...(X[b] || "").split("/").filter(Boolean)];
    plants.push({
      b,
      d,
      al,
      c,
      mk: (M[c0] || "").split("|")[ix] || "",
      vw: (V[c0] || "").split("|")[ix] || "",
      k: normalizeKey(b),
      kd: normalizeKey(d),
      w: tokenizeWords(b),
      wg: tokenizeWords(d),
      wgs: al.map(tokenizeWords),
      images: [],
      seasons: [],
      slug: b
        .replace(/'.*?'/g, "")
        .split(/\s+/)
        .filter((w) => w && w !== "x" && !/\.$/.test(w))
        .slice(0, 2)
        .join("-")
        .toLowerCase(),
    });
  });
}

export function resolveStaticPlantImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const withoutPublic = trimmed
    .replace(/^(\.\.?\/)*public\//, "/")
    .replace(/^\/public\//, "/");
  return withoutPublic.startsWith("/") ? withoutPublic : `/${withoutPublic}`;
}

export function matchImageToPlant(imagePathOrUrl: string, plant: Plant): boolean {
  const normPath = normalizeKey(imagePathOrUrl);
  if (!normPath) return false;

  const slugKey = normalizeKey(plant.slug);
  const botKey = normalizeKey(plant.b);
  const nameKey = normalizeKey(plant.d);

  if (slugKey && normPath.includes(slugKey)) return true;
  if (botKey && normPath.includes(botKey)) return true;
  if (nameKey && normPath.includes(nameKey)) return true;

  const pathTokens = imagePathOrUrl
    .toLowerCase()
    .split(/[^a-zäöüß]+/)
    .filter(Boolean);

  const significantTokens = [...plant.w, ...plant.wg].filter((t) => t.length >= 4);
  if (significantTokens.length >= 2) {
    const hits = significantTokens.filter((tok) => pathTokens.includes(tok));
    if (hits.length >= 2) return true;
  }

  return false;
}

export function attachImageUrlsToPlants(urls: string[], targetPlants: Plant[] = plants): void {
  const normalizedUrls = urls
    .map(resolveStaticPlantImageUrl)
    .filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx);

  for (const plant of targetPlants) {
    const existingUrls = new Set(plant.images.map((img) => resolveStaticPlantImageUrl(img.url)));
    for (const url of normalizedUrls) {
      if (matchImageToPlant(url, plant) && !existingUrls.has(url)) {
        existingUrls.add(url);
        plant.images.push({
          url,
          isStatic: true,
        });
      }
    }
  }
}

const viteMeta = import.meta as unknown as {
  glob?: <T = string>(
    pattern: string | string[],
    options?: { eager?: boolean; query?: string; import?: string }
  ) => Record<string, T>;
};

if (typeof viteMeta.glob === "function") {
  const found = viteMeta.glob<string>(
    [
      "/pflanzen-bilder/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
      "../public/pflanzen-bilder/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
    ],
    { eager: true, query: "?url", import: "default" }
  );
  const discoveredUrls = Object.entries(found).map(([key, val]) =>
    typeof val === "string" && val ? val : key
  );
  attachImageUrlsToPlants(discoveredUrls, plants);
}

