/* Örnek menü verisi — admin panelinden tamamen değiştirilebilir. Fiyatlar örnek amaçlıdır. */
window.SEED = (() => {
  const settings = {
    name: "Green Light",
    subtitle: "Lounge · Bistro · Cafe",
    heroLabel: "Hoş geldiniz",
    heroTitle: "Sabah kahvaltısından gece sohbetine",
    heroText: "Taze hazırlanan tabaklar, ferah içecekler ve keyifli bir lounge atmosferi.",
    announcement: "Hafta içi 08:00–12:00 arası kahvaltıya çay sınırsız.",
    address: "Paşabey Otel zemin kat, İstanbul",
    phone: "0 (212) 000 00 00",
    hours: "Pazartesi – Cumartesi: 07:30 – 01:00\nPazar: 09:00 – 01:00",
    instagram: "greenlightlounge",
    whatsapp: "",
    mapQuery: "",
    wifi: "GreenLight_Misafir",
    currency: "₺",
    footerNote: "Fiyatlarımıza KDV dahildir. Servis, masa veya kuver ücreti alınmaz. Görseller temsilidir.",
    healthIntro: "Ürünlerimizin içerik, alerjen ve enerji bilgilerini her ürünün detayında bulabilirsiniz. Gıda alerjiniz veya intoleransınız varsa lütfen siparişten önce personelimize bildirin.",
    allergenNote: "Tüm ürünlerimiz aynı mutfakta hazırlandığı için alerjen içermeyen ürünlerde de eser miktarda çapraz bulaşma olabilir.",
    energyNote: "Enerji değerleri bir porsiyon içindir ve yaklaşık değerlerdir. Yetişkinlerin günlük ortalama enerji ihtiyacı yaklaşık 2000 kcal'dir.",
    alcoholNote: "Menümüzdeki yiyecek ve içecekler alkol ve domuz kaynaklı bileşen içermez; içeren bir ürün olursa ürün bilgisinde ayrıca belirtilir.",
    qrNote: "Karekodu kullanamayan misafirlerimize içerik, alerjen ve fiyat bilgileri personelimiz tarafından basılı olarak sunulur.",
    colorMain: "#1f6b5a",
    colorAccent: "#d9b36a",
    logo: ""
  };
  const C = [
    ["kahvalti", "Kahvaltı", "kahvalti"],
    ["baslangic", "Başlangıçlar", "corba"],
    ["salata", "Salatalar", "keci"],
    ["ana", "Ana Yemekler", "bonfile"],
    ["makarna", "Makarnalar", "alfredo"],
    ["pizza", "Pizzalar", "margherita"],
    ["burger", "Burgerler", "cheddar"],
    ["tatli", "Tatlılar", "sufle"],
    ["sicak", "Sıcak İçecekler", "latte"],
    ["soguk", "Soğuk İçecekler", "limonata"],
    ["mocktail", "Mocktail & Shake", "mojito"],
    ["nargile", "Nargile", "nargile", "Nargile 18 yaşını doldurmamış kişilere sunulmaz. Tütün ürünleri sağlığınıza ciddi zarar verir."]
  ];
  const categories = C.map(([id, name, art, warning], i) => ({ id, name, image: "assets/photos/" + art + ".jpg", warning: warning || "", active: true, order: i }));

  // [kategori, ad, açıklama, fiyat, görsel, etiketler, öneri]
  const P = [
    ["kahvalti", "Green Light Kahvaltı Tabağı", "Sahanda yumurta, beyaz peynir, kaşar, zeytin, domates, salatalık, bal-kaymak, reçel ve sepet ekmek", 650, "kahvalti", ["Vejetaryen"], true],
    ["kahvalti", "Serpme Kahvaltı (2 kişilik)", "20 çeşit soğuk ve sıcak lezzet, sınırsız çay", 1450, "serpme", ["Paylaşmalık"], false],
    ["kahvalti", "Menemen", "Domates, biber ve köy yumurtası; isteğe göre soğanlı", 320, "menemen", ["Vejetaryen"], false],
    ["kahvalti", "Sucuklu Yumurta", "Bakır sahanda kasap sucuk ve iki yumurta", 340, "sucuk", [], false],
    ["kahvalti", "Peynirli Omlet", "Üç yumurta, kaşar ve beyaz peynir, yeşillik", 290, "omlet", ["Vejetaryen"], false],
    ["baslangic", "Mercimek Çorbası", "Limon ve kıtır ekmek ile", 220, "corba", ["Vegan"], false],
    ["baslangic", "Peynirli Kol Böreği", "Ev açması yufka, beyaz peynir ve maydanoz; 2 dilim", 240, "borek", ["Vejetaryen"], false],
    ["baslangic", "Çıtır Patates", "Baharatlı ev kesim patates, ketçap ve mayonez", 210, "patates", ["Vegan"], false],
    ["baslangic", "Paylaşmalık Atıştırma Tabağı", "Soğan halkası, çıtır tavuk, patates ve soslar", 520, "atistirma", ["Paylaşmalık"], false],
    ["salata", "Green Light Salata", "Roka, kıvırcık, keçi peyniri, ceviz, nar ve narenciye sos", 380, "keci", ["Vejetaryen", "Yeni"], true],
    ["salata", "Tavuklu Sezar", "Izgara tavuk, marul, parmesan, kruton ve sezar sos", 420, "sezar", [], false],
    ["salata", "Akdeniz Salatası", "Domates, salatalık, biber, zeytin, beyaz peynir, zeytinyağı", 340, "akdeniz", ["Vejetaryen"], false],
    ["ana", "Izgara Köfte", "Kasap köfte, közlenmiş biber, pilav ve patates", 520, "kofte", [], false],
    ["ana", "Dana Bonfile", "200 g, demi-glace sos, fırın patates ve sotelenmiş sebze", 980, "bonfile", ["Şefin imzası"], true],
    ["ana", "Tavuk Şiş", "Marine edilmiş tavuk göğsü, bulgur pilavı ve közde sebze", 480, "sis", [], false],
    ["ana", "Izgara Levrek", "Roka, kırmızı soğan ve limon eşliğinde", 690, "levrek", [], false],
    ["ana", "Kremalı Mantarlı Tavuk", "Tavuk sote, mantar, krema sos ve pilav", 490, "mantarli", [], false],
    ["makarna", "Fettuccine Alfredo", "Tavuk, mantar, krema ve parmesan", 420, "alfredo", [], false],
    ["makarna", "Penne Arrabbiata", "Acılı domates sos, sarımsak ve fesleğen", 360, "arrabbiata", ["Vegan", "Acı"], false],
    ["makarna", "Karidesli Linguine", "Tereyağında karides, limon kabuğu ve maydanoz", 560, "karides", ["Şefin imzası"], true],
    ["makarna", "Pesto Penne", "Fesleğen pesto, çam fıstığı ve parmesan", 390, "pesto", ["Vejetaryen"], false],
    ["pizza", "Margherita", "Domates sos, mozzarella ve taze fesleğen", 410, "margherita", ["Vejetaryen"], false],
    ["pizza", "Karışık Pizza", "Sucuk, salam, mantar, biber, zeytin ve mozzarella", 480, "karisik", [], false],
    ["pizza", "Dört Peynirli", "Mozzarella, cheddar, parmesan ve rokfor", 470, "dortpeynir", ["Vejetaryen"], false],
    ["burger", "Klasik Burger", "150 g dana köfte, marul, domates, turşu ve özel sos; patates ile", 450, "klasikb", [], false],
    ["burger", "Cheddar Burger", "Çift cheddar, karamelize soğan; patates ile", 490, "cheddar", [], true],
    ["burger", "Mantarlı Trüf Burger", "Sote mantar, trüf mayonez, İsviçre peyniri; patates ile", 540, "mantarb", ["Yeni"], false],
    ["burger", "Çıtır Tavuk Burger", "Çıtır tavuk göğsü, coleslaw ve acı mayonez; patates ile", 420, "tavukb", ["Acı"], false],
    ["tatli", "Limonlu Cheesecake", "Ev yapımı, limon sos ve taze meyve", 280, "cheesecake", [], true],
    ["tatli", "Sufle", "Akışkan bitter çikolata, vanilyalı dondurma ile", 260, "sufle", [], false],
    ["tatli", "Tiramisu", "Mascarpone, kakao ve espresso", 270, "tiramisu", [], false],
    ["tatli", "Dondurma (3 top)", "Vanilya, çilek ve çikolata", 190, "dondurma", ["Vejetaryen"], false],
    ["sicak", "Çay", "İnce belli bardakta", 45, "cay", [], false],
    ["sicak", "Fincan Çay", "Büyük boy demlik çay", 70, "fincancay", [], false],
    ["sicak", "Americano", "Çift shot espresso ve sıcak su", 140, "americano", [], false],
    ["sicak", "Caffè Latte", "Espresso ve buharla ısıtılmış süt", 160, "latte", [], false],
    ["sicak", "Cappuccino", "Espresso, süt ve yoğun köpük", 160, "cappuccino", [], false],
    ["sicak", "Sıcak Çikolata", "Bitter çikolata ve marshmallow", 170, "sicakcik", [], false],
    ["sicak", "Bitki Çayı", "Ihlamur, adaçayı veya kış çayı", 110, "bitki", ["Vegan"], false],
    ["soguk", "Ev Yapımı Limonata", "Taze sıkım limon ve nane", 150, "limonata", ["Vegan"], false],
    ["soguk", "Çilekli Limonata", "Çilek püresi, limon ve soda", 170, "cilekli", ["Vegan"], false],
    ["soguk", "Taze Portakal Suyu", "Günlük sıkım, 330 ml", 160, "portakal", ["Vegan"], false],
    ["soguk", "Ice Latte", "Espresso, soğuk süt ve buz", 175, "icelatte", [], false],
    ["soguk", "Ayran", "Köpüklü, 300 ml", 70, "ayran", [], false],
    ["soguk", "Su", "500 ml", 40, "su", [], false],
    ["soguk", "Maden Suyu", "Sade veya meyveli", 60, "soda", [], false],
    ["mocktail", "Green Light Mojito", "Lime, taze nane, elma suyu ve soda (alkolsüz)", 220, "mojito", ["Yeni"], true],
    ["mocktail", "Passion Fresh", "Çarkıfelek, portakal ve vanilya şurubu", 230, "passion", [], false],
    ["mocktail", "Berry Breeze", "Orman meyveleri, limon ve tonik", 230, "berry", [], false],
    ["mocktail", "Çilekli Milkshake", "Dondurma, süt ve çilek", 210, "milkshake", [], false],
    ["mocktail", "Muzlu Smoothie", "Muz, yoğurt, bal ve yulaf", 195, "smoothie", ["Vejetaryen"], false],
    ["nargile", "Klasik Nargile", "Elma, nane, üzüm veya şeftali aroması", 450, "nargile", ["18+"], false],
    ["nargile", "Premium Nargile", "Özel karışım aromalar, buzlu hortum", 600, "premium", ["18+"], true],
    ["nargile", "Meyveli Lüle", "Mevsim meyvesinden hazırlanan lüle (ek ücret)", 150, "lule", ["18+"], false]
  ];
  /* Örnek alerjen bilgileri (tipik tariflere göre) — işletme kendi tariflerine göre panelden kontrol etmelidir */
  const A = "yumurta,sut,gluten|yumurta,sut,gluten,susam|yumurta|yumurta|yumurta,sut|gluten,kereviz|gluten,sut,yumurta||gluten,yumurta,sut|sut,kuruyemis|gluten,sut,yumurta,balik,hardal|sut|gluten,yumurta|sut|sut,gluten|balik|sut|gluten,sut,yumurta|gluten|gluten,kabuklu,sut|gluten,sut,kuruyemis|gluten,sut|gluten,sut|gluten,sut|gluten,yumurta,hardal,susam|gluten,sut,yumurta,hardal,susam|gluten,sut,yumurta,susam|gluten,yumurta,sut,susam|gluten,sut,yumurta|gluten,sut,yumurta|gluten,sut,yumurta|sut||||sut|sut|sut|||||sut|sut||||||sut|sut,gluten|||".split("|");
  const products = P.map(([categoryId, name, desc, price, art, tags, featured], i) => ({
    id: "p" + (i + 1), categoryId, name, desc, price, image: "assets/photos/" + art + ".jpg", tags, featured, active: true, order: i,
    allergens: (A[i] || "").split(",").filter(Boolean), kcal: null, alcohol: false, pork: false
  }));
  return { version: 1, settings, categories, products };
})();
