// ../annotate/src/language.ts
function pickLanguage(wanted, speaks) {
  const tag = (wanted || "").replace("_", "-").toLowerCase();
  if (/^zh/.test(tag)) return /hant|tw|hk|mo/.test(tag) ? "zh-Hant" : "zh-Hans";
  if (tag === "pt-br") return "pt-BR";
  const base = tag.split("-")[0];
  if (base === "no" || base === "nn") return "nb";
  if (base === "iw") return "he";
  return speaks(base) ? base : "en";
}

// ../annotate/src/i18n.ts
var KEYS = ["select", "arrow", "line", "box", "ellipse", "pen", "highlight", "text", "step", "redact", "spotlight", "crop", "undo", "redo", "remove", "duplicate", "done", "cancel", "color", "size", "solid", "mosaic", "blur", "filled", "zoomIn", "zoomOut", "fit", "picture", "rotate", "flip", "saveError", "openError"];
var ROWS = {
  en: "Select|Arrow|Line|Box|Ellipse|Pen|Highlight|Text|Step number|Redact|Spotlight|Crop|Undo|Redo|Delete|Duplicate|Done|Cancel|Color|Size|Solid|Mosaic|Blur|Filled|Zoom in|Zoom out|Fit|Picture to mark up|Rotate|Flip|The picture was not saved. Try again.|This picture cannot be opened.",
  ar: "\u062A\u062D\u062F\u064A\u062F|\u0633\u0647\u0645|\u062E\u0637|\u0625\u0637\u0627\u0631|\u0628\u064A\u0636\u0648\u064A|\u0642\u0644\u0645|\u062A\u0645\u064A\u064A\u0632|\u0646\u0635|\u0631\u0642\u0645 \u062E\u0637\u0648\u0629|\u0625\u062E\u0641\u0627\u0621|\u0625\u0628\u0631\u0627\u0632|\u0627\u0642\u062A\u0635\u0627\u0635|\u062A\u0631\u0627\u062C\u0639|\u0625\u0639\u0627\u062F\u0629|\u062D\u0630\u0641|\u062A\u0643\u0631\u0627\u0631|\u062A\u0645|\u0625\u0644\u063A\u0627\u0621|\u0627\u0644\u0644\u0648\u0646|\u0627\u0644\u062D\u062C\u0645|\u0644\u0648\u0646 \u0645\u0648\u062D\u0651\u062F|\u0641\u0633\u064A\u0641\u0633\u0627\u0621|\u062A\u0645\u0648\u064A\u0647|\u0645\u0639\u0628\u0651\u0623|\u062A\u0643\u0628\u064A\u0631|\u062A\u0635\u063A\u064A\u0631|\u0645\u0644\u0627\u0621\u0645\u0629|\u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u0631\u0627\u062F \u0627\u0644\u062A\u0639\u0644\u064A\u0642 \u0639\u0644\u064A\u0647\u0627|\u062A\u062F\u0648\u064A\u0631|\u0642\u0644\u0628 \u0623\u0641\u0642\u064A|\u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0635\u0648\u0631\u0629. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.|\u062A\u0639\u0630\u0651\u0631 \u0641\u062A\u062D \u0647\u0630\u0647 \u0627\u0644\u0635\u0648\u0631\u0629.",
  cs: "V\xFDb\u011Br|\u0160ipka|\u010C\xE1ra|R\xE1me\u010Dek|Elipsa|Pero|Zv\xFDrazn\u011Bn\xED|Text|\u010C\xEDslo kroku|Zakryt\xED|Reflektor|O\u0159\xEDznout|Zp\u011Bt|Znovu|Smazat|Duplikovat|Hotovo|Zru\u0161it|Barva|Velikost|Pln\xE1 barva|Mozaika|Rozost\u0159en\xED|Vypln\u011Bn\xE9|P\u0159ibl\xED\u017Eit|Odd\xE1lit|P\u0159izp\u016Fsobit|Obr\xE1zek k ozna\u010Den\xED|Oto\u010Dit|P\u0159eklopit|Obr\xE1zek se neulo\u017Eil. Zkuste to znovu.|Tento obr\xE1zek nelze otev\u0159\xEDt.",
  da: "V\xE6lg|Pil|Linje|Boks|Ellipse|Pen|Fremh\xE6v|Tekst|Trinnummer|Tild\xE6k|Spotlys|Besk\xE6r|Fortryd|Gentag|Slet|Dupliker|F\xE6rdig|Annuller|Farve|St\xF8rrelse|Ensfarvet|Mosaik|Sl\xF8r|Udfyldt|Zoom ind|Zoom ud|Tilpas|Billede at markere p\xE5|Roter|Spejlvend|Billedet blev ikke gemt. Pr\xF8v igen.|Billedet kan ikke \xE5bnes.",
  de: "Ausw\xE4hlen|Pfeil|Linie|Rahmen|Ellipse|Stift|Hervorheben|Text|Schrittnummer|Schw\xE4rzen|Spotlight|Zuschneiden|Widerrufen|Wiederholen|L\xF6schen|Duplizieren|Fertig|Abbrechen|Farbe|Gr\xF6\xDFe|Einfarbig|Mosaik|Weichzeichnen|Gef\xFCllt|Vergr\xF6\xDFern|Verkleinern|Einpassen|Bild zum Markieren|Drehen|Spiegeln|Das Bild wurde nicht gespeichert. Versuchen Sie es noch einmal.|Dieses Bild l\xE4sst sich nicht \xF6ffnen.",
  es: "Seleccionar|Flecha|L\xEDnea|Recuadro|Elipse|L\xE1piz|Resaltar|Texto|N\xFAmero de paso|Ocultar|Foco|Recortar|Deshacer|Rehacer|Eliminar|Duplicar|Listo|Cancelar|Color|Tama\xF1o|Color s\xF3lido|Mosaico|Difuminar|Relleno|Acercar|Alejar|Ajustar|Imagen para anotar|Girar|Voltear|La imagen no se guard\xF3. Int\xE9ntalo de nuevo.|No se puede abrir esta imagen.",
  fi: "Valinta|Nuoli|Viiva|Laatikko|Ellipsi|Kyn\xE4|Korostus|Teksti|Vaiheen numero|Peit\xE4|Valokeila|Rajaa|Kumoa|Tee uudelleen|Poista|Monista|Valmis|Peruuta|V\xE4ri|Koko|Yksiv\xE4rinen|Mosaiikki|Sumennus|T\xE4ytetty|L\xE4henn\xE4|Loitonna|Sovita|Merkitt\xE4v\xE4 kuva|Kierr\xE4|Peilaa|Kuvaa ei tallennettu. Yrit\xE4 uudelleen.|T\xE4t\xE4 kuvaa ei voi avata.",
  fr: "S\xE9lectionner|Fl\xE8che|Ligne|Cadre|Ellipse|Stylo|Surligner|Texte|Num\xE9ro d\u2019\xE9tape|Caviarder|Projecteur|Recadrer|Annuler l\u2019action|R\xE9tablir|Supprimer|Dupliquer|Termin\xE9|Annuler|Couleur|Taille|Uni|Mosa\xEFque|Flou|Rempli|Zoom avant|Zoom arri\xE8re|Ajuster|Image \xE0 annoter|Faire pivoter|Retourner|L\u2019image n\u2019a pas \xE9t\xE9 enregistr\xE9e. R\xE9essayez.|Impossible d\u2019ouvrir cette image.",
  he: "\u05D1\u05D7\u05D9\u05E8\u05D4|\u05D7\u05E5|\u05E7\u05D5|\u05DE\u05E1\u05D2\u05E8\u05EA|\u05D0\u05DC\u05D9\u05E4\u05E1\u05D4|\u05E2\u05D8|\u05D4\u05D3\u05D2\u05E9\u05D4|\u05D8\u05E7\u05E1\u05D8|\u05DE\u05E1\u05E4\u05E8 \u05E9\u05DC\u05D1|\u05D4\u05E9\u05D7\u05E8\u05D4|\u05D6\u05E8\u05E7\u05D5\u05E8|\u05D7\u05D9\u05EA\u05D5\u05DA|\u05D1\u05D9\u05D8\u05D5\u05DC \u05E4\u05E2\u05D5\u05DC\u05D4|\u05D1\u05D9\u05E6\u05D5\u05E2 \u05D7\u05D5\u05D6\u05E8|\u05DE\u05D7\u05D9\u05E7\u05D4|\u05E9\u05DB\u05E4\u05D5\u05DC|\u05E1\u05D9\u05D5\u05DD|\u05D1\u05D9\u05D8\u05D5\u05DC|\u05E6\u05D1\u05E2|\u05D2\u05D5\u05D3\u05DC|\u05E6\u05D1\u05E2 \u05D0\u05D7\u05D9\u05D3|\u05E4\u05E1\u05D9\u05E4\u05E1|\u05D8\u05E9\u05D8\u05D5\u05E9|\u05DE\u05DC\u05D0|\u05D4\u05D2\u05D3\u05DC\u05D4|\u05D4\u05E7\u05D8\u05E0\u05D4|\u05D4\u05EA\u05D0\u05DE\u05D4|\u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05DC\u05E1\u05D9\u05DE\u05D5\u05DF|\u05E1\u05D9\u05D1\u05D5\u05D1|\u05D4\u05D9\u05E4\u05D5\u05DA|\u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05DC\u05D0 \u05E0\u05E9\u05DE\u05E8\u05D4. \u05E0\u05E1\u05D5 \u05E9\u05D5\u05D1.|\u05D0\u05D9 \u05D0\u05E4\u05E9\u05E8 \u05DC\u05E4\u05EA\u05D5\u05D7 \u05D0\u05EA \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4.",
  hu: "Kijel\xF6l\xE9s|Ny\xEDl|Vonal|Keret|Ellipszis|Toll|Kiemel\xE9s|Sz\xF6veg|L\xE9p\xE9s sz\xE1ma|Eltakar\xE1s|Reflektor|K\xF6r\xFClv\xE1g\xE1s|Visszavon\xE1s|Ism\xE9tl\xE9s|T\xF6rl\xE9s|Megkett\u0151z\xE9s|K\xE9sz|M\xE9gsem|Sz\xEDn|M\xE9ret|Egysz\xEDn\u0171|Mozaik|Elmos\xE1s|Kit\xF6lt\xF6tt|Nagy\xEDt\xE1s|Kicsiny\xEDt\xE9s|Illeszt\xE9s|Megjel\xF6lend\u0151 k\xE9p|Forgat\xE1s|T\xFCkr\xF6z\xE9s|A k\xE9pet nem siker\xFClt menteni. Pr\xF3b\xE1lja \xFAjra.|Ez a k\xE9p nem nyithat\xF3 meg.",
  it: "Seleziona|Freccia|Linea|Riquadro|Ellisse|Penna|Evidenzia|Testo|Numero del passaggio|Oscura|Riflettore|Ritaglia|Annulla azione|Ripristina|Elimina|Duplica|Fine|Annulla|Colore|Dimensione|Tinta unita|Mosaico|Sfocatura|Riempito|Ingrandisci|Riduci|Adatta|Immagine da annotare|Ruota|Rifletti|L\u2019immagine non \xE8 stata salvata. Riprova.|Impossibile aprire l\u2019immagine.",
  ja: "\u9078\u629E|\u77E2\u5370|\u7DDA|\u56DB\u89D2|\u6955\u5186|\u30DA\u30F3|\u30CF\u30A4\u30E9\u30A4\u30C8|\u30C6\u30AD\u30B9\u30C8|\u624B\u9806\u756A\u53F7|\u9ED2\u5857\u308A|\u30B9\u30DD\u30C3\u30C8\u30E9\u30A4\u30C8|\u5207\u308A\u629C\u304D|\u53D6\u308A\u6D88\u3059|\u3084\u308A\u76F4\u3059|\u524A\u9664|\u8907\u88FD|\u5B8C\u4E86|\u30AD\u30E3\u30F3\u30BB\u30EB|\u8272|\u30B5\u30A4\u30BA|\u5857\u308A\u3064\u3076\u3057|\u30E2\u30B6\u30A4\u30AF|\u307C\u304B\u3057|\u4E2D\u3092\u5857\u308B|\u62E1\u5927|\u7E2E\u5C0F|\u5168\u4F53\u3092\u8868\u793A|\u6CE8\u91C8\u3092\u4ED8\u3051\u308B\u753B\u50CF|\u56DE\u8EE2|\u53CD\u8EE2|\u753B\u50CF\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002|\u3053\u306E\u753B\u50CF\u306F\u958B\u3051\u307E\u305B\u3093\u3002",
  ko: "\uC120\uD0DD|\uD654\uC0B4\uD45C|\uC120|\uC0AC\uAC01\uD615|\uD0C0\uC6D0|\uD39C|\uD615\uAD11\uD39C|\uD14D\uC2A4\uD2B8|\uB2E8\uACC4 \uBC88\uD638|\uAC00\uB9AC\uAE30|\uC2A4\uD3EC\uD2B8\uB77C\uC774\uD2B8|\uC790\uB974\uAE30|\uC2E4\uD589 \uCDE8\uC18C|\uB2E4\uC2DC \uC2E4\uD589|\uC0AD\uC81C|\uBCF5\uC81C|\uC644\uB8CC|\uCDE8\uC18C|\uC0C9\uC0C1|\uD06C\uAE30|\uB2E8\uC0C9|\uBAA8\uC790\uC774\uD06C|\uD750\uB9BC|\uCC44\uC6B0\uAE30|\uD655\uB300|\uCD95\uC18C|\uB9DE\uCDA4|\uD45C\uC2DC\uD560 \uC774\uBBF8\uC9C0|\uD68C\uC804|\uC88C\uC6B0 \uBC18\uC804|\uC774\uBBF8\uC9C0\uB97C \uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.|\uC774 \uC774\uBBF8\uC9C0\uB97C \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
  nb: "Marker|Pil|Linje|Boks|Ellipse|Penn|Uthev|Tekst|Trinnummer|Sladd|S\xF8kelys|Beskj\xE6r|Angre|Gj\xF8r om|Slett|Dupliser|Ferdig|Avbryt|Farge|St\xF8rrelse|Ensfarget|Mosaikk|Sl\xF8r|Fylt|Zoom inn|Zoom ut|Tilpass|Bilde \xE5 merke p\xE5|Roter|Speilvend|Bildet ble ikke lagret. Pr\xF8v igjen.|Bildet kan ikke \xE5pnes.",
  nl: "Selecteren|Pijl|Lijn|Kader|Ellips|Pen|Markeren|Tekst|Stapnummer|Afdekken|Spotlight|Bijsnijden|Herstel|Opnieuw|Verwijder|Dupliceer|Gereed|Annuleer|Kleur|Grootte|Effen|Moza\xEFek|Vervagen|Gevuld|Inzoomen|Uitzoomen|Passend|Afbeelding om op te tekenen|Draaien|Spiegelen|De afbeelding is niet opgeslagen. Probeer het opnieuw.|Deze afbeelding kan niet worden geopend.",
  pl: "Zaznaczanie|Strza\u0142ka|Linia|Ramka|Elipsa|Pi\xF3ro|Wyr\xF3\u017Cnienie|Tekst|Numer kroku|Zakrywanie|Reflektor|Przytnij|Cofnij|Przywr\xF3\u0107|Usu\u0144|Powiel|Gotowe|Anuluj|Kolor|Rozmiar|Jednolity|Mozaika|Rozmycie|Wype\u0142nienie|Powi\u0119ksz|Pomniejsz|Dopasuj|Obraz do oznaczenia|Obr\xF3\u0107|Odbij|Obraz nie zosta\u0142 zapisany. Spr\xF3buj ponownie.|Nie mo\u017Cna otworzy\u0107 tego obrazu.",
  "pt-BR": "Selecionar|Seta|Linha|Quadro|Elipse|Caneta|Destacar|Texto|N\xFAmero do passo|Censurar|Holofote|Cortar|Desfazer|Refazer|Apagar|Duplicar|Concluir|Cancelar|Cor|Tamanho|Cor s\xF3lida|Mosaico|Desfoque|Preenchido|Ampliar|Reduzir|Ajustar|Imagem para anotar|Girar|Espelhar|A imagem n\xE3o foi salva. Tente novamente.|N\xE3o foi poss\xEDvel abrir esta imagem.",
  pt: "Selecionar|Seta|Linha|Quadro|Elipse|Caneta|Destacar|Texto|N\xFAmero do passo|Rasurar|Holofote|Recortar|Desfazer|Refazer|Apagar|Duplicar|Concluir|Cancelar|Cor|Tamanho|Cor s\xF3lida|Mosaico|Desfoque|Preenchido|Ampliar|Reduzir|Ajustar|Imagem para anotar|Rodar|Espelhar|A imagem n\xE3o foi guardada. Tente novamente.|N\xE3o \xE9 poss\xEDvel abrir esta imagem.",
  ru: "\u0412\u044B\u0431\u043E\u0440|\u0421\u0442\u0440\u0435\u043B\u043A\u0430|\u041B\u0438\u043D\u0438\u044F|\u0420\u0430\u043C\u043A\u0430|\u042D\u043B\u043B\u0438\u043F\u0441|\u041F\u0435\u0440\u043E|\u0412\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435|\u0422\u0435\u043A\u0441\u0442|\u041D\u043E\u043C\u0435\u0440 \u0448\u0430\u0433\u0430|\u0421\u043A\u0440\u044B\u0442\u044C|\u041F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430|\u041E\u0431\u0440\u0435\u0437\u0430\u0442\u044C|\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435|\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C|\u0423\u0434\u0430\u043B\u0438\u0442\u044C|\u0414\u0443\u0431\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C|\u0413\u043E\u0442\u043E\u0432\u043E|\u041E\u0442\u043C\u0435\u043D\u0430|\u0426\u0432\u0435\u0442|\u0420\u0430\u0437\u043C\u0435\u0440|\u0421\u043F\u043B\u043E\u0448\u043D\u043E\u0439|\u041C\u043E\u0437\u0430\u0438\u043A\u0430|\u0420\u0430\u0437\u043C\u044B\u0442\u0438\u0435|\u0417\u0430\u043B\u0438\u0432\u043A\u0430|\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C|\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C|\u041F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443 \u043E\u043A\u043D\u0430|\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0434\u043B\u044F \u043F\u043E\u043C\u0435\u0442\u043E\u043A|\u041F\u043E\u0432\u0435\u0440\u043D\u0443\u0442\u044C|\u041E\u0442\u0440\u0430\u0437\u0438\u0442\u044C|\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.|\u041D\u0435 \u0443\u0434\u0430\u0451\u0442\u0441\u044F \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435.",
  sv: "Markera|Pil|Linje|Ruta|Ellips|Penna|\xD6verstrykning|Text|Stegnummer|Maskera|Str\xE5lkastare|Besk\xE4r|\xC5ngra|G\xF6r om|Radera|Duplicera|Klar|Avbryt|F\xE4rg|Storlek|Enf\xE4rgad|Mosaik|Osk\xE4rpa|Fylld|Zooma in|Zooma ut|Anpassa|Bild att markera p\xE5|Rotera|Spegelv\xE4nd|Bilden sparades inte. F\xF6rs\xF6k igen.|Det g\xE5r inte att \xF6ppna bilden.",
  tr: "Se\xE7im|Ok|\xC7izgi|Kutu|Elips|Kalem|Vurgu|Metin|Ad\u0131m numaras\u0131|Karartma|Spot \u0131\u015F\u0131\u011F\u0131|K\u0131rp|Geri Al|Yinele|Sil|\xC7o\u011Falt|Bitti|Vazge\xE7|Renk|Boyut|D\xFCz renk|Mozaik|Bulan\u0131kl\u0131k|Dolu|Yak\u0131nla\u015Ft\u0131r|Uzakla\u015Ft\u0131r|S\u0131\u011Fd\u0131r|\u0130\u015Faretlenecek resim|D\xF6nd\xFCr|Yatay \xE7evir|Resim kaydedilemedi. Yeniden deneyin.|Bu resim a\xE7\u0131lam\u0131yor.",
  uk: "\u0412\u0438\u0431\u0456\u0440|\u0421\u0442\u0440\u0456\u043B\u043A\u0430|\u041B\u0456\u043D\u0456\u044F|\u0420\u0430\u043C\u043A\u0430|\u0415\u043B\u0456\u043F\u0441|\u0420\u0443\u0447\u043A\u0430|\u0412\u0438\u0434\u0456\u043B\u0435\u043D\u043D\u044F|\u0422\u0435\u043A\u0441\u0442|\u041D\u043E\u043C\u0435\u0440 \u043A\u0440\u043E\u043A\u0443|\u041F\u0440\u0438\u0445\u043E\u0432\u0430\u0442\u0438|\u041F\u0456\u0434\u0441\u0432\u0456\u0447\u0443\u0432\u0430\u043D\u043D\u044F|\u041E\u0431\u0440\u0456\u0437\u0430\u0442\u0438|\u0412\u0456\u0434\u043C\u0456\u043D\u0438\u0442\u0438 \u0434\u0456\u044E|\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0438|\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438|\u0414\u0443\u0431\u043B\u044E\u0432\u0430\u0442\u0438|\u0413\u043E\u0442\u043E\u0432\u043E|\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438|\u041A\u043E\u043B\u0456\u0440|\u0420\u043E\u0437\u043C\u0456\u0440|\u0421\u0443\u0446\u0456\u043B\u044C\u043D\u0438\u0439|\u041C\u043E\u0437\u0430\u0457\u043A\u0430|\u0420\u043E\u0437\u043C\u0438\u0442\u0442\u044F|\u0417\u0430\u043B\u0438\u0432\u043A\u0430|\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438|\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438|\u0417\u0430 \u0440\u043E\u0437\u043C\u0456\u0440\u043E\u043C \u0432\u0456\u043A\u043D\u0430|\u0417\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F \u0434\u043B\u044F \u043F\u043E\u0437\u043D\u0430\u0447\u043E\u043A|\u041F\u043E\u0432\u0435\u0440\u043D\u0443\u0442\u0438|\u0412\u0456\u0434\u0434\u0437\u0435\u0440\u043A\u0430\u043B\u0438\u0442\u0438|\u0417\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F \u043D\u0435 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437.|\u041D\u0435 \u0432\u0434\u0430\u0454\u0442\u044C\u0441\u044F \u0432\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F.",
  "zh-Hans": "\u9009\u62E9|\u7BAD\u5934|\u7EBF\u6761|\u65B9\u6846|\u692D\u5706|\u753B\u7B14|\u8367\u5149\u7B14|\u6587\u672C|\u6B65\u9AA4\u7F16\u53F7|\u906E\u76D6|\u805A\u5149\u706F|\u88C1\u526A|\u64A4\u9500|\u91CD\u505A|\u5220\u9664|\u590D\u5236\u4E00\u4EFD|\u5B8C\u6210|\u53D6\u6D88|\u989C\u8272|\u5927\u5C0F|\u7EAF\u8272|\u9A6C\u8D5B\u514B|\u6A21\u7CCA|\u586B\u5145|\u653E\u5927|\u7F29\u5C0F|\u9002\u5408\u7A97\u53E3|\u8981\u6807\u6CE8\u7684\u56FE\u7247|\u65CB\u8F6C|\u6C34\u5E73\u7FFB\u8F6C|\u56FE\u7247\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5\u3002|\u65E0\u6CD5\u6253\u5F00\u8FD9\u5F20\u56FE\u7247\u3002",
  "zh-Hant": "\u9078\u53D6|\u7BAD\u982D|\u7DDA\u689D|\u65B9\u6846|\u6A62\u5713\u5F62|\u756B\u7B46|\u87A2\u5149\u7B46|\u6587\u5B57|\u6B65\u9A5F\u7DE8\u865F|\u906E\u84CB|\u805A\u5149\u71C8|\u88C1\u5207|\u9084\u539F|\u91CD\u505A|\u522A\u9664|\u88FD\u4F5C\u8907\u672C|\u5B8C\u6210|\u53D6\u6D88|\u984F\u8272|\u5927\u5C0F|\u7D14\u8272|\u99AC\u8CFD\u514B|\u6A21\u7CCA|\u586B\u6EFF|\u653E\u5927|\u7E2E\u5C0F|\u7B26\u5408\u8996\u7A97|\u8981\u6A19\u8A3B\u7684\u5716\u7247|\u65CB\u8F49|\u6C34\u5E73\u7FFB\u8F49|\u5716\u7247\u672A\u80FD\u5132\u5B58\uFF0C\u8ACB\u91CD\u8A66\u3002|\u7121\u6CD5\u958B\u555F\u9019\u5F35\u5716\u7247\u3002"
};
var languages = Object.keys(ROWS);
var resolveLanguage = (wanted) => pickLanguage(wanted, (language) => language in ROWS);
var isRtl = (language) => language === "ar" || language === "he";
function stringsFor(language, own) {
  const words = ROWS[language].split("|");
  return { ...Object.fromEntries(KEYS.map((key, i) => [key, words[i]])), ...own };
}

// ../annotate/src/icons.ts
var ICONS = {
  select: "M5 3.5l13.5 7.6-5.9 1.7-2.9 5.6z",
  arrow: "M5 19L18 6M9.5 5.5H18.5V14.5",
  line: "M5 19L19 5",
  box: "M6 5h12a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19H6a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 6 5z",
  ellipse: "M12 5.5c5 0 8.5 2.9 8.5 6.5s-3.5 6.5-8.5 6.5-8.5-2.9-8.5-6.5 3.5-6.5 8.5-6.5z",
  pen: "M4.5 19.5l1-4.2L16.6 4.2a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5zM14.5 6.3l3.2 3.2",
  highlight: "M9 14.5L6.5 12 15 3.8l5.2 5.2L12 17.5l-2.5-2.5M9 14.5l-3.5 3.5h5l1.5-1.5M4 21h16",
  text: "M5 7.5V5h14v2.5M12 5v14M9 19h6",
  step: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM10.3 9.2L12.6 8v8",
  redact: "M4 6.5h16M4 17.5h9|!M4 9.8h16v4.4H4z",
  spotlight: "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  crop: "M7 2.5V17h14.5M2.5 7H17v14.5",
  rotate: "M19.2 9A7.6 7.6 0 1 0 19.6 14M19.6 4.6V9.2H15",
  flip: "M12 3.5v2.4M12 9v2.4M12 14.4v2.4M12 19.4v1.1M9 6.5L3.5 17.5H9zM15 6.5L20.5 17.5H15z",
  undo: "M8.5 5L4.5 9l4 4M4.5 9H14a5.5 5.5 0 0 1 0 11h-3",
  redo: "M15.5 5l4 4-4 4M19.5 9H10a5.5 5.5 0 0 0 0 11h3",
  remove: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10 10.5v5.5M14 10.5v5.5",
  duplicate: "M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9",
  filled: "!M6 5h12a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19H6a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 6 5z",
  solid: "!M4 7h16v10H4z",
  mosaic: "!M4 7h4v5H4zM12 7h4v5h-4zM8 12h4v5H8zM16 12h4v5h-4z|M4 7h16v10H4z",
  blur: "M4 8.5c2.7-1.5 5.3 1.5 8 0s5.3 1.5 8 0M4 12c2.7-1.5 5.3 1.5 8 0s5.3 1.5 8 0M4 15.5c2.7-1.5 5.3 1.5 8 0s5.3 1.5 8 0",
  zoomIn: "M12 5.5v13M5.5 12h13",
  zoomOut: "M5.5 12h13"
};
function icon(name) {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const d of ICONS[name].split("|")) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d.replace("!", ""));
    if (d.startsWith("!")) path.setAttribute("class", "solid");
    svg.append(path);
  }
  return svg;
}

// ../annotate/src/license.ts
var readLicense = () => ({ id: "own", plan: "studio", at: "" });
var verifyLicense = async () => readLicense();

// ../annotate/src/redact.ts
var patches = /* @__PURE__ */ new Map();
var mixes = /* @__PURE__ */ new Map();
function mixesOf(id, count) {
  let kept = mixes.get(id);
  if (!kept || kept.length < count) {
    const more = new Uint8Array(Math.max(1024, count * 2));
    for (let i = 0; i < more.length; i += 65536) crypto.getRandomValues(more.subarray(i, i + 65536));
    if (kept) more.set(kept);
    if (mixes.size > 400) mixes.clear();
    mixes.set(id, kept = more);
  }
  return kept;
}
function twoColours(image, area) {
  const small = document.createElement("canvas");
  small.width = Math.min(96, area.w);
  small.height = Math.min(96, area.h);
  const ctx = small.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, small.width, small.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, area.x, area.y, area.w, area.h, 0, 0, small.width, small.height);
  const { data } = ctx.getImageData(0, 0, small.width, small.height), counted = /* @__PURE__ */ new Map();
  for (let i = 0; i < data.length; i += 4) {
    const key = data[i] >> 4 << 8 | data[i + 1] >> 4 << 4 | data[i + 2] >> 4;
    counted.set(key, (counted.get(key) || 0) + 1);
  }
  const common = [...counted].sort((a, b) => b[1] - a[1]).map(([key]) => [(key >> 8) * 17, (key >> 4 & 15) * 17, (key & 15) * 17]), ground = common[0];
  const ink = common.find((color) => color.reduce((sum, v, c) => sum + Math.abs(v - ground[c]), 0) > 150);
  const light = ground[0] + ground[1] + ground[2] > 384;
  return [ground, ink ?? ground.map((v) => Math.min(255, light ? v * 0.8 : v + 50))];
}
function redactionPatch(image, shape, area, unit) {
  const key = `${shape.style},${area.x},${area.y},${area.w},${area.h},${image.width}`, kept = patches.get(shape.id);
  if (kept?.key === key) return kept.canvas;
  const canvas = cover(image, shape.style, area, Math.max(6 * unit, Math.min(26 * unit, Math.min(area.w, area.h) / 3)), shape.id);
  if (patches.size > 200) patches.clear();
  patches.set(shape.id, { key, canvas });
  return canvas;
}
function cover(image, style, area, cell, id) {
  const cols = Math.max(2, Math.round(area.w / cell)), rows = Math.max(2, Math.round(area.h / cell));
  const [ground, ink] = twoColours(image, area), mix = mixesOf(id, cols * rows);
  let canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  let ctx = canvas.getContext("2d");
  const squares = ctx.createImageData(cols, rows);
  for (let i = 0; i < cols * rows; i += 1) {
    const share = mix[i] / 255 * 0.7;
    for (let c = 0; c < 3; c += 1) squares.data[i * 4 + c] = ground[c] + (ink[c] - ground[c]) * share;
    squares.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(squares, 0, 0);
  if (style === "blur") while (canvas.width < area.w && canvas.width < 1024 && canvas.height < 1024) {
    const larger = document.createElement("canvas");
    larger.width = canvas.width * 2;
    larger.height = canvas.height * 2;
    ctx = larger.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, larger.width, larger.height);
    canvas = larger;
  }
  return canvas;
}

// ../annotate/src/shapes.ts
var FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif';
var LINE_HEIGHT = 1.25;
var RTL = /^[^A-Za-z\u00C0-\u024F\u0370-\u04FF]*[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;
var isLine = (shape) => shape.kind === "arrow" || shape.kind === "line";
var isStroke = (shape) => shape.kind === "pen" || shape.kind === "highlight";
var upright = ({ x, y, w, h }) => ({ x: Math.min(x, x + w), y: Math.min(y, y + h), w: Math.abs(w), h: Math.abs(h) });
function covering(drawn, unit) {
  const line = Math.max(30 * unit, 18), { x, y, w, h } = upright(drawn), wide = Math.max(w, line), high = Math.max(h, line);
  return { x: x - (wide - w) / 2, y: y - (high - h) / 2, w: wide, h: high };
}
function wholePixels(rect, width, height) {
  const r = upright(rect), x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y));
  return { x, y, w: Math.max(0, Math.min(width, Math.ceil(r.x + r.w)) - x), h: Math.max(0, Math.min(height, Math.ceil(r.y + r.h)) - y) };
}
var measuring = null;
function textLines(shape) {
  measuring ??= document.createElement("canvas").getContext("2d");
  measuring.font = `600 ${shape.size}px ${FONT}`;
  const lines = shape.text.split("\n");
  return { lines, w: Math.max(shape.size * 0.5, ...lines.map((line) => measuring.measureText(line).width)), h: lines.length * shape.size * LINE_HEIGHT };
}
function boundsOf(shape) {
  switch (shape.kind) {
    case "arrow":
    case "line":
      return upright({ x: shape.x1, y: shape.y1, w: shape.x2 - shape.x1, h: shape.y2 - shape.y1 });
    case "pen":
    case "highlight": {
      const xs = shape.points.filter((_, i) => i % 2 === 0), ys = shape.points.filter((_, i) => i % 2 === 1);
      const x = Math.min(...xs), y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    }
    case "text": {
      const { w, h } = textLines(shape);
      return { x: shape.x, y: shape.y, w, h };
    }
    case "step":
      return { x: shape.x - shape.size, y: shape.y - shape.size, w: shape.size * 2, h: shape.size * 2 };
    default:
      return upright(shape);
  }
}
function moved(shape, dx, dy) {
  if (isLine(shape)) return { ...shape, x1: shape.x1 + dx, y1: shape.y1 + dy, x2: shape.x2 + dx, y2: shape.y2 + dy };
  if (isStroke(shape)) return { ...shape, points: shape.points.map((v, i) => v + (i % 2 ? dy : dx)) };
  const at = shape;
  return { ...shape, x: at.x + dx, y: at.y + dy };
}
function turned(shape, how, width, height) {
  const at = (x, y) => how === "rotate" ? { x: height - y, y: x } : { x: width - x, y };
  if (isLine(shape)) {
    const a = at(shape.x1, shape.y1), b = at(shape.x2, shape.y2);
    return { ...shape, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  }
  if (isStroke(shape)) return { ...shape, points: shape.points.flatMap((v, i, all) => {
    if (i % 2) return [];
    const p = at(v, all[i + 1]);
    return [p.x, p.y];
  }) };
  if (shape.kind === "step") return { ...shape, ...at(shape.x, shape.y) };
  if (shape.kind === "text") {
    const b = boundsOf(shape), middle = at(b.x + b.w / 2, b.y + b.h / 2);
    return { ...shape, x: middle.x - b.w / 2, y: middle.y - b.h / 2 };
  }
  return { ...shape, ...turnedRect(shape, how, width, height) };
}
function turnedRect(rect, how, width, height) {
  const r = upright(rect);
  return how === "rotate" ? { x: height - r.y - r.h, y: r.x, w: r.h, h: r.w } : { ...r, x: width - r.x - r.w };
}
var toSegment = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1, dy = y2 - y1, along = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - x1 - dx * along, py - y1 - dy * along);
};
function hit(shape, x, y, reach) {
  if (isLine(shape)) return toSegment(x, y, shape.x1, shape.y1, shape.x2, shape.y2) <= shape.size + reach ? 2 : 0;
  if (isStroke(shape)) {
    const p = shape.points;
    if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) <= shape.size / 2 + reach ? 2 : 0;
    for (let i = 0; i + 3 < p.length; i += 2) if (toSegment(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) <= shape.size / 2 + reach) return 2;
    return 0;
  }
  const b = boundsOf(shape), edge = (shape.kind === "box" || shape.kind === "ellipse" ? shape.size / 2 : 0) + reach;
  if (x < b.x - edge || y < b.y - edge || x > b.x + b.w + edge || y > b.y + b.h + edge) return 0;
  if (shape.kind !== "box" && shape.kind !== "ellipse" || shape.filled) return 2;
  if (shape.kind === "box") return x < b.x + edge || y < b.y + edge || x > b.x + b.w - edge || y > b.y + b.h - edge ? 2 : 1;
  const from = Math.hypot((x - b.x - b.w / 2) / (b.w / 2 || 1), (y - b.y - b.h / 2) / (b.h / 2 || 1)), wide = edge / Math.max(1, Math.min(b.w, b.h) / 2);
  return from > 1 + wide ? 0 : from >= 1 - wide ? 2 : 1;
}
function against(color) {
  const [r, g, b] = rgbOf(color);
  return (r * 299 + g * 587 + b * 114) / 1e3 > 165 ? "#111827" : "#ffffff";
}
var known = /* @__PURE__ */ new Map();
function rgbOf(color) {
  let rgb = known.get(color);
  if (!rgb) {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    known.set(color, rgb = [r, g, b]);
  }
  return rgb;
}
function strokePath(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  if (p.length < 6) ctx.lineTo(p[2] ?? p[0] + 0.01, p[3] ?? p[1]);
  else {
    for (let i = 2; i + 3 < p.length; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    ctx.lineTo(p[p.length - 2], p[p.length - 1]);
  }
}
function arrowPath(ctx, x1, y1, x2, y2, size) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / length, uy = (y2 - y1) / length;
  const head = Math.min(size * 4.4, length * 0.6), wing = head * 0.52, neck = Math.min(size * 0.62, wing * 0.55), tail = Math.max(size * 0.22, 0.6);
  const at = (along, side) => [x1 + ux * along - uy * side, y1 + uy * along + ux * side];
  ctx.beginPath();
  ctx.moveTo(...at(0, tail));
  ctx.lineTo(...at(length - head * 0.86, neck));
  ctx.lineTo(...at(length - head, wing));
  ctx.lineTo(...at(length, 0));
  ctx.lineTo(...at(length - head, -wing));
  ctx.lineTo(...at(length - head * 0.86, -neck));
  ctx.lineTo(...at(0, -tail));
  ctx.closePath();
}
function paint(ctx, { image, shapes, frame, unit, firstStep = 1 }, hidden) {
  ctx.drawImage(image, 0, 0);
  for (const shape of shapes) if (shape.kind === "redact") {
    const area = wholePixels(shape, image.width, image.height);
    if (!area.w || !area.h) continue;
    if (shape.style === "solid") {
      ctx.fillStyle = shape.color;
      ctx.globalAlpha = 1;
      ctx.fillRect(area.x, area.y, area.w, area.h);
    } else {
      ctx.imageSmoothingEnabled = shape.style === "blur";
      ctx.drawImage(redactionPatch(image, shape, area, unit), area.x, area.y, area.w, area.h);
      ctx.imageSmoothingEnabled = true;
    }
  }
  const lit = shapes.filter((shape) => shape.kind === "spotlight");
  if (lit.length) {
    const veil = document.createElement("canvas"), scale = Math.min(1, 1600 / Math.max(frame.w, frame.h));
    veil.width = Math.max(1, Math.round(frame.w * scale));
    veil.height = Math.max(1, Math.round(frame.h * scale));
    const dark = veil.getContext("2d");
    dark.fillStyle = "rgba(8, 12, 22, 0.6)";
    dark.fillRect(0, 0, veil.width, veil.height);
    dark.globalCompositeOperation = "destination-out";
    dark.fillStyle = "#000";
    dark.scale(veil.width / frame.w, veil.height / frame.h);
    dark.translate(-frame.x, -frame.y);
    for (const shape of lit) {
      const r = upright(shape);
      roundRect(dark, r, Math.min(8 * unit, r.w / 2, r.h / 2));
      dark.fill();
    }
    ctx.drawImage(veil, frame.x, frame.y, frame.w, frame.h);
  }
  let step = firstStep - 1;
  for (const shape of shapes) {
    if (shape.kind === "step") step += 1;
    if (shape.id === hidden || shape.kind === "redact" || shape.kind === "spotlight") continue;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = ctx.fillStyle = shape.color;
    ctx.lineWidth = shape.size;
    if (shape.kind === "arrow") {
      arrowPath(ctx, shape.x1, shape.y1, shape.x2, shape.y2, shape.size);
      ctx.strokeStyle = against(shape.color);
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = Math.max(1, shape.size * 0.42);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fill();
    } else if (shape.kind === "line") {
      ctx.beginPath();
      ctx.moveTo(shape.x1, shape.y1);
      ctx.lineTo(shape.x2, shape.y2);
      ctx.stroke();
    } else if (shape.kind === "box") {
      const r = upright(shape);
      ctx.lineJoin = "round";
      roundRect(ctx, r, Math.min(shape.size * 0.9, r.w / 2, r.h / 2));
      if (shape.filled) ctx.fill();
      ctx.stroke();
    } else if (shape.kind === "ellipse") {
      const r = upright(shape);
      ctx.beginPath();
      ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
      if (shape.filled) ctx.fill();
      ctx.stroke();
    } else if (shape.kind === "pen") {
      strokePath(ctx, shape.points);
      ctx.stroke();
    } else if (shape.kind === "highlight") {
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.45;
      ctx.lineCap = "butt";
      strokePath(ctx, shape.points);
      ctx.stroke();
    } else if (shape.kind === "step") {
      ctx.beginPath();
      ctx.arc(shape.x, shape.y, shape.size, 0, Math.PI * 2);
      ctx.strokeStyle = against(shape.color);
      ctx.lineWidth = Math.max(1, shape.size * 0.2);
      ctx.stroke();
      ctx.fill();
      ctx.fillStyle = against(shape.color);
      ctx.font = `700 ${shape.size * (step > 99 ? 0.85 : step > 9 ? 1.02 : 1.2)}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      const m = ctx.measureText(String(step));
      ctx.fillText(String(step), shape.x, shape.y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    } else if (shape.kind === "text") {
      const { lines, w } = textLines(shape);
      ctx.font = `600 ${shape.size}px ${FONT}`;
      ctx.textBaseline = "alphabetic";
      ctx.lineWidth = shape.size * 0.2;
      ctx.strokeStyle = against(shape.color);
      lines.forEach((line, i) => {
        const rtl = RTL.test(line), x = rtl ? shape.x + w : shape.x, y = shape.y + shape.size * (LINE_HEIGHT * i + 0.98);
        ctx.direction = rtl ? "rtl" : "ltr";
        ctx.textAlign = rtl ? "right" : "left";
        ctx.strokeText(line, x, y);
        ctx.fillText(line, x, y);
      });
    }
    ctx.restore();
  }
}
function roundRect(ctx, { x, y, w, h }, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ../annotate/src/source.ts
var mostPixels = () => /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 ? 16777216 : 5e7;
function onCanvas(source, width, height) {
  if (!width || !height) throw new Error("The picture is empty.");
  const scale = Math.min(1, Math.sqrt(mostPixels() / (width * height))), canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(width * scale));
  canvas.height = Math.max(1, Math.floor(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser could not open a canvas.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
async function decode(source, crossOrigin = "anonymous") {
  if (source instanceof HTMLCanvasElement) return onCanvas(source, source.width, source.height);
  if (source instanceof HTMLVideoElement) return onCanvas(source, source.videoWidth, source.videoHeight);
  if (typeof ImageBitmap === "function" && source instanceof ImageBitmap) return onCanvas(source, source.width, source.height);
  if (source instanceof ImageData) {
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext("2d").putImageData(source, 0, 0);
    return onCanvas(canvas, source.width, source.height);
  }
  const image = new Image(), address = source instanceof HTMLImageElement ? source.currentSrc || source.src : source instanceof Blob ? URL.createObjectURL(source) : source;
  try {
    if (!/^(data|blob):/.test(address)) image.crossOrigin = crossOrigin;
    image.src = address;
    await image.decode();
  } catch {
    throw new Error(source instanceof Blob ? "This file is not a picture the browser can open." : "The picture could not be loaded. If it is on another site, that site has to allow it (CORS).");
  } finally {
    if (source instanceof Blob) setTimeout(() => URL.revokeObjectURL(address), 0);
  }
  return onCanvas(image, image.naturalWidth, image.naturalHeight);
}
var canCaptureScreen = () => typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getDisplayMedia === "function";
async function captureScreen() {
  if (!canCaptureScreen()) throw new Error("This browser cannot take a picture of the screen.");
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "browser" }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude" });
  } catch (error) {
    if (error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "AbortError")) return null;
    throw error;
  }
  try {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    await video.play();
    await new Promise((resolve) => setTimeout(resolve, 350));
    return onCanvas(video, video.videoWidth, video.videoHeight);
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}
function pickImage() {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.click();
  });
}
function imageFrom(event) {
  const data = "clipboardData" in event ? event.clipboardData : event.dataTransfer;
  return [...data?.files ?? []].find((file) => file.type.startsWith("image/")) ?? null;
}

// ../annotate/src/styles.ts
var CSS = `
:host{display:block;contain:content}
:host([hidden]){display:none}
.root{--accent:var(--annotate-accent,#0075de);--accent-ink:var(--annotate-accent-text,#fff);--bg:var(--annotate-background,#eef2f7);--panel:var(--annotate-panel,#fff);--ink:var(--annotate-text,#1d2733);--soft:color-mix(in srgb,var(--ink) 9%,transparent);--edge:color-mix(in srgb,var(--ink) 14%,transparent);--round:var(--annotate-radius,10px);
position:relative;display:grid;grid-template:"left tools right" auto "stage stage stage" minmax(0,1fr) "options options options" auto/1fr auto 1fr;width:100%;height:100%;min-height:260px;overflow:hidden;background:var(--bg);color:var(--ink);font:500 13px/1.3 var(--annotate-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}
.root *{box-sizing:border-box}
.dark{--bg:var(--annotate-background,#12161c);--panel:var(--annotate-panel,#1d232c);--ink:var(--annotate-text,#e9eef5);color-scheme:dark}
.left,.right,.tools,.options{display:flex;align-items:center;gap:2px;min-width:0;background:var(--panel);padding:8px}
.left,.right,.tools{border-bottom:1px solid var(--edge)}
.left{grid-area:left}.right{grid-area:right;justify-content:flex-end;gap:8px}.tools{grid-area:tools;justify-content:center}
.options{grid-area:options;border-top:1px solid var(--edge);gap:6px;min-height:52px}
.options .gap{width:1px;height:22px;background:var(--edge);flex:none;margin:0 4px}
.options .push{flex:1}
button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:36px;height:36px;border-radius:var(--round);cursor:pointer;color:inherit;font:inherit;position:relative}
button:hover{background:var(--soft)}
button:focus-visible,.stage:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.stage:focus-visible{outline-offset:-3px}
.hand .stage:focus-visible{outline:none}
button[aria-pressed=true],button[aria-checked=true].style{background:color-mix(in srgb,var(--accent) 15%,transparent);color:var(--accent)}
button:disabled{opacity:.35;cursor:default;background:none}
button.word{padding:0 14px}
button.ratio{padding:0 9px;font-variant-numeric:tabular-nums}
button.word.style{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent)}
button.done{background:var(--accent);color:var(--accent-ink)}
button.done:hover{background:color-mix(in srgb,var(--accent) 88%,#000)}
button.done:disabled{opacity:.5}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.solid{fill:currentColor;stroke:none}
.swatch{min-width:30px;width:30px;height:36px}
.swatch::before{content:"";width:20px;height:20px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.dark .swatch::before{box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.swatch[aria-checked=true]::after{content:"";position:absolute;width:28px;height:28px;border-radius:50%;border:2px solid var(--accent)}
.dot{min-width:30px;width:30px}
.dot::before{content:"";width:var(--d);height:var(--d);border-radius:50%;background:currentColor;opacity:.55}
.dot[aria-checked=true]::before{opacity:1;background:var(--accent)}
.group{display:flex;align-items:center;flex:none}
.zoom{min-width:52px;font-variant-numeric:tabular-nums}
.stage{grid-area:stage;position:relative;overflow:hidden;touch-action:none;outline:none;cursor:crosshair}
.stage.select{cursor:default}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
textarea{position:absolute;margin:0;padding:0;border:0;outline:2px solid var(--accent);outline-offset:4px;border-radius:2px;background:transparent;resize:none;overflow:hidden;white-space:pre;line-height:1.25;font-weight:600;-webkit-user-select:text;user-select:text;touch-action:auto;cursor:text}
textarea[hidden]{display:none}
.mark{position:absolute;inset-block-end:8px;inset-inline-end:8px;display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px 0 6px;border-radius:12px;background:#fff;color:#334155;font-size:11px;font-weight:600;text-decoration:none;box-shadow:0 0 0 1px rgba(15,23,42,.1),0 2px 6px rgba(15,23,42,.12)}
.mark:hover{color:#0075de}
.mark svg{width:14px;height:14px}
.note{position:absolute;inset-block-start:10px;inset-inline:0;width:fit-content;max-width:calc(100% - 20px);margin:0 auto;padding:9px 14px;border-radius:var(--round);background:#b42318;color:#fff;box-shadow:0 4px 14px rgba(8,12,22,.25);pointer-events:none}
.note[hidden]{display:none}
.say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.narrow{grid-template:"left right" auto "stage stage" minmax(0,1fr) "options options" auto "tools tools" auto/auto 1fr}
.narrow .left,.narrow .right{padding:6px 8px}
.narrow .options{overflow-x:auto;scrollbar-width:none;padding:4px 8px;min-height:48px}
.narrow .options .push{flex:0}
.narrow .tools{border-bottom:0;border-top:1px solid var(--edge);overflow-x:auto;justify-content:flex-start;scrollbar-width:none;padding:4px 8px calc(6px + env(safe-area-inset-bottom,0px))}
.narrow .tools button{min-width:42px;height:42px}
.narrow .zooms{display:none}
dialog{width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;margin:0;padding:0;border:0;background:none;overflow:hidden}
dialog::backdrop{background:rgba(8,12,22,.55)}
@media (min-width:900px) and (min-height:620px){dialog{width:calc(100vw - 48px);height:calc(100dvh - 48px);margin:auto;border-radius:16px;box-shadow:0 24px 80px rgba(8,12,22,.4)}}
@media (forced-colors:active){button[aria-pressed=true],button[aria-checked=true]{outline:2px solid Highlight}.swatch::before,.dot::before{forced-color-adjust:none}}
`;
var sheet = null;
function dress(root) {
  if ("adoptedStyleSheets" in root && typeof CSSStyleSheet === "function") {
    try {
      if (!sheet) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(CSS);
      }
      root.adoptedStyleSheets = [sheet];
      return;
    } catch {
    }
  }
  const style = document.createElement("style");
  style.textContent = CSS;
  root.append(style);
}

// ../annotate/src/editor.ts
var TOOLS = ["select", "arrow", "line", "box", "ellipse", "pen", "highlight", "text", "step", "redact", "spotlight", "crop"];
var COLORS = ["#e5322d", "#f59e0b", "#facc15", "#16a34a", "#0075de", "#7c3aed", "#111827", "#ffffff"];
var RATIOS = ["1:1", "4:3", "16:9"];
var ratioOf = (name) => {
  const [w, h] = (name ?? "").split(":").map(Number);
  return w > 0 && h > 0 ? w / h : 0;
};
var KEYS2 = { v: "select", a: "arrow", l: "line", r: "box", o: "ellipse", p: "pen", h: "highlight", t: "text", n: "step", b: "redact", s: "spotlight", c: "crop" };
var KEY_OF = Object.fromEntries(Object.entries(KEYS2).map(([key, tool]) => [tool, key.toUpperCase()]));
var STYLES = ["solid", "mosaic", "blur"];
var HOME = "https://snapapp.im/annotate?utm_source=editor&utm_medium=mark";
var el = (tag, className = "", ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};
var clamp = (v, low, high) => Math.max(low, Math.min(high, v));
var copy = (value) => JSON.parse(JSON.stringify(value));
var newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
var mac = () => /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
var Annotator = class {
  constructor(host, options = {}) {
    this.root = el("div", "root");
    this.stage = el("div", "stage");
    this.canvas = el("canvas");
    this.typing = el("textarea");
    this.say = el("div", "say");
    this.note = el("div", "note");
    this.options = el("div", "options");
    this.buttons = /* @__PURE__ */ new Map();
    this.dark = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    /** The picture as it came, and as it stands: turned `turns` quarters to the right, then mirrored when `flipped`. */
    this.source = null;
    this.image = null;
    this.turns = 0;
    this.flipped = false;
    this.shapes = [];
    this.crop = null;
    /** Width over height a crop is held to; 0 is any shape. */
    this.ratio = 0;
    /** A crop made by choosing a shape, and the one it was made from: the next shape starts from there, so crops do not shrink. */
    this.shaped = null;
    this.unit = 1;
    /** The height of the stage, and where the picture stood before a keyboard took a part of it. */
    this.high = 0;
    this.aside = null;
    this.past = [];
    this.future = [];
    this.settled = "";
    /** The highlighter starts yellow and a redaction black, whatever the drawing colour is. */
    this.own = { highlight: "#facc15", redact: "#111827" };
    this.filled = false;
    this.selected = null;
    this.view = { scale: 1, x: 0, y: 0 };
    this.fitted = true;
    this.pointers = /* @__PURE__ */ new Map();
    this.pinch = null;
    this.drag = null;
    this.space = false;
    this.writing = null;
    this.frame = 0;
    this.loading = 0;
    this.gone = false;
    this.retheme = () => {
      this.root.classList.toggle("dark", this.o.theme === "dark" || (this.o.theme ?? "auto") === "auto" && Boolean(this.dark?.matches));
      this.draw();
    };
    // Hands ----------------------------------------------------------------------------------------------------------
    this.down = (event) => {
      if (!this.image || event.button !== 0 && event.button !== 1) return;
      event.preventDefault();
      const here = this.local(event), touch = event.pointerType === "touch";
      if (this.writing) {
        this.write();
        this.stage.focus({ preventScroll: true });
        return;
      }
      this.stage.focus({ preventScroll: true });
      this.pointers.set(event.pointerId, here);
      try {
        this.stage.setPointerCapture(event.pointerId);
      } catch {
      }
      if (this.pointers.size === 2) return this.startPinch();
      if (this.pointers.size > 2) return;
      if (this.space || event.button === 1) {
        this.drag = { kind: "pan", from: here, was: { x: this.view.x, y: this.view.y } };
        return;
      }
      const p = this.toImage(here), handle = this.handleAt(here, touch);
      if (handle) {
        this.drag = { kind: "handle", handle };
        return;
      }
      if (this.tool === "crop") {
        const r = this.kept(), inside = Boolean(this.crop) && p.x > r.x && p.y > r.y && p.x < r.x + r.w && p.y < r.y + r.h;
        this.drag = { kind: "crop", from: p, was: r, fresh: !inside };
        return;
      }
      const reach = (touch ? 14 : 6) / this.view.scale, chosen = this.current();
      const under = this.tool === "select" ? this.shapeAt(p, touch) : chosen && hit(chosen, p.x, p.y, reach) === 2 ? chosen : void 0;
      if (under) {
        this.selected = under.id;
        this.drag = { kind: "move", shape: under, from: p };
        this.refresh();
        return;
      }
      if (this.tool === "select") {
        this.selected = null;
        this.refresh();
        this.drag = { kind: "pan", from: here, was: { x: this.view.x, y: this.view.y } };
        return;
      }
      if (this.tool === "text") {
        const text = this.shapeAt(p, touch);
        if (text?.kind === "text") return this.startWriting(text, false);
        const size = this.sizeFor("text", this.level);
        this.pointers.delete(event.pointerId);
        return this.startWriting({ id: newId(), kind: "text", x: p.x, y: p.y - size * 0.62, text: "", color: this.color, size }, true);
      }
      this.selected = null;
      this.drag = { kind: "draw", shape: this.fresh(p), from: p };
      if (this.tool === "step") {
        this.shapes = [...this.shapes, this.drag.shape];
        this.draw();
      }
    };
    this.move = (event) => {
      const here = this.local(event);
      if (this.pointers.has(event.pointerId)) this.pointers.set(event.pointerId, here);
      if (this.pinch) return this.movePinch();
      const { drag } = this;
      if (!drag) {
        if (event.pointerType !== "touch" && this.image) {
          const handle = this.handleAt(here, false), p2 = this.toImage(here), chosen = this.current(), over = this.tool === "select" ? this.shapeAt(p2, false) : chosen && hit(chosen, p2.x, p2.y, 6 / this.view.scale) === 2;
          this.stage.style.cursor = this.space ? "grab" : handle ? handle.cursor : over ? "move" : this.tool === "text" ? "text" : "";
        }
        return;
      }
      const p = this.toImage(here), square = event.shiftKey;
      if (drag.kind === "pan") {
        this.view.x = drag.was.x + here.x - drag.from.x;
        this.view.y = drag.was.y + here.y - drag.from.y;
        this.fitted = false;
        this.bound();
        return;
      }
      if (drag.kind === "handle") drag.handle.move(p, square);
      if (drag.kind === "move") this.change(moved(drag.shape, p.x - drag.from.x, p.y - drag.from.y));
      if (drag.kind === "crop") {
        const { width, height } = this.image;
        if (drag.fresh) {
          const r = this.cropTo(drag.from, p);
          if (r.w >= 8 && r.h >= 8) this.crop = r;
        } else this.crop = { ...drag.was, x: clamp(drag.was.x + p.x - drag.from.x, 0, width - drag.was.w), y: clamp(drag.was.y + p.y - drag.from.y, 0, height - drag.was.h) };
      }
      if (drag.kind === "draw") {
        const { shape, from } = drag;
        if (isLine(shape)) {
          const end = square ? straight(from, p) : p;
          shape.x2 = end.x;
          shape.y2 = end.y;
        } else if (isStroke(shape)) {
          const passed = (event.getCoalescedEvents?.() ?? []).map((e) => this.toImage(this.local(e)));
          for (const q of passed.length ? passed : [p]) {
            const n = shape.points.length, end = square ? straight(from, q) : q;
            if (square) shape.points = [from.x, from.y, end.x, end.y];
            else if (Math.hypot(end.x - shape.points[n - 2], end.y - shape.points[n - 1]) > 1.5 / this.view.scale) shape.points.push(end.x, end.y);
          }
        } else if (shape.kind === "step" || shape.kind === "text") {
          shape.x = p.x;
          shape.y = p.y;
        } else {
          const area = shape;
          let w = p.x - from.x, h = p.y - from.y;
          if (square) {
            const side = Math.max(Math.abs(w), Math.abs(h));
            w = Math.sign(w || 1) * side;
            h = Math.sign(h || 1) * side;
          }
          Object.assign(area, shape.kind === "redact" ? covering({ x: from.x, y: from.y, w, h }, this.unit) : { w, h });
        }
        if (!this.shapes.includes(shape)) this.shapes = [...this.shapes, shape];
      }
      this.draw();
    };
    this.up = (event) => {
      if (event.type === "pointerup" && this.drag && !this.pinch) this.move(event);
      this.pointers.delete(event.pointerId);
      if (this.pinch) {
        if (!this.pointers.size) this.pinch = null;
        return;
      }
      const { drag } = this;
      this.drag = null;
      if (!drag) return;
      if (drag.kind === "draw") {
        const { shape } = drag, end = this.toImage(this.local(event)), b = boundsOf(shape);
        const far = (shape.kind === "redact" ? Math.max(Math.abs(end.x - drag.from.x), Math.abs(end.y - drag.from.y)) : Math.max(b.w, b.h)) * this.view.scale;
        if (shape.kind !== "step" && !isStroke(shape) && far < 5) {
          this.shapes = this.shapes.filter((other) => other !== shape);
          this.selected = event.type === "pointercancel" ? null : this.shapeAt(drag.from, event.pointerType === "touch")?.id ?? null;
          this.refresh();
          return;
        }
        if (event.type === "pointercancel") {
          this.shapes = this.shapes.filter((other) => other !== shape);
          this.refresh();
          return;
        }
        if (!this.shapes.includes(shape)) this.shapes = [...this.shapes, shape];
        const done = "w" in shape ? { ...shape, ...upright(shape) } : { ...shape };
        this.change(done);
        this.selected = isStroke(shape) ? null : shape.id;
      }
      if (drag.kind === "pan") return this.draw();
      this.commit();
    };
    this.wheel = (event) => {
      if (!this.image) return;
      const by = event.deltaMode === 1 ? 16 : 1;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        this.zoom(Math.exp(clamp(-event.deltaY * by, -60, 60) * 0.01), this.local(event));
        return;
      }
      if (this.fitted) return;
      event.preventDefault();
      this.view.x -= event.deltaX * by;
      this.view.y -= event.deltaY * by;
      this.bound();
    };
    this.twice = (event) => {
      if (!this.image || this.writing) return;
      const shape = this.shapeAt(this.toImage(this.local(event)), false);
      if (shape?.kind === "text") this.startWriting(shape, false);
    };
    // Keys -----------------------------------------------------------------------------------------------------------
    this.keydown = (event) => {
      const command = event.metaKey || event.ctrlKey, key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const used = () => {
        event.preventDefault();
        event.stopPropagation();
      };
      if (command && key === "Enter") {
        used();
        this.write();
        void this.done();
        return;
      }
      if (this.writing) {
        if (key === "Escape") {
          used();
          this.write();
          this.stage.focus({ preventScroll: true });
        } else if (!command) event.stopPropagation();
        return;
      }
      if (!this.image || event.isComposing) return;
      if (command) {
        if (key === "z") {
          used();
          if (event.shiftKey) this.redo();
          else this.undo();
        } else if (key === "y") {
          used();
          this.redo();
        } else if (key === "d" && this.selected) {
          used();
          this.duplicate();
        } else if (key === "=" || key === "+") {
          used();
          this.zoom(1.25);
        } else if (key === "-") {
          used();
          this.zoom(1 / 1.25);
        } else if (key === "0") {
          used();
          this.fit();
        }
        return;
      }
      if (key === "Escape") {
        if (this.tool === "crop") {
          used();
          this.leaveCrop();
        } else if (this.selected) {
          used();
          this.selected = null;
          this.refresh();
        }
        return;
      }
      if (event.altKey && !key.startsWith("Arrow")) return;
      if (key in KEYS2 && this.tools.includes(KEYS2[key]) && !event.shiftKey) {
        used();
        this.setTool(KEYS2[key]);
        this.stage.focus({ preventScroll: true });
        return;
      }
      if (event.target !== this.stage) return;
      const shape = this.current();
      if (key === " ") {
        used();
        this.space = true;
      } else if (key === "Delete" || key === "Backspace") {
        if (shape) {
          used();
          this.remove();
        }
      } else if (key === "Enter") {
        used();
        if (this.tool === "crop") this.leaveCrop();
        else if (shape?.kind === "text") this.startWriting(shape, false);
        else if (!shape) this.addInTheMiddle();
      } else if (key === "[" || key === "]") {
        if (!this.shapes.length) return;
        used();
        const at = this.shapes.findIndex((other) => other.id === this.selected), next = key === "]" ? at + 1 : at < 0 ? this.shapes.length - 1 : at - 1 + this.shapes.length;
        const chosen = this.shapes[next % this.shapes.length];
        this.selected = chosen.id;
        this.say.textContent = `${this.t[chosen.kind]} ${next % this.shapes.length + 1}/${this.shapes.length}`;
        this.refresh();
      } else if (key.startsWith("Arrow") && (shape || this.tool === "crop")) {
        used();
        const far = (event.shiftKey ? 10 : 1) * Math.max(1, this.unit), dx = key === "ArrowLeft" ? -far : key === "ArrowRight" ? far : 0, dy = key === "ArrowUp" ? -far : key === "ArrowDown" ? far : 0;
        if (!shape) {
          const r = this.kept(), { width, height } = this.image;
          this.crop = event.altKey ? this.ratio ? this.cropTo(r, { x: r.x + Math.max(8, r.w + dx + dy * this.ratio), y: r.y }) : { ...r, w: clamp(r.w + dx, 8, width - r.x), h: clamp(r.h + dy, 8, height - r.y) } : { ...r, x: clamp(r.x + dx, 0, width - r.w), y: clamp(r.y + dy, 0, height - r.h) };
        } else if (!event.altKey) this.change(moved(shape, dx, dy));
        else if (isLine(shape)) this.change({ ...shape, x2: shape.x2 + dx, y2: shape.y2 + dy });
        else if ("w" in shape) this.change({ ...shape, w: Math.max(4, shape.w + dx), h: Math.max(4, shape.h + dy) });
        this.commit();
      }
    };
    this.o = options;
    const language = resolveLanguage(options.language ?? (document.documentElement.lang || navigator.language));
    this.t = stringsFor(language, options.strings);
    this.tools = (options.tools?.length ? options.tools : TOOLS).filter((tool, i, all) => TOOLS.includes(tool) && all.indexOf(tool) === i);
    this.colors = options.colors?.length ? options.colors : COLORS;
    this.color = options.color ?? this.colors[0];
    this.level = clamp(Math.round(options.size ?? 2), 1, 4);
    this.redactStyle = options.redactStyle && STYLES.includes(options.redactStyle) ? options.redactStyle : "solid";
    this.ratio = ratioOf(options.cropRatio);
    this.tool = options.tool && this.tools.includes(options.tool) ? options.tool : this.tools.find((tool) => tool !== "select") ?? this.tools[0];
    this.shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    this.shadow.replaceChildren();
    dress(this.shadow);
    this.root.dir = isRtl(language) ? "rtl" : "ltr";
    this.root.lang = language;
    this.build();
    this.shadow.append(this.root);
    this.retheme();
    this.dark?.addEventListener?.("change", this.retheme);
    this.watch = new ResizeObserver(() => this.resized());
    this.watch.observe(this.root);
    this.resized();
  }
  // The parts ------------------------------------------------------------------------------------------------------
  button(name, label, content, press, className = "", key = "") {
    const button = el("button", className);
    button.type = "button";
    if (className.includes("word")) button.textContent = content;
    else if (content) button.append(icon(content));
    if (!className.includes("word")) {
      button.setAttribute("aria-label", label);
      button.title = key ? `${label} (${key})` : label;
    }
    button.addEventListener("click", press);
    this.buttons.set(name, button);
    return button;
  }
  build() {
    const { t } = this, command = mac() ? "\u2318" : "Ctrl+";
    const left = el("div", "left", this.button("undo", t.undo, "undo", () => this.undo(), "", `${command}Z`), this.button("redo", t.redo, "redo", () => this.redo(), "", mac() ? "\u21E7\u2318Z" : "Ctrl+Y"));
    const tools = el("div", "tools", ...this.tools.map((tool) => this.button(tool, t[tool], tool, () => this.setTool(tool), "", KEY_OF[tool])));
    tools.setAttribute("role", "toolbar");
    const right = el("div", "right");
    if (this.o.cancelButton !== false) right.append(this.button("cancel", t.cancel, t.cancel, () => this.o.onCancel?.(), "word"));
    if (this.o.doneButton !== false) right.append(this.button("done", t.done, t.done, () => void this.done(), "word done"));
    this.stage.tabIndex = 0;
    this.stage.setAttribute("role", "application");
    this.stage.setAttribute("aria-label", t.picture);
    this.typing.hidden = true;
    this.typing.setAttribute("aria-label", t.text);
    this.typing.spellcheck = false;
    this.typing.rows = 1;
    this.stage.append(this.canvas, this.typing);
    if (!readLicense(this.o.licenseKey)) this.mark();
    else void verifyLicense(this.o.licenseKey).then((license) => {
      if (!license && !this.gone) {
        this.mark();
        console.warn("SnapApp Annotate: this license key is not valid. https://snapapp.im/annotate#license");
      }
    });
    this.say.setAttribute("aria-live", "polite");
    this.note.setAttribute("role", "alert");
    this.tell("");
    this.stage.append(this.note);
    this.root.append(left, tools, right, this.stage, this.options, this.say);
    this.stage.addEventListener("pointerdown", this.down);
    this.stage.addEventListener("pointermove", this.move);
    this.stage.addEventListener("pointerup", this.up);
    this.stage.addEventListener("pointercancel", this.up);
    this.stage.addEventListener("dblclick", this.twice);
    this.stage.addEventListener("wheel", this.wheel, { passive: false });
    this.root.addEventListener("pointerdown", () => this.root.classList.add("hand"), true);
    this.root.addEventListener("keydown", () => this.root.classList.remove("hand"), true);
    this.root.addEventListener("keydown", this.keydown);
    this.root.addEventListener("keyup", (event) => {
      if (event.key === " ") this.space = false;
    });
    this.typing.addEventListener("input", () => this.typed());
    this.typing.addEventListener("blur", () => this.write());
    for (const kind of ["pointerdown", "dblclick"]) this.typing.addEventListener(kind, (event) => event.stopPropagation());
    this.refresh();
  }
  /** The SnapApp mark of the free edition. The license asks to leave it as it is; a license key removes it. */
  mark() {
    const link = el("a", "mark", "SnapApp"), ns = "http://www.w3.org/2000/svg", logo = document.createElementNS(ns, "svg"), shape = document.createElementNS(ns, "path");
    logo.setAttribute("viewBox", "12 6 46 46");
    logo.setAttribute("aria-hidden", "true");
    shape.setAttribute("d", "M15 19H32L42 9L55 22L45 32V49H15ZM22 31L32 21L42 31L32 41Z");
    shape.setAttribute("fill", "#0075de");
    shape.setAttribute("fill-rule", "evenodd");
    shape.setAttribute("stroke", "none");
    logo.append(shape);
    link.prepend(logo);
    link.href = HOME;
    link.title = "SnapApp Annotate - remove this mark with a one-time license";
    link.target = "_blank";
    link.rel = "noopener";
    link.addEventListener("pointerdown", (event) => event.stopPropagation());
    this.stage.append(link);
  }
  /** The row of choices for the tool in hand, or for the shape that is selected. */
  choices() {
    const { t } = this, shape = this.current(), kind = shape?.kind ?? this.tool, parts = [];
    const group = (label, ...buttons) => {
      const node = el("div", "group", ...buttons);
      node.setAttribute("role", "radiogroup");
      node.setAttribute("aria-label", label);
      return node;
    };
    const choice = (label, on, className, press, content = "") => {
      const node = this.button(`choice:${label}`, label, content, press, className);
      node.setAttribute("role", "radio");
      node.setAttribute("aria-checked", String(on));
      return node;
    };
    const colored = kind !== "select" && kind !== "crop" && kind !== "spotlight" && !(kind === "redact" && (shape?.kind === "redact" ? shape.style : this.redactStyle) !== "solid");
    if (kind === "redact") parts.push(group(t.redact, ...STYLES.map((style) => choice(t[style], style === (shape?.kind === "redact" ? shape.style : this.redactStyle), "style", () => this.apply({ redactStyle: style }), style))));
    if (kind === "redact" && colored) parts.push(el("div", "gap"));
    if (colored) {
      const now = shape?.color ?? this.own[kind] ?? this.color;
      parts.push(group(t.color, ...this.colors.map((color, i) => {
        const node = choice(`${t.color} ${i + 1}`, color === now, "swatch", () => this.apply({ color }));
        node.style.setProperty("--c", color);
        node.title = "";
        return node;
      })));
    }
    if (colored && kind !== "redact") {
      const level = shape ? this.levelOf(shape) : this.level;
      parts.push(el("div", "gap"), group(t.size, ...[1, 2, 3, 4].map((n) => {
        const node = choice(`${t.size} ${n}`, n === level, "dot", () => this.apply({ level: n }));
        node.style.setProperty("--d", `${3 + n * 3}px`);
        node.title = "";
        return node;
      })));
    }
    if (kind === "box" || kind === "ellipse") {
      const on = shape && (shape.kind === "box" || shape.kind === "ellipse") ? shape.filled : this.filled, node = this.button("filled", t.filled, "filled", () => this.apply({ filled: !on }));
      node.setAttribute("aria-pressed", String(on));
      parts.push(el("div", "gap"), node);
    }
    if (kind === "crop") parts.push(this.button("rotate", t.rotate, "rotate", () => this.rotate()), this.button("flip", t.flip, "flip", () => this.flip()), ...(this.o.cropRatio ? [] : this.o.cropRatios ?? RATIOS).filter(ratioOf).map((name) => {
      const on = Math.abs(ratioOf(name) - this.ratio) < 1e-3, node = this.button(`ratio:${name}`, `${t.crop} ${name}`, name, () => this.shapeCrop(on ? null : name), "word ratio");
      node.setAttribute("aria-label", `${t.crop} ${name}`);
      node.setAttribute("aria-pressed", String(on));
      return node;
    }), el("div", "gap"), this.button("cropped", t.crop, t.crop, () => this.leaveCrop(), "word style"));
    if (shape) parts.push(el("div", "gap"), this.button("duplicate", t.duplicate, "duplicate", () => this.duplicate(), "", mac() ? "\u2318D" : "Ctrl+D"), this.button("remove", t.remove, "remove", () => this.remove(), "", "\u232B"));
    const zooms = el("div", "group zooms", this.button("zoomOut", t.zoomOut, "zoomOut", () => this.zoom(1 / 1.25), "", "-"), this.button("fit", t.fit, "100%", () => this.fit(), "word zoom", "0"), this.button("zoomIn", t.zoomIn, "zoomIn", () => this.zoom(1.25), "", "+"));
    const focused = this.shadow.activeElement?.getAttribute("aria-label"), inRow = this.options.contains(this.shadow.activeElement);
    this.options.replaceChildren(...parts, el("div", "push"), zooms);
    if (inRow) [...this.options.querySelectorAll("button")].find((node) => node.getAttribute("aria-label") === focused)?.focus();
    this.zoomLabel();
  }
  zoomLabel() {
    const node = this.buttons.get("fit");
    if (!node) return;
    node.textContent = `${Math.round(this.view.scale * 100)}%`;
    node.setAttribute("aria-label", `${this.t.fit}, ${node.textContent}`);
    node.title = this.t.fit;
  }
  refresh() {
    for (const tool of this.tools) this.buttons.get(tool)?.setAttribute("aria-pressed", String(tool === this.tool));
    this.reveal();
    const set = (name, on) => {
      const node = this.buttons.get(name);
      if (node) node.disabled = !on;
    };
    set("undo", this.past.length > 0);
    set("redo", this.future.length > 0);
    set("done", Boolean(this.image));
    this.stage.classList.toggle("select", this.tool === "select");
    this.choices();
    this.draw();
  }
  /** On a phone the tools scroll sideways: the one in hand is brought into sight. */
  reveal() {
    const node = this.buttons.get(this.tool), row = node?.parentElement;
    if (!node || !row || row.scrollWidth <= row.clientWidth) return;
    const a = node.getBoundingClientRect(), b = row.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right) row.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2;
  }
  // The picture ----------------------------------------------------------------------------------------------------
  /** Opens a picture, with nothing drawn on it or with the drawings of an earlier `state`. */
  async load(source, state) {
    const turn = this.loading += 1;
    let image;
    try {
      image = await decode(source, this.o.crossOrigin);
    } catch (error) {
      if (turn === this.loading) {
        this.tell(this.t.openError);
        this.o.onError?.(error);
      }
      throw error;
    }
    if (turn !== this.loading || this.gone) return;
    this.tell("");
    this.write();
    this.source = this.image = image;
    this.unit = clamp(Math.max(image.width, image.height) / 1500, 0.6, 5);
    this.selected = null;
    this.restore(state === void 0 ? this.o.state : state);
    this.past = [];
    this.future = [];
    this.settled = this.snapshot();
    this.fit();
    this.refresh();
  }
  restore(state) {
    this.shapes = [];
    this.crop = this.shaped = null;
    if (!this.o.cropRatio) this.ratio = 0;
    this.orient(state?.turned ?? 0, Boolean(state?.flipped));
    this.restoreShapes(state);
    this.hold();
  }
  restoreShapes(state) {
    if (!state || !this.image) return;
    const sx = this.image.width / (state.width || this.image.width), sy = this.image.height / (state.height || this.image.height), s = Math.sqrt(sx * sy);
    const wide = (r) => ({ x: r.x * sx, y: r.y * sy, w: r.w * sx, h: r.h * sy });
    this.crop = state.crop ? wide(state.crop) : null;
    this.shapes = copy(state.shapes ?? []).map((shape) => {
      shape.id ||= newId();
      shape.size *= s;
      if (isLine(shape)) return { ...shape, x1: shape.x1 * sx, y1: shape.y1 * sy, x2: shape.x2 * sx, y2: shape.y2 * sy };
      if (isStroke(shape)) return { ...shape, points: shape.points.map((v, i) => v * (i % 2 ? sy : sx)) };
      if (shape.kind === "text" || shape.kind === "step") return { ...shape, x: shape.x * sx, y: shape.y * sy };
      return { ...shape, ...wide(shape) };
    });
  }
  /** What was drawn, as plain data. */
  getState() {
    this.write();
    return { version: 1, width: this.image?.width ?? 0, height: this.image?.height ?? 0, crop: this.crop && copy(this.crop), shapes: copy(this.shapes), ...this.turns && { turned: this.turns }, ...this.flipped && { flipped: true } };
  }
  /** Replaces what is drawn. It can be undone. */
  setState(state) {
    this.write();
    this.restore(state);
    this.selected = null;
    this.commit();
    this.fit();
  }
  /** Sets how the picture stands, from the picture as it came. */
  orient(turns, flipped) {
    this.turns = turns & 3;
    this.flipped = flipped;
    const { source } = this;
    if (!source || !this.turns && !flipped) {
      this.image = source;
      return;
    }
    const image = el("canvas"), ctx = image.getContext("2d"), aside = this.turns % 2 === 1;
    image.width = aside ? source.height : source.width;
    image.height = aside ? source.width : source.height;
    ctx.translate(image.width / 2, image.height / 2);
    if (flipped) ctx.scale(-1, 1);
    const [cos, sin] = [[1, 0], [0, 1], [-1, 0], [0, -1]][this.turns];
    ctx.transform(cos, sin, -sin, cos, 0, 0);
    ctx.drawImage(source, -source.width / 2, -source.height / 2);
    this.image = image;
  }
  turnAll(how) {
    if (!this.image) return;
    this.write();
    const { width, height } = this.image;
    this.shapes = this.shapes.map((shape) => turned(shape, how, width, height));
    this.crop = this.crop && turnedRect(this.crop, how, width, height);
    this.orient(how === "rotate" ? this.turns + (this.flipped ? 3 : 1) : this.turns, how === "flip" ? !this.flipped : this.flipped);
    this.hold();
    this.commit();
    this.fit();
  }
  /** Turns the picture and what is drawn on it a quarter to the right. It can be undone. */
  rotate() {
    this.turnAll("rotate");
  }
  /** Mirrors the picture and what is drawn on it; words stay readable. It can be undone. */
  flip() {
    this.turnAll("flip");
  }
  picture() {
    return { image: this.image, shapes: this.shapes, frame: this.kept(), unit: this.unit };
  }
  kept() {
    const { width, height } = this.image;
    if (!this.crop) return { x: 0, y: 0, w: width, h: height };
    const x = clamp(Math.round(this.crop.x), 0, width - 1), y = clamp(Math.round(this.crop.y), 0, height - 1);
    return { x, y, w: clamp(Math.round(this.crop.w), 1, width - x), h: clamp(Math.round(this.crop.h), 1, height - y) };
  }
  /** The finished picture on a canvas. */
  toCanvas(options = this.o.output ?? {}) {
    if (!this.image) throw new Error("No picture is open.");
    this.write();
    const frame = this.kept(), full = el("canvas");
    full.width = frame.w;
    full.height = frame.h;
    const ctx = full.getContext("2d");
    if (options.type === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, frame.w, frame.h);
    }
    ctx.translate(-frame.x, -frame.y);
    paint(ctx, this.picture());
    const scale = Math.min(1, (options.maxWidth || Infinity) / frame.w, (options.maxHeight || Infinity) / frame.h);
    if (scale === 1) return full;
    const small = el("canvas"), out = (small.width = Math.max(1, Math.round(frame.w * scale)), small.height = Math.max(1, Math.round(frame.h * scale)), small.getContext("2d"));
    out.imageSmoothingQuality = "high";
    out.drawImage(full, 0, 0, small.width, small.height);
    return small;
  }
  /** The finished picture as a file: a new one, without the camera's or phone's hidden details. */
  async toBlob(options = this.o.output ?? {}) {
    const canvas = this.toCanvas(options);
    return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The browser could not write the picture.")), options.type ?? "image/png", options.quality));
  }
  /** The finished picture and its drawings together, as `onSave` gets them. */
  async result(options = this.o.output ?? {}) {
    const state = this.getState(), canvas = this.toCanvas(options), blob = await this.toBlob(options);
    return { blob, width: canvas.width, height: canvas.height, state };
  }
  /** Something the user has to know, over the picture. Empty takes it away. */
  tell(words) {
    this.note.textContent = words;
    this.note.hidden = !words;
  }
  async done() {
    const button = this.buttons.get("done");
    if (!this.image || button?.disabled) return;
    if (button) button.disabled = true;
    this.tell("");
    this.root.setAttribute("aria-busy", "true");
    try {
      await this.o.onSave?.(await this.result());
    } catch (error) {
      this.tell(this.t.saveError);
      this.o.onError?.(error);
    } finally {
      this.root.removeAttribute("aria-busy");
      if (button) button.disabled = false;
    }
  }
  // Undo -----------------------------------------------------------------------------------------------------------
  snapshot() {
    return JSON.stringify({ crop: this.crop, shapes: this.shapes, turns: this.turns, flipped: this.flipped });
  }
  commit() {
    const now = this.snapshot();
    if (now !== this.settled) {
      this.tell("");
      this.past.push(this.settled);
      if (this.past.length > 100) this.past.shift();
      this.future = [];
      this.settled = now;
      this.o.onChange?.(this.getState());
    }
    this.refresh();
  }
  turn(from, to) {
    this.write();
    const then = from.pop();
    if (then === void 0) return;
    to.push(this.settled);
    this.settled = then;
    const { crop, shapes, turns, flipped } = JSON.parse(then), stood = turns === this.turns && flipped === this.flipped, cropped = !stood || JSON.stringify(crop) !== JSON.stringify(this.crop);
    if (!stood) this.orient(turns, flipped);
    this.crop = crop;
    this.shapes = shapes;
    if (!this.current()) this.selected = null;
    const { w, h } = this.kept();
    if (!this.o.cropRatio && Math.abs(w - h * this.ratio) > 2) this.ratio = 0;
    if (cropped) this.fit();
    this.o.onChange?.(this.getState());
    this.refresh();
  }
  undo() {
    this.turn(this.past, this.future);
  }
  redo() {
    this.turn(this.future, this.past);
  }
  /** Whether anything was drawn or cropped since the picture opened. */
  get changed() {
    return this.past.length > 0 || Boolean(this.writing && this.typing.value);
  }
  // Tools ----------------------------------------------------------------------------------------------------------
  setTool(tool) {
    if (!this.tools.includes(tool)) return;
    this.write();
    const crops = tool === "crop" || this.tool === "crop";
    if (this.tool === "crop" && tool !== "crop") this.commit();
    this.tool = tool;
    this.selected = null;
    if (crops) this.fit();
    this.refresh();
  }
  /** Crops to a shape such as "16:9", the largest that fits what is kept now. `null` lets go of the shape and leaves the crop. It can be undone. */
  shapeCrop(name) {
    if (!this.image) return;
    this.ratio = ratioOf(name ?? this.o.cropRatio);
    this.hold();
    this.commit();
    this.fit();
  }
  /** Brings the crop into the shape it is held to. */
  hold() {
    if (!this.ratio || !this.image) return;
    const from = this.shaped && JSON.stringify(this.shaped.to) === JSON.stringify(this.crop) ? this.shaped.from : this.crop, r = from ?? { x: 0, y: 0, w: this.image.width, h: this.image.height };
    const w = Math.min(r.w, r.h * this.ratio), h = w / this.ratio;
    this.crop = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
    this.shaped = { from, to: copy(this.crop) };
  }
  /** The crop from one corner towards a point, in the shape it is held to and inside the picture. */
  cropTo(from, to) {
    const { width, height } = this.image, a = { x: clamp(from.x, 0, width), y: clamp(from.y, 0, height) }, b = { x: clamp(to.x, 0, width), y: clamp(to.y, 0, height) };
    if (!this.ratio) return upright({ x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y });
    const left = b.x < a.x, up = b.y < a.y, w = Math.min(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y) * this.ratio), left ? a.x : width - a.x, (up ? a.y : height - a.y) * this.ratio), h = w / this.ratio;
    return { x: left ? a.x - w : a.x, y: up ? a.y - h : a.y, w, h };
  }
  leaveCrop() {
    this.setTool(this.tools.find((tool) => tool !== "crop") ?? "crop");
    this.stage.focus({ preventScroll: true });
  }
  current() {
    return this.shapes.find((shape) => shape.id === this.selected);
  }
  change(shape) {
    this.shapes = this.shapes.map((other) => other.id === shape.id ? shape : other);
  }
  sizeFor(kind, level) {
    const sizes = { text: [18, 26, 38, 58], step: [13, 18, 25, 36], highlight: [14, 22, 32, 48], pen: [2.5, 4.5, 8, 14] }[kind] ?? (kind === "arrow" ? [4, 6.5, 10, 15] : [2.5, 4.5, 7, 11]);
    return sizes[level - 1] * this.unit;
  }
  levelOf(shape) {
    let best = 1;
    for (const level of [2, 3, 4]) if (Math.abs(this.sizeFor(shape.kind, level) - shape.size) < Math.abs(this.sizeFor(shape.kind, best) - shape.size)) best = level;
    return best;
  }
  apply(wish) {
    const shape = this.current(), kind = shape?.kind ?? this.tool;
    if (wish.color) {
      if (kind in this.own) this.own[kind] = wish.color;
      else this.color = wish.color;
    }
    if (wish.level) this.level = wish.level;
    if (wish.filled !== void 0) this.filled = wish.filled;
    if (wish.redactStyle) this.redactStyle = wish.redactStyle;
    if (shape) {
      const next = { ...shape };
      if (wish.color) next.color = wish.color;
      if (wish.level) next.size = this.sizeFor(shape.kind, wish.level);
      if (wish.filled !== void 0 && (next.kind === "box" || next.kind === "ellipse")) next.filled = wish.filled;
      if (wish.redactStyle && next.kind === "redact") next.style = wish.redactStyle;
      this.change(next);
      if (this.writing) {
        this.placeTyping();
        this.refresh();
      } else this.commit();
    } else this.refresh();
    if (this.writing) this.typing.focus();
  }
  /** Takes away the selected drawing. */
  remove() {
    if (!this.selected) return;
    const gone = this.selected;
    if (this.writing) {
      this.writing = null;
      this.typing.hidden = true;
    }
    this.shapes = this.shapes.filter((shape) => shape.id !== gone);
    this.selected = null;
    this.commit();
  }
  duplicate() {
    this.write();
    const shape = this.current();
    if (!shape) return;
    const twin = { ...moved(copy(shape), 18 * this.unit, 18 * this.unit), id: newId() };
    this.shapes = [...this.shapes, twin];
    this.selected = twin.id;
    this.commit();
  }
  /** Takes away every drawing, the crop and any turn. It can be undone. */
  clear() {
    this.write();
    this.shapes = [];
    this.crop = null;
    this.orient(0, false);
    if (!this.o.cropRatio) this.ratio = 0;
    this.hold();
    this.selected = null;
    this.commit();
    this.fit();
  }
  // Where things are -----------------------------------------------------------------------------------------------
  resized() {
    const { width } = this.root.getBoundingClientRect();
    this.root.classList.toggle("narrow", width < 340 + this.tools.length * 38);
    this.reveal();
    const before = this.view, high = this.stage.clientHeight, lower = high < this.high;
    this.high = high;
    if (this.fitted) this.fit();
    if (this.writing && lower) return this.follow(before);
    if (!this.writing && this.aside !== null) {
      if (!this.fitted) this.view.y = this.aside;
      this.aside = null;
    }
    if (!this.fitted) this.draw();
  }
  /** A phone's keyboard takes half the room: the picture keeps its size, and the words being typed stay in sight. */
  follow(before) {
    const shape = this.current();
    if (shape?.kind !== "text") return;
    const { scale } = before, r = this.shown(), room = 14, top = r.y * scale, bottom = (r.y + r.h) * scale;
    this.aside ??= before.y;
    let y = this.high / 2 - (shape.y + textLines(shape).h / 2) * scale;
    if (bottom - top > this.high - room * 2) y = clamp(y, this.high - room - bottom, room - top);
    this.view = { ...before, y };
    this.bound();
  }
  shown() {
    return this.tool === "crop" && this.image ? { x: 0, y: 0, w: this.image.width, h: this.image.height } : this.kept();
  }
  /** Shows the whole picture. */
  fit() {
    if (!this.image) return;
    const width = this.stage.clientWidth, height = this.stage.clientHeight, room = width < 600 ? 14 : 28, r = this.shown();
    if (!width || !height) return;
    const scale = Math.max(0.01, Math.min((width - room * 2) / r.w, (height - room * 2) / r.h, r.w < 320 && r.h < 320 ? 2 : 1));
    this.view = { scale, x: (width - r.w * scale) / 2 - r.x * scale, y: (height - r.h * scale) / 2 - r.y * scale };
    this.fitted = true;
    this.placeTyping();
    this.zoomLabel();
    this.draw();
  }
  zoom(by, at = { x: this.stage.clientWidth / 2, y: this.stage.clientHeight / 2 }) {
    if (!this.image) return;
    const scale = clamp(this.view.scale * by, 0.05, 12), ratio = scale / this.view.scale;
    this.view = { scale, x: at.x - (at.x - this.view.x) * ratio, y: at.y - (at.y - this.view.y) * ratio };
    this.fitted = false;
    this.bound();
  }
  bound() {
    const r = this.shown(), { scale } = this.view, keep = 60;
    this.view.x = clamp(this.view.x, keep - (r.x + r.w) * scale, this.stage.clientWidth - keep - r.x * scale);
    this.view.y = clamp(this.view.y, keep - (r.y + r.h) * scale, this.stage.clientHeight - keep - r.y * scale);
    this.placeTyping();
    this.zoomLabel();
    this.draw();
  }
  local(event) {
    const box = this.stage.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  toImage(p) {
    return { x: (p.x - this.view.x) / this.view.scale, y: (p.y - this.view.y) / this.view.scale };
  }
  handles() {
    if (this.tool === "crop") return this.image ? this.corners(this.kept(), true, (r) => {
      this.crop = r;
    }) : [];
    const shape = this.current();
    if (!shape || this.writing) return [];
    if (isLine(shape)) {
      const end = (which) => {
        const other = which === 1 ? { x: shape.x2, y: shape.y2 } : { x: shape.x1, y: shape.y1 };
        return { x: which === 1 ? shape.x1 : shape.x2, y: which === 1 ? shape.y1 : shape.y2, cursor: "move", move: (to, square) => {
          const p = square ? straight(other, to) : to;
          this.change({ ...shape, [`x${which}`]: p.x, [`y${which}`]: p.y });
        } };
      };
      return [end(1), end(2)];
    }
    if (shape.kind === "text") {
      const b = boundsOf(shape);
      return [{ x: b.x + b.w, y: b.y + b.h, cursor: "nwse-resize", move: (to) => this.change({ ...shape, size: clamp(shape.size * Math.max((to.x - b.x) / b.w, (to.y - b.y) / b.h), 6, 900) }) }];
    }
    if (shape.kind === "step") return [{ x: shape.x + shape.size * 0.72, y: shape.y + shape.size * 0.72, cursor: "nwse-resize", move: (to) => this.change({ ...shape, size: clamp(Math.hypot(to.x - shape.x, to.y - shape.y), 5, 600) }) }];
    if (isStroke(shape)) return [];
    return this.corners(upright(shape), false, (r) => this.change({ ...shape, ...r }));
  }
  corners(r, inside, set) {
    const out = [], { width, height } = this.image;
    for (const ax of [0, 0.5, 1]) for (const ay of [0, 0.5, 1]) {
      if (ax === 0.5 && ay === 0.5) continue;
      if (inside && this.ratio && (ax === 0.5 || ay === 0.5)) continue;
      const wide = r.w * this.view.scale, high = r.h * this.view.scale;
      if (ax === 0.5 && (wide < 56 || high < 26) || ay === 0.5 && (high < 56 || wide < 26)) continue;
      out.push({
        x: r.x + r.w * ax,
        y: r.y + r.h * ay,
        cursor: ax === 0.5 ? "ns-resize" : ay === 0.5 ? "ew-resize" : ax === ay ? "nwse-resize" : "nesw-resize",
        move: (to, square) => {
          const p = inside ? { x: clamp(to.x, 0, width), y: clamp(to.y, 0, height) } : to;
          const from = { x: ax === 0 ? r.x + r.w : r.x, y: ay === 0 ? r.y + r.h : r.y };
          if (inside && this.ratio) {
            const next2 = this.cropTo(from, p);
            if (next2.w >= 8 && next2.h >= 8) set(next2);
            return;
          }
          let w = ax === 0.5 ? r.w : p.x - from.x, h = ay === 0.5 ? r.h : p.y - from.y;
          if (square && ax !== 0.5 && ay !== 0.5) {
            const side = Math.max(Math.abs(w), Math.abs(h));
            w = Math.sign(w || 1) * side;
            h = Math.sign(h || 1) * side;
          }
          const next = upright({ x: from.x, y: from.y, w, h });
          if (inside) {
            next.w = Math.max(8, Math.min(next.w, width - next.x));
            next.h = Math.max(8, Math.min(next.h, height - next.y));
          }
          set(next);
        }
      });
    }
    return out;
  }
  handleAt(p, touch) {
    const reach = touch ? 24 : 11;
    let best, near = reach;
    for (const handle of this.handles()) {
      const far = Math.hypot(handle.x * this.view.scale + this.view.x - p.x, handle.y * this.view.scale + this.view.y - p.y);
      if (far <= near) {
        near = far;
        best = handle;
      }
    }
    return best;
  }
  shapeAt(p, touch) {
    const reach = (touch ? 14 : 6) / this.view.scale;
    const order = [...this.shapes].sort((a, b) => Number(b.kind === "redact" || b.kind === "spotlight") - Number(a.kind === "redact" || a.kind === "spotlight")).reverse();
    return order.find((shape) => hit(shape, p.x, p.y, reach) === 2) ?? order.find((shape) => hit(shape, p.x, p.y, reach) === 1);
  }
  fresh(p) {
    const kind = this.tool, base = { id: newId(), color: this.own[kind] ?? this.color, size: this.sizeFor(kind, this.level) }, area = { x: p.x, y: p.y, w: 0, h: 0 };
    switch (kind) {
      case "arrow":
      case "line":
        return { ...base, kind, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
      case "pen":
      case "highlight":
        return { ...base, kind, points: [p.x, p.y] };
      case "step":
        return { ...base, kind, x: p.x, y: p.y };
      case "redact":
        return { ...base, ...area, kind, style: this.redactStyle };
      case "spotlight":
        return { ...base, ...area, kind };
      default:
        return { ...base, ...area, kind, filled: this.filled };
    }
  }
  startPinch() {
    if (this.drag?.kind === "draw") {
      const { shape } = this.drag;
      this.shapes = this.shapes.filter((other) => other !== shape);
    }
    this.drag = null;
    const [a, b] = [...this.pointers.values()], at = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale: this.view.scale, at };
    this.draw();
  }
  movePinch() {
    if (this.pointers.size < 2 || !this.pinch) return;
    const [a, b] = [...this.pointers.values()], at = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.view.x += at.x - this.pinch.at.x;
    this.view.y += at.y - this.pinch.at.y;
    this.pinch.at = at;
    this.zoom(this.pinch.scale * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.distance / this.view.scale, at);
  }
  // Writing --------------------------------------------------------------------------------------------------------
  startWriting(shape, fresh) {
    this.drag = null;
    if (fresh) this.shapes = [...this.shapes, shape];
    this.selected = shape.id;
    this.writing = { id: shape.id, fresh };
    this.typing.value = shape.text;
    this.typing.hidden = false;
    this.refresh();
    this.placeTyping();
    this.typing.focus({ preventScroll: true });
  }
  typed() {
    const shape = this.current();
    if (!this.writing || shape?.kind !== "text") return;
    this.change({ ...shape, text: this.typing.value });
    this.placeTyping();
  }
  placeTyping() {
    const shape = this.current();
    if (!this.writing || shape?.kind !== "text") return;
    const { scale, x, y } = this.view, { w, h } = textLines(shape), { style } = this.typing;
    style.left = `${shape.x * scale + x}px`;
    style.top = `${shape.y * scale + y}px`;
    style.width = `${(w + shape.size * 0.6) * scale}px`;
    style.height = `${h * scale}px`;
    style.fontSize = `${shape.size * scale}px`;
    style.fontFamily = FONT;
    style.color = shape.color;
    const halo = against(shape.color), r = Math.max(1, shape.size * scale * 0.06);
    style.textShadow = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([a, b]) => `${a * r}px ${b * r}px 0 ${halo}`).join(",");
  }
  /** Ends typing: what was typed becomes part of the picture. */
  write() {
    const { writing } = this;
    if (!writing) return;
    this.writing = null;
    this.typing.hidden = true;
    const shape = this.shapes.find((other) => other.id === writing.id);
    if (shape?.kind === "text") {
      const text = this.typing.value.replace(/\s+$/, "");
      if (text) this.change({ ...shape, text });
      else {
        this.shapes = this.shapes.filter((other) => other !== shape);
        this.selected = null;
      }
    }
    this.commit();
  }
  /** Without a mouse: Enter puts the tool's shape in the middle, the arrow keys move it, Alt and the arrow keys size it. */
  addInTheMiddle() {
    if (this.tool === "select" || this.tool === "crop") return;
    const at = this.toImage({ x: this.stage.clientWidth / 2, y: this.stage.clientHeight / 2 }), r = this.kept(), wide = Math.min(r.w, r.h) * 0.25;
    if (this.tool === "text") {
      const size = this.sizeFor("text", this.level);
      return this.startWriting({ id: newId(), kind: "text", x: at.x - wide / 2, y: at.y - size / 2, text: "", color: this.color, size }, true);
    }
    const shape = this.fresh(at);
    if (isLine(shape)) Object.assign(shape, { x1: at.x - wide, y1: at.y + wide / 2, x2: at.x, y2: at.y });
    else if (isStroke(shape)) shape.points = [at.x - wide, at.y, at.x + wide, at.y];
    else if ("w" in shape) Object.assign(shape, { x: at.x - wide, y: at.y - wide / 2, w: wide * 2, h: wide });
    this.shapes = [...this.shapes, shape];
    this.selected = shape.id;
    this.say.textContent = this.t[shape.kind];
    this.commit();
  }
  // Painting the screen --------------------------------------------------------------------------------------------
  draw() {
    if (!this.frame && !this.gone) this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.paintScreen();
    });
  }
  paintScreen() {
    const width = this.stage.clientWidth, height = this.stage.clientHeight, dense = Math.min(3, window.devicePixelRatio || 1), ctx = this.canvas.getContext("2d");
    if (!ctx || !width || !height) return;
    if (this.canvas.width !== Math.round(width * dense) || this.canvas.height !== Math.round(height * dense)) {
      this.canvas.width = Math.round(width * dense);
      this.canvas.height = Math.round(height * dense);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.image) return;
    const { scale, x, y } = this.view, r = this.shown(), at = { x: r.x * scale + x, y: r.y * scale + y, w: r.w * scale, h: r.h * scale };
    ctx.setTransform(dense, 0, 0, dense, 0, 0);
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#fff";
    ctx.fillRect(at.x, at.y, at.w, at.h);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(at.x, at.y, at.w, at.h);
    ctx.clip();
    ctx.setTransform(scale * dense, 0, 0, scale * dense, x * dense, y * dense);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    paint(ctx, this.picture(), this.writing?.id);
    ctx.restore();
    ctx.setTransform(dense, 0, 0, dense, 0, 0);
    const accent = getComputedStyle(this.root).getPropertyValue("--accent").trim() || "#0075de";
    if (this.tool === "crop") {
      const c = this.kept(), b = { x: c.x * scale + x, y: c.y * scale + y, w: c.w * scale, h: c.h * scale };
      ctx.fillStyle = "rgba(8, 12, 22, 0.55)";
      ctx.beginPath();
      ctx.rect(at.x, at.y, at.w, at.h);
      ctx.rect(b.x, b.y, b.w, b.h);
      ctx.fill("evenodd");
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const third of [1 / 3, 2 / 3]) {
        ctx.moveTo(b.x + b.w * third, b.y);
        ctx.lineTo(b.x + b.w * third, b.y + b.h);
        ctx.moveTo(b.x, b.y + b.h * third);
        ctx.lineTo(b.x + b.w, b.y + b.h * third);
      }
      ctx.stroke();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    }
    const shape = this.current();
    if (shape && !this.writing && !this.drag && shape.kind !== "arrow" && shape.kind !== "line") {
      const b = boundsOf(shape), pad = isStroke(shape) ? shape.size / 2 : shape.kind === "text" ? shape.size * 0.12 : 0;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect((b.x - pad) * scale + x, (b.y - pad) * scale + y, (b.w + pad * 2) * scale, (b.h + pad * 2) * scale);
      ctx.setLineDash([]);
    }
    if (!this.drag || this.drag.kind === "handle") for (const handle of this.handles()) {
      ctx.beginPath();
      ctx.arc(handle.x * scale + x, handle.y * scale + y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }
  }
  /** Puts the keyboard on the picture. */
  focus() {
    this.stage.focus({ preventScroll: true });
  }
  /** Takes the editor off the page. */
  destroy() {
    this.gone = true;
    this.loading += 1;
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
    this.dark?.removeEventListener?.("change", this.retheme);
    this.shadow.replaceChildren();
    this.source = this.image = null;
    this.shapes = [];
  }
};
function straight(from, to) {
  const angle = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) * (Math.PI / 4), far = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + Math.cos(angle) * far, y: from.y + Math.sin(angle) * far };
}

// ../annotate/src/index.ts
function createAnnotator(element, image, options) {
  const editor = new Annotator(element, options);
  if (image) void editor.load(image).catch(() => {
  });
  return editor;
}
async function annotate(image, options = {}) {
  const host = document.createElement("div"), shadow = host.attachShadow({ mode: "open" }), dialog = document.createElement("dialog"), inner = document.createElement("div");
  const before = document.activeElement, page = document.documentElement, scrolled = page.style.overflow;
  dress(shadow);
  inner.style.height = "100%";
  dialog.append(inner);
  shadow.append(dialog);
  let editor, failed;
  const close = () => {
    editor?.destroy();
    if (dialog.open) dialog.close();
    host.remove();
    page.style.overflow = scrolled;
    before?.focus?.({ preventScroll: true });
  };
  try {
    return await new Promise((resolve, reject) => {
      const leave = () => {
        if (failed) return reject(failed);
        options.onCancel?.();
        resolve(null);
      };
      editor = new Annotator(inner, {
        ...options,
        onSave: async (result) => {
          await options.onSave?.(result);
          resolve(result);
        },
        onCancel: leave
      });
      dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        if (!editor?.changed && options.cancelButton !== false) leave();
      });
      dialog.addEventListener("keydown", (event) => event.stopPropagation());
      dialog.setAttribute("aria-label", options.strings?.picture ?? "SnapApp Annotate");
      document.body.append(host);
      dialog.showModal();
      page.style.overflow = "hidden";
      editor.load(image).then(() => editor?.focus(), (error) => {
        failed = error;
        if (options.cancelButton === false) reject(error);
      });
    });
  } finally {
    close();
  }
}
async function annotateScreen(options = {}) {
  const picture = canCaptureScreen() ? await captureScreen() : await pickImage();
  return picture ? annotate(picture, options) : null;
}
export {
  Annotator,
  COLORS,
  TOOLS,
  annotate,
  annotateScreen,
  canCaptureScreen,
  captureScreen,
  createAnnotator,
  imageFrom,
  languages,
  pickImage,
  verifyLicense
};
