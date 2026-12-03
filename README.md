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

GitHub Pages bu depoda `main` dalındaki `docs/` klasöründen yayınlanır. Yeni bir yayın hazırladığınızda `dist/` içeriğini `docs/` altında güncelleyin. Yayından sonra WhatsApp'ta bir örnek bağlantıyı mesaja yapıştırarak gerçek kartı kontrol edin.

Navigasyon düğmesi şu an salon adını Google Maps’e gönderir. Mekân giriş pini geldiğinde `index.html` içindeki bağlantıyı güncelleyip sayfaları yeniden üretin.
