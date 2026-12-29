// Nişan fotoğraf yükleme: misafirlerin gönderdiği dosyalar Drive'daki klasöre kaydedilir.
// Sayfa önce buradan bir yükleme adresi alır, dosyayı parça parça doğrudan Drive'a gönderir.
// Kurulum adımları README.md'de, "Fotoğraf yükleme" bölümünde.

const KLASOR_ADI = 'Nişan Fotoğrafları';
const ANAHTAR = 'nisan-2027'; // foto/index.html içindeki ANAHTAR ile aynı olmalı
const EN_BUYUK = 2 * 1024 * 1024 * 1024; // 2 GB
// Drive yükleme adresi yalnızca bu sitelerden gelen parçaları kabul eder
const SITELER = ['https://donnerzeus.com', 'https://www.donnerzeus.com', 'https://donnerzeus.github.io'];

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.k !== ANAHTAR) throw new Error('Geçersiz istek');
    if (!/^(image|video)\//.test(d.type || '')) throw new Error('Sadece fotoğraf ve video yüklenebilir');
    const site = SITELER.indexOf(d.origin) >= 0 ? d.origin : 'https://donnerzeus.github.io';
    const boyut = Number(d.size);
    if (!(boyut > 0)) throw new Error('Dosya boş');
    if (boyut > EN_BUYUK) throw new Error('Dosya 2 GB’tan büyük');

    const temiz = s => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim();
    const kim = temiz(d.name).slice(0, 60);
    const zaman = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'HH.mm.ss');
    const ad = (kim ? kim + ' - ' : '') + zaman + ' - ' + (temiz(d.filename).slice(-80) || 'foto');

    const res = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
      method: 'post',
      contentType: 'application/json; charset=UTF-8',
      headers: {
        Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
        'X-Upload-Content-Type': d.type,
        'X-Upload-Content-Length': String(boyut),
        Origin: site,
      },
      payload: JSON.stringify({ name: ad, mimeType: d.type, parents: [klasor().getId()] }),
      muteHttpExceptions: true,
    });
    const url = res.getHeaders()['Location'] || res.getHeaders()['location'];
    if (res.getResponseCode() !== 200 || !url) {
      console.error(res.getResponseCode() + ' ' + res.getContentText());
      throw new Error('Yükleme başlatılamadı');
    }
    return cevap({ ok: true, url: url });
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
