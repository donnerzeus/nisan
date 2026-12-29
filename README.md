# Nişan davetiyesi

16 Ocak 2027, 19.00–23.00 · Çamlıca Köşk, Cam Salon

## Yerel önizleme

Klasördeki `index.html` dosyasını tarayıcıda açın. HTTP üzerinden denemek için proje klasöründe `python3 -m http.server 8000` çalıştırıp `http://localhost:8000/` adresini açın.

## Paylaşım bağlantılarını üretme

```sh
pip install -r requirements.txt
python3 publish.py https://donnerzeus.com/nisan/ dist 'Özge ve Çağrı' 'Yılmaz ailesi'
```

Komut herkese yönelik bir davetiye ve her hitap için ayrı bir sayfa üretir. Bağlantıları terminale yazar. Bir kişi, çift veya aileyi tırnak içinde tek bir değer olarak yazın. Aynı hitap yeniden üretildiğinde URL değişmez. Yeni bir sürüm oluşturmak için boş bir çıktı klasörü seçin ve yayınlanacak hitapların tamamını girin.

Her sayfanın ilk HTML yanıtı kendi Open Graph başlığını ve kendi kart görselinin tam adresini içerir. Başlık yalnızca hitaptır ve WhatsApp'ın bağlantı önizlemesini oluştururken okunabilir. Görselin ve sayfaların internete açık olması gerekir. Davetli adları oluşturulan sayfaların HTML'inde görünür. Yalnızca paylaşmak istediğiniz hitap biçimini kullanın. Bağlantı başkasına iletilirse aynı hitap görünür.

## Yayın

`main` dalına her gönderimde `.github/workflows/pages.yml` iş akışı `publish.py`'yi çalıştırır ve siteyi GitHub Pages'e yayınlar. Depo ayarlarında Pages kaynağı "GitHub Actions" olmalıdır.

## Davetli ekleme

```sh
python3 davet.py "Onur Karakuzu" "Duygu Demirel"
```

Komut adları `davetliler.txt` listesine ekler, listeyi `GUESTS` depo sırrına yazar, yayını başlatır, bitmesini bekler ve her yeni sayfanın canlıda açıldığını doğruladıktan sonra bağlantıları yazar. Listede zaten olan adlar için yayın yapmadan bağlantıyı verir. Bütün bağlantıları görmek için `python3 davet.py` yeterlidir. `gh` ile oturum açılmış olmalıdır.

`davetliler.txt` git dışında tutulur ve listenin tek okunabilir kopyasıdır: GitHub sırların değerini geri vermez. İş akışı adları kayıtlara yazmaz. Aynı hitap her zaman aynı URL'yi üretir.

Yayından sonra WhatsApp'ta bir örnek bağlantıyı mesaja yapıştırarak gerçek kartı kontrol edin.

## Paylaşım kartı

WhatsApp önizlemesindeki kart her sayfa için ayrı üretilir: genel sayfa için isimsiz, kişiye özel sayfalar için "Sevgili …," satırıyla. `publish.py`, `art/paylasim-karti.html` şablonunu Chrome ile 1200×630 boyutunda görüntüler ve sayfanın yanına `kart.jpg` olarak kaydeder. Uzun hitaplar tek satıra sığana kadar küçülür.

Yerelde çalıştırmak için Chrome ve `pip install -r requirements.txt` gerekir. Chrome başka bir yerdeyse yolunu `CHROME` ortam değişkeniyle verin.

## Yazı tipleri

Cormorant Garamond ve Pinyon Script `fonts/` altında bulunur ve SIL Open Font License ile dağıtılır (lisans metinleri aynı klasördedir).

Yol tarifi düğmesi salonun açık adresini Google Maps’e gönderir. Mekân giriş pini geldiğinde `index.html` içindeki bağlantıyı güncelleyin.

## Fotoğraf yükleme

`https://donnerzeus.com/nisan/foto/` misafirlerin fotoğraf ve video gönderdiği sayfadır (QR bu adrese gider). Dosyalar Google Apps Script üzerinden Drive'daki "Nişan Fotoğrafları" klasörüne kaydedilir; misafir giriş yapmaz.

Kurulum (bir kez, kişisel Google hesabıyla):

1. script.google.com → Yeni proje. `foto/Kod.gs` içeriğini yapıştırın, kaydedin.
2. Üstten `kur` fonksiyonunu seçip Çalıştır'a basın, izinleri onaylayın. Klasör oluşur.
3. Dağıt → Yeni dağıtım → Tür: Web uygulaması. Yürüten: Ben. Erişimi olanlar: Herkes. Dağıt.
4. Çıkan `https://script.google.com/macros/s/…/exec` adresini `foto/index.html` içindeki `ENDPOINT` değerine yazın ve gönderin.

`Kod.gs` değişirse "Dağıtımları yönet → Düzenle → Yeni sürüm" ile güncelleyin; adres aynı kalır.

## Katılım (LCV)

Davetiyedeki "Katılım durumu" formu cevapları aynı Apps Script'e gönderir. Cevaplar Drive'daki `Nişan LCV.csv` dosyasına yazılır (Zaman, Davetli, Cevap, Kişi, Not, Sayfa). Kişisel sayfalarda davetli adı sayfadaki selamlamadan alınır, genel sayfada misafire sorulur. Aynı davetli tekrar gönderirse satırı güncellenir. CSV, Google E-Tablolar veya Excel ile açılabilir.
