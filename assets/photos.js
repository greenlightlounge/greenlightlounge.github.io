/* Hazır gerçek yemek fotoğrafları (Pexels lisansı: ticari kullanım serbest, atıf gerekmez).
   Görsel değeri: "assets/photos/anahtar.jpg" ya da panelden yüklenen "uploads/..." */
window.Photos = (() => {
  const LIST = {
    kahvalti: "Kahvaltı tabağı", serpme: "Serpme kahvaltı", menemen: "Menemen", sucuk: "Sucuklu yumurta", omlet: "Omlet",
    corba: "Mercimek çorbası", borek: "Kol böreği", patates: "Patates kızartması", atistirma: "Soğan halkası tabağı",
    keci: "Keçi peynirli salata", sezar: "Sezar salata", akdeniz: "Akdeniz salatası", kofte: "Izgara köfte", bonfile: "Bonfile",
    sis: "Tavuk şiş", levrek: "Izgara levrek", mantarli: "Mantarlı tavuk", alfredo: "Fettuccine alfredo", arrabbiata: "Penne arrabbiata",
    karides: "Karidesli linguine", pesto: "Pesto makarna", margherita: "Margherita pizza", karisik: "Karışık pizza", dortpeynir: "Dört peynirli pizza",
    klasikb: "Klasik burger", cheddar: "Cheddar burger", mantarb: "Mantarlı burger", tavukb: "Tavuk burger", cheesecake: "Limonlu cheesecake",
    sufle: "Sufle", tiramisu: "Tiramisu", dondurma: "Dondurma", cay: "Çay", fincancay: "Fincan çay", americano: "Americano", latte: "Latte",
    cappuccino: "Cappuccino", sicakcik: "Sıcak çikolata", bitki: "Bitki çayı", limonata: "Limonata", cilekli: "Çilekli limonata",
    portakal: "Portakal suyu", icelatte: "Ice latte", ayran: "Ayran", su: "Su", soda: "Maden suyu", mojito: "Mojito (alkolsüz)",
    passion: "Passion fruit", berry: "Berry mocktail", milkshake: "Milkshake", smoothie: "Smoothie", nargile: "Nargile", premium: "Premium nargile", lule: "Meyveli lüle"
  };
  const ok = v => /^assets\/photos\/[a-z0-9]+\.jpg$/.test(v) || /^uploads\/[\w.-]+\.(jpe?g|png|webp|gif)$/i.test(v) ||
    /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v);
  /* Görsel yoksa: marka renginde sade bir yer tutucu (çizim değil) */
  const blank = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#dfe9e4"/><path d="M200 112l38 22v44l-38 22-38-22v-44Z" fill="none" stroke="#1f6b5a" stroke-width="5" opacity=".45"/><text x="200" y="240" font-family="sans-serif" font-size="20" fill="#1f6b5a" opacity=".6" text-anchor="middle">Fotoğraf yok</text></svg>');
  const cache = {};
  const src = v => cache[v] || (ok(String(v || "")) ? String(v) : blank);
  const path = k => `assets/photos/${k}.jpg`;
  return { LIST, KEYS: Object.keys(LIST), src, path, blank, cache };
})();
