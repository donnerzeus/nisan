# Nişan davetiyesi

16 Ocak 2027, 19.00–23.00 · Çamlıca Köşk, Cam Salon

## Yerel önizleme

Klasördeki `index.html` dosyasını tarayıcıda açın. HTTP üzerinden denemek için proje klasöründe `python3 -m http.server 8000` çalıştırıp `http://localhost:8000/` adresini açın.

## Paylaşım bağlantılarını üretme

```sh
pip install -r requirements.txt
python3 publish.py https://donnerzeus.github.io/nisan/ dist 'Özge ve Çağrı' 'Yılmaz ailesi'
```

Komut herkese yönelik bir davetiye ve her hitap için ayrı bir sayfa üretir. Bağlantıları terminale yazar. Bir kişi, çift veya aileyi tırnak içinde tek bir değer olarak yazın. Aynı hitap yeniden üretildiğinde URL değişmez. Yeni bir sürüm oluşturmak için boş bir çıktı klasörü seçin ve yayınlanacak hitapların tamamını girin.

Her sayfanın ilk HTML yanıtı kendi Open Graph başlığını ve kendi kart görselinin tam adresini içerir. Başlık yalnızca hitaptır ve WhatsApp'ın bağlantı önizlemesini oluştururken okunabilir. Görselin ve sayfaların internete açık olması gerekir. Davetli adları oluşturulan sayfaların HTML'inde görünür. Yalnızca paylaşmak istediğiniz hitap biçimini kullanın. Bağlantı başkasına iletilirse aynı hitap görünür.

## Yayın

`main` dalına her gönderimde `.github/workflows/pages.yml` iş akışı `publish.py`'yi çalıştırır ve siteyi GitHub Pages'e yayınlar. Depo ayarlarında Pages kaynağı "GitHub Actions" olmalıdır.

Kişiye özel sayfalar `GUESTS` adlı depo sırrından üretilir. Her satıra bir hitap yazın:

```sh
gh secret set GUESTS < davetliler.txt
```

Sırrı güncelledikten sonra iş akışını Actions sekmesinden ya da `gh workflow run pages.yml` ile yeniden çalıştırın. İş akışı adları kayıtlara yazmaz. Bağlantıları görmek için aynı listeyle `publish.py`'yi yerelde boş bir klasöre çalıştırın: aynı hitap her zaman aynı URL'yi üretir. `davetliler.txt` dosyasını depoya eklemeyin.

Yayından sonra WhatsApp'ta bir örnek bağlantıyı mesaja yapıştırarak gerçek kartı kontrol edin.

## Paylaşım kartı

WhatsApp önizlemesindeki kart her sayfa için ayrı üretilir: genel sayfa için isimsiz, kişiye özel sayfalar için "Sevgili …," satırıyla. `publish.py`, `art/paylasim-karti.html` şablonunu Chrome ile 1200×630 boyutunda görüntüler ve sayfanın yanına `kart.jpg` olarak kaydeder. Uzun hitaplar tek satıra sığana kadar küçülür.

Yerelde çalıştırmak için Chrome ve `pip install -r requirements.txt` gerekir. Chrome başka bir yerdeyse yolunu `CHROME` ortam değişkeniyle verin.

## Yazı tipleri

Cormorant Garamond ve Pinyon Script `fonts/` altında bulunur ve SIL Open Font License ile dağıtılır (lisans metinleri aynı klasördedir).

Yol tarifi düğmesi salonun açık adresini Google Maps’e gönderir. Mekân giriş pini geldiğinde `index.html` içindeki bağlantıyı güncelleyin.
