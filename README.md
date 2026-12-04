# Nişan davetiyesi

16 Ocak 2027, 19.00–23.00 · Çamlıca Köşk, Cam Salon

## Yerel önizleme

Klasördeki `index.html` dosyasını tarayıcıda açın. HTTP üzerinden denemek için proje klasöründe `python3 -m http.server 8000` çalıştırıp `http://localhost:8000/` adresini açın.

## Paylaşım bağlantılarını üretme

```sh
python3 publish.py https://donnerzeus.github.io/nisan/ dist 'Özge ve Çağrı' 'Yılmaz ailesi'
```

Komut herkese yönelik bir davetiye ve her hitap için ayrı bir sayfa üretir. Bağlantıları terminale yazar. Bir kişi, çift veya aileyi tırnak içinde tek bir değer olarak yazın. Aynı hitap yeniden üretildiğinde URL değişmez. Yeni bir sürüm oluşturmak için boş bir çıktı klasörü seçin ve yayınlanacak hitapların tamamını girin.

Her sayfanın ilk HTML yanıtı kendi Open Graph başlığını ve ortak kart görselinin tam adresini içerir. Başlıktaki hitap WhatsApp'ın bağlantı önizlemesini oluştururken okunabilir. Görselin ve sayfaların internete açık olması gerekir. Davetli adları oluşturulan sayfaların HTML'inde görünür. Yalnızca paylaşmak istediğiniz hitap biçimini kullanın. Bağlantı başkasına iletilirse aynı hitap görünür.

## Yayın

`main` dalına her gönderimde `.github/workflows/pages.yml` iş akışı `publish.py`'yi çalıştırır ve siteyi GitHub Pages'e yayınlar. Depo ayarlarında Pages kaynağı "GitHub Actions" olmalıdır.

Kişiye özel sayfalar `GUESTS` adlı depo sırrından üretilir. Her satıra bir hitap yazın:

```sh
gh secret set GUESTS < davetliler.txt
```

Sırrı güncelledikten sonra iş akışını Actions sekmesinden ya da `gh workflow run pages.yml` ile yeniden çalıştırın. İş akışı adları kayıtlara yazmaz. Bağlantıları görmek için aynı listeyle `publish.py`'yi yerelde boş bir klasöre çalıştırın: aynı hitap her zaman aynı URL'yi üretir. `davetliler.txt` dosyasını depoya eklemeyin.

Yayından sonra WhatsApp'ta bir örnek bağlantıyı mesaja yapıştırarak gerçek kartı kontrol edin.

## Paylaşım kartı

WhatsApp önizlemesindeki `art/paylasim-karti.jpg`, `art/paylasim-karti.html` dosyasından üretilir. Kartı değiştirdikten sonra proje klasöründe `python3 -m http.server 8766` çalıştırın ve görseli yeniden üretin:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --virtual-time-budget=4000 --window-size=1200,630 --screenshot=kart.png http://127.0.0.1:8766/art/paylasim-karti.html
sips -s format jpeg -s formatOptions 88 kart.png --out art/paylasim-karti.jpg
```

WhatsApp önizlemeleri önbelleğe alır. Kart değiştiğinde dosyaya yeni bir ad verin ve `publish.py` içindeki `ART` değerini güncelleyin.

## Yazı tipleri

Cormorant Garamond ve Pinyon Script `fonts/` altında bulunur ve SIL Open Font License ile dağıtılır (lisans metinleri aynı klasördedir).

Navigasyon düğmesi şu an salon adını Google Maps’e gönderir. Mekân giriş pini geldiğinde `index.html` içindeki bağlantıyı güncelleyip sayfaları yeniden üretin.
