#target illustrator

(function () {
  var root = new Folder('/Users/kieljared/TML-new');
  var manifestFile = new File(root.fsName + '/exports/manifest.json');
  if (!manifestFile.exists) {
    alert('manifest.json not found. Run section captures first.');
    return;
  }

  manifestFile.open('r');
  var manifest = JSON.parse(manifestFile.read());
  manifestFile.close();

  var outAi = new File(root.fsName + '/TML-homepage.ai');
  var sectionsDir = root.fsName + '/exports/sections';

  var brandColors = [
    { name: 'TML / Crushed Purple', hex: '#6a2771' },
    { name: 'TML / Purple Deep', hex: '#3a164d' },
    { name: 'TML / Mocha Mousse', hex: '#a47864' },
    { name: 'TML / Mocha Light', hex: '#c49b8a' },
    { name: 'TML / Soft Cream', hex: '#f5efe2' },
    { name: 'TML / Cream Warm', hex: '#faf8f5' },
    { name: 'TML / Cherry Red', hex: '#993333' },
    { name: 'TML / Ink', hex: '#1a1024' },
    { name: 'TML / Shady Character', hex: '#4c4b50' },
  ];

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    return [
      parseInt(hex.substring(0, 2), 16),
      parseInt(hex.substring(2, 4), 16),
      parseInt(hex.substring(4, 6), 16),
    ];
  }

  function makeRgb(hex) {
    var rgb = hexToRgb(hex);
    var col = new RGBColor();
    col.red = rgb[0];
    col.green = rgb[1];
    col.blue = rgb[2];
    return col;
  }

  function addSwatch(doc, name, hex) {
    try {
      doc.swatches.getByName(name);
      return;
    } catch (e) {}
    var sw = doc.swatches.add();
    sw.name = name;
    sw.color = makeRgb(hex);
  }

  var first = manifest.sections[0];
  var doc = app.documents.add(
    DocumentColorSpace.RGB,
    first.width,
    first.height
  );
  doc.rulerUnits = RulerUnits.Pixels;

  while (doc.layers.length > 1) {
    doc.layers[doc.layers.length - 1].remove();
  }
  doc.layers[0].name = '00 — Reference Screenshots';

  var layerRefs = doc.layers[0];
  var layerChips = doc.layers.add();
  layerChips.name = 'Brand — Color Chips';

  var chipX = 40;
  var chipY = -40;
  var chipSize = 48;
  var chipGap = 12;
  for (var c = 0; c < brandColors.length; c++) {
    var bc = brandColors[c];
    var rect = layerChips.pathItems.rectangle(
      chipY + chipSize,
      chipX + c * (chipSize + chipGap),
      chipSize,
      chipSize
    );
    rect.fillColor = makeRgb(bc.hex);
    rect.stroked = false;
    addSwatch(doc, bc.name, bc.hex);
  }

  var gap = 80;
  var yTop = 0;

  for (var i = 0; i < manifest.sections.length; i++) {
    var sec = manifest.sections[i];
    var imgFile = new File(sectionsDir + '/' + sec.fileName);
    if (!imgFile.exists) {
      continue;
    }

    var w = sec.width;
    var h = sec.height;
    var abRect = [0, yTop + h, w, yTop];
    var ab;
    if (i === 0) {
      doc.artboards[0].artboardRect = abRect;
      ab = doc.artboards[0];
    } else {
      doc.artboards.add(abRect);
      ab = doc.artboards[doc.artboards.length - 1];
    }
    ab.name = sec.name;

    var placed = layerRefs.placedItems.add();
    placed.file = imgFile;
    placed.position = [0, yTop + h];
    placed.name = sec.name;

    yTop += h + gap;
  }

  var layerNotes = doc.layers.add();
  layerNotes.name = 'Notes';
  var note = layerNotes.textFrames.pointText([40, yTop + 40]);
  note.contents =
    'Taylor Made Law — Homepage (from index.html)\n' +
    'Generated: ' +
    new Date().toLocaleString() +
    '\n\n' +
    'Reference screenshots on layer "00 — Reference Screenshots".\n' +
    'Rebuild vector UI on layers above. Brand swatches in Swatches panel.';
  note.textRange.characterAttributes.size = 11;
  note.width = 720;

  doc.saveAs(outAi);
  alert('Saved:\n' + outAi.fsName + '\nArtboards: ' + doc.artboards.length);
})();
