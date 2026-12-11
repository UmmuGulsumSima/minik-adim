import { uid } from '../interfaces/plan'

/**
 * Başlıktaki ipuçlarından kategori tahmin eder ("Odayı topla" → temizlik).
 * @param {string} title
 * @returns {import('../interfaces/plan').CategoryId}
 */
const KEYWORDS = {
  temizlik: ['topla', 'temizle', 'düzenle', 'oda', 'ev', 'bulaşık', 'çamaşır', 'süpür'],
  kod: ['kod', 'react', 'javascript', 'proje', 'hata', 'bug', 'site', 'uygulama', 'commit'],
  yazma: ['yaz', 'ödev', 'makale', 'rapor', 'metin', 'deneme', 'mail', 'e-posta'],
  sunum: ['sunum', 'slayt', 'prova', 'konuşma', 'prezantasyon'],
  okuma: ['oku', 'kitap', 'ders', 'sınav', 'çalış', 'not çıkar'],
  alisveris: ['alışveriş', 'market', 'liste', 'al', 'sipariş'],
}

export function guessCategory(title = '') {
  const text = title.toLocaleLowerCase('tr')
  for (const [category, words] of Object.entries(KEYWORDS)) {
    if (words.some((word) => text.includes(word))) return category
  }
  return 'genel'
}

/**
 * Planı "parçalayan" sistem.
 * DEHB odağı için her şablon 5-20 dakikalık, tek eylem içeren adımlardan oluşur.
 * İlk adım her zaman "başlamayı kolaylaştıran" 3-5 dakikalık bir ısınma adımıdır.
 */
export const TEMPLATES = {
  yazma: [
    { text: 'Sadece başlığı ve 3 madde not al — mükemmel olmak zorunda değil', minutes: 5, energy: 'low' },
    { text: 'Kaynakları ve malzemeyi tek bir yere topla', minutes: 10, energy: 'low' },
    { text: 'Kaba taslağı tek nefeste yaz, düzeltme yapma', minutes: 20, energy: 'mid' },
    { text: 'Bir paragrafı düzenle, sonra 5 dakika ara ver', minutes: 15, energy: 'mid' },
    { text: 'Giriş ve sonucu netleştir', minutes: 15, energy: 'high' },
    { text: 'Son okuma + teslim', minutes: 10, energy: 'mid' },
  ],
  kod: [
    { text: 'Hedefi tek cümleyle yaz, editörü aç', minutes: 3, energy: 'low' },
    { text: 'En küçük çalışan parçayı kur (boş sayfa + ilk buton)', minutes: 15, energy: 'low' },
    { text: 'Veri modelini / state yapısını tanımla', minutes: 20, energy: 'mid' },
    { text: 'Ana özelliği çalıştır (mutlu yol yeterli)', minutes: 25, energy: 'high' },
    { text: 'Kenar durumları ve hataları düzelt', minutes: 20, energy: 'high' },
    { text: 'Commit at, README notunu ekle', minutes: 10, energy: 'low' },
  ],
  temizlik: [
    { text: 'Sadece 5 dakika: en görünür yüzeyi topla', minutes: 5, energy: 'low' },
    { text: 'Çöpü ve bulaşıkları tek seferde çıkar', minutes: 10, energy: 'low' },
    { text: 'Tek bir kategori seç (masa / çamaşır / kablo) ve bitir', minutes: 15, energy: 'mid' },
    { text: 'Zemini süpür ya da sil', minutes: 15, energy: 'mid' },
    { text: 'Ödül: 10 dakika serbest zaman', minutes: 10, energy: 'low' },
  ],
  sunum: [
    { text: 'İzleyiciye vereceğin tek mesajı bir cümleyle yaz', minutes: 5, energy: 'low' },
    { text: '6 slayt başlığı çıkar (detay yok)', minutes: 10, energy: 'low' },
    { text: 'Her başlığın altına 3 madde ekle', minutes: 20, energy: 'mid' },
    { text: 'Görsel veya rakam ekle', minutes: 20, energy: 'mid' },
    { text: 'Yüksek sesle bir kez prova yap', minutes: 15, energy: 'high' },
    { text: 'Süreyi kırp, ilk cümleyi ezberle', minutes: 10, energy: 'mid' },
  ],
  okuma: [
    { text: 'Kaç sayfa / bölüm okuyacağını işaretle (küçük tut)', minutes: 3, energy: 'low' },
    { text: 'İlk 5 sayfa — telefon başka odada', minutes: 15, energy: 'mid' },
    { text: '3 madde not çıkar', minutes: 10, energy: 'low' },
    { text: 'İkinci tur: kalan sayfalar', minutes: 20, energy: 'high' },
    { text: 'Kendi cümlelerinle 5 satır özet yaz', minutes: 10, energy: 'mid' },
  ],
  alisveris: [
    { text: 'Alınacakları tek listeye yaz, kategorilere ayırma', minutes: 5, energy: 'low' },
    { text: 'Bütçe ve rotayı belirle', minutes: 5, energy: 'low' },
    { text: 'Listeyi reyon sırasına göre düzenle', minutes: 8, energy: 'low' },
    { text: 'Çık ve sadece listedekini al', minutes: 30, energy: 'mid' },
    { text: 'Yerleştir, listeyi kapat', minutes: 10, energy: 'low' },
  ],
  genel: [
    { text: 'İşi tek cümleyle tanımla', minutes: 3, energy: 'low' },
    { text: 'Gereken her şeyi tek bir yere topla', minutes: 9, energy: 'low' },
    { text: 'En küçük ilk parçayı yap', minutes: 15, energy: 'mid' },
    { text: 'Devam et: bir sonraki parça', minutes: 20, energy: 'mid' },
    { text: 'Bitir ve kontrol et', minutes: 10, energy: 'high' },
  ],
}

/**
 * Bir plan başlığı ve kategorisinden mikro adım listesi üretir.
 * @param {string} _title  (şablonlar başlıktan bağımsızdır; ileride kişiselleştirme için ayrıldı)
 * @param {import('../interfaces/plan').CategoryId} category
 * @returns {import('../interfaces/plan').Step[]}
 */
export function splitIntoSteps(_title, category = 'genel') {
  const template = TEMPLATES[category] ?? TEMPLATES.genel
  return template.map((step) => ({
    id: uid(),
    text: step.text,
    minutes: step.minutes,
    energy: step.energy,
    done: false,
    doneAt: null,
  }))
}

/**
 * Plana henüz eklenmemiş bir sonraki şablon adımını önerir.
 * @param {import('../interfaces/plan').CategoryId} category
 * @param {import('../interfaces/plan').Step[]} steps
 */
export function suggestStep(category, steps) {
  const template = TEMPLATES[category] ?? TEMPLATES.genel
  const used = new Set(steps.map((s) => s.text))
  const candidate = template.find((t) => !used.has(t.text))
  if (candidate) return { ...candidate, id: uid(), done: false, doneAt: null }
  return {
    id: uid(),
    text: 'Küçük bir sonraki parça ekle',
    minutes: 10,
    energy: 'mid',
    done: false,
    doneAt: null,
  }
}

/**
 * Tek bir adımı iki daha küçük adıma böler ("parçalama" özelliğinin çekirdeği).
 * @param {import('../interfaces/plan').Step} step
 * @returns {[import('../interfaces/plan').Step, import('../interfaces/plan').Step]}
 */
export function splitStep(step) {
  const half = Math.max(3, Math.round(step.minutes / 2))
  const base = { energy: 'low', done: false, doneAt: null }
  return [
    { ...base, id: uid(), text: `${step.text} — sadece başlangıç kısmı`, minutes: half },
    {
      ...base,
      id: uid(),
      text: `${step.text} — devamı`,
      minutes: Math.max(3, step.minutes - half),
    },
  ]
}
