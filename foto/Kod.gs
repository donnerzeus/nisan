// Nişan fotoğraf yükleme: misafirlerin gönderdiği dosyaları Drive'daki klasöre kaydeder.
// Kurulum adımları README.md'de, "Fotoğraf yükleme" bölümünde.

const KLASOR_ADI = 'Nişan Fotoğrafları';
const ANAHTAR = 'nisan-2027'; // foto/index.html içindeki ANAHTAR ile aynı olmalı
const EN_BUYUK = 35 * 1024 * 1024; // 35 MB

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.k !== ANAHTAR) throw new Error('Geçersiz istek');
    if (!/^(image|video)\//.test(d.type || '')) throw new Error('Sadece fotoğraf ve video yüklenebilir');
    const bytes = Utilities.base64Decode(d.data);
    if (bytes.length > EN_BUYUK) throw new Error('Dosya 35 MB’tan büyük');

    const temiz = s => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim();
    const kim = temiz(d.name).slice(0, 60);
    const zaman = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'HH.mm.ss');
    const ad = (kim ? kim + ' - ' : '') + zaman + ' - ' + (temiz(d.filename).slice(-80) || 'foto');

    klasor().createFile(Utilities.newBlob(bytes, d.type, ad));
    return cevap({ ok: true });
  } catch (err) {
    return cevap({ ok: false, error: String((err && err.message) || err) });
  }
}

function doGet() {
  return cevap({ ok: true });
}

// Kurulumda bir kez çalıştırın: izinleri onaylatır, klasörü oluşturur ve adresini kayıtlara yazar.
function kur() {
  Logger.log(klasor().getUrl());
}

function klasor() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('KLASOR');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (e) {}
  }
  const f = DriveApp.createFolder(KLASOR_ADI);
  props.setProperty('KLASOR', f.getId());
  return f;
}

function cevap(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
