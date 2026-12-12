import { uid } from '../interfaces/plan.js'

const ACTION_ROOTS = [
  'bitir',
  'tamamla',
  'hazırla',
  'yap',
  'yaz',
  'oku',
  'çalış',
  'araştır',
  'gönder',
  'teslim',
  'başla',
  'kontrol',
  'düzenle',
  'temizle',
  'süpür',
  'sil',
  'topla',
  'alışveriş',
  'planla',
  'ara',
  'öde',
]

const INTENTS = [
  {
    id: 'meeting',
    category: 'genel',
    label: 'Toplantı',
    keywords: ['toplantı', 'görüşme', 'randevu', 'mülakat'],
    steps: [
      ['Toplantının amacını ve beklenen sonucu bir cümleyle yaz', 5],
      ['Gerekli notları ve dosyaları tek bir yerde topla', 10],
      ['Soracağın üç soruyu ve paylaşacağın önemli noktaları not et', 10],
      ['Saatini ve katılım bağlantısını ya da konumunu kontrol et', 5],
    ],
  },
  {
    id: 'homework',
    category: 'yazma',
    label: 'Ödev',
    keywords: ['ödev', 'ödevim', 'ödevin'],
    steps: [
      ['Ödev yönergesini aç; istenenleri ve teslim zamanını not et', 5],
      ['Gerekli kaynakları, notları ve dosyaları bir araya getir', 10],
      ['Ödevi üç küçük bölüme ayır ve ilk bölümü seç', 10],
      ['İlk bölümü 15 dakika boyunca tamamla', 15],
      ['Kalan bölümleri sırayla, birer küçük parça halinde bitir', 20],
      ['Yönergeye göre kontrol et ve teslim et', 10],
    ],
  },
  {
    id: 'presentation',
    category: 'sunum',
    label: 'Sunum',
    keywords: ['sunum', 'slayt', 'prezantasyon', 'prova'],
    steps: [
      ['Sunumun ana mesajını tek cümleyle yaz', 5],
      ['Giriş, ana noktalar ve sonuç için slayt başlıkları çıkar', 10],
      ['Her slayta yalnızca gerekli kısa notları ekle', 15],
      ['Gerekli görseli veya örneği ekle', 15],
      ['Sunumu baştan sona bir kez prova et', 15],
      ['Süreyi kontrol et ve eksik son düzenlemeyi yap', 10],
    ],
  },
  {
    id: 'cooking',
    category: 'genel',
    label: 'Yemek',
    keywords: ['yemek', 'pişir', 'yemek yap'],
    steps: [
      ['Ne pişireceğine karar ver ve gereken malzemeleri kontrol et', 5],
      ['Eksik malzemeleri ve mutfak araçlarını hazırla', 10],
      ['Malzemeleri yıka ve doğra', 15],
      ['Yemeği pişir; ara adımları sırayla tamamla', 20],
      ['Servis et ve mutfağı toparla', 10],
    ],
  },
  {
    id: 'coding',
    category: 'kod',
    label: 'Proje',
    keywords: ['kod', 'react', 'javascript', 'uygulama', 'yazılım', 'bug', 'hata', 'commit', 'site'],
    steps: [
      ['İstenen sonucu ve çalıştığını nasıl anlayacağını yaz', 5],
      ['Projeyi aç; ilgili dosya ve mevcut davranışı bul', 10],
      ['İşi küçük parçalara ayır ve ilk parçayı uygula', 20],
      ['Değişikliği çalıştırıp temel senaryoyu dene', 15],
      ['Bulduğun hatayı veya eksik kısmı düzelt', 15],
      ['Son kez kontrol et ve çalışmanı kaydet ya da gönder', 10],
    ],
  },
  {
    id: 'cleaning',
    category: 'temizlik',
    label: 'Düzen',
    keywords: ['temizle', 'topla', 'oda', 'ev', 'bulaşık', 'çamaşır', 'süpür', 'düzenle'],
    steps: [
      ['Sadece düzenleyeceğin alanı seç ve gereken malzemeyi hazırla', 5],
      ['Çöpleri ve kirli bulaşıkları bir araya getir', 10],
      ['Eşyaları ait oldukları yere koy; tek bir yüzeyle başla', 15],
      ['Kalan küçük alanı tamamla', 15],
      ['Son bir kontrol yap ve bitir', 5],
    ],
  },
  {
    id: 'shopping',
    category: 'alisveris',
    label: 'Alışveriş',
    keywords: ['alışveriş', 'market', 'sipariş'],
    steps: [
      ['İhtiyaç duyduklarını kısa bir listeye yaz', 5],
      ['Evde olanları kontrol edip listeden çıkar', 5],
      ['Listeyi ve alışveriş için gerekenleri hazırla', 5],
      ['Alışverişi yap; aldıklarını listeden işaretle', 20],
      ['Ürünleri yerleştir ve listeyi kapat', 10],
    ],
  },
  {
    id: 'study',
    category: 'okuma',
    label: 'Ders',
    keywords: ['ders', 'sınav', 'çalış', 'kitap', 'oku', 'not çıkar'],
    steps: [
      ['Çalışacağın konu veya sayfa aralığını küçük tut', 3],
      ['Notlarını ve gerekli materyali hazırla', 5],
      ['İlk bölümü 15 dakika oku veya çalış', 15],
      ['Hatırladıklarını üç kısa maddeyle yaz', 10],
      ['Bir sonraki küçük bölüme geç ve kendini dene', 15],
    ],
  },
  {
    id: 'writing',
    category: 'yazma',
    label: 'Yazı',
    keywords: ['makale', 'rapor', 'metin', 'deneme', 'mail', 'e-posta', 'yaz'],
    steps: [
      ['Yazının amacını ve kime yönelik olduğunu belirle', 5],
      ['Ana fikirleri üç kısa madde halinde sırala', 10],
      ['İlk maddeyi taslak olarak yaz; düzeltmeyi sonraya bırak', 15],
      ['Diğer maddeleri tek tek kısa paragraflara dönüştür', 20],
      ['Metni oku, gerekli düzeltmeleri yap ve gönder', 10],
    ],
  },
]

const GENERIC_STEPS = [
  ['İş bitince ortaya çıkması gereken sonucu bir cümleyle yaz', 3],
  ['Gereken malzemeleri, bilgileri ve dosyaları bir araya getir', 8],
  ['İşi 10 dakikada yapılabilecek küçük parçalara ayır', 10],
  ['İlk parçayı yap; sonra sıradaki parçaya geç', 15],
  ['Sonucu kontrol et ve eksik kalan tek noktayı tamamla', 10],
]

function getTokens(text = '') {
  return String(text).toLocaleLowerCase('tr').match(/[\p{L}\p{N}]+/gu) ?? []
}

function matchesKeyword(tokens, keyword) {
  const keywords = getTokens(keyword)
  return tokens.some((_, index) => matchesKeywordAt(tokens, index, keywords))
}

function matchesKeywordAt(tokens, index, keywords) {
  return keywords.every((word, offset) => {
    const candidate = tokens[index + offset]
    if (!candidate || (word === 'topla' && candidate.startsWith('toplant'))) return false
    return candidate === word || (word.length >= 2 && candidate.startsWith(word))
  })
}

function findIntent(text) {
  const tokens = getTokens(text)
  return INTENTS.find((intent) =>
    intent.keywords.some((keyword) => matchesKeyword(tokens, keyword)),
  )
}

function hasAction(text) {
  const tokens = getTokens(text)
  return ACTION_ROOTS.some((root) => matchesKeyword(tokens, root))
}

function splitConjoinedObjectives(text) {
  const parts = text.split(/\s+\bve\b\s+/i)
  if (parts.length < 2) return [text]

  const canSplit = parts.every((part) => findIntent(part) || hasAction(part))
  return canSplit ? parts.flatMap(splitConjoinedObjectives) : [text]
}

function splitImplicitObjectives(text) {
  const wordMatches = [...text.matchAll(/[\p{L}\p{N}]+/gu)]
  const tokens = wordMatches.map((match) => match[0].toLocaleLowerCase('tr'))
  const anchors = []

  tokens.forEach((_, index) => {
    const intent = INTENTS.find((candidate) =>
      candidate.keywords.some((keyword) => matchesKeywordAt(tokens, index, getTokens(keyword))),
    )
    if (intent && anchors[anchors.length - 1]?.intentId !== intent.id) {
      anchors.push({ index, intentId: intent.id })
    }
  })

  if (new Set(anchors.map((anchor) => anchor.intentId)).size < 2) return [text]

  const starts = [0, ...anchors.slice(1).map((anchor) => wordMatches[anchor.index].index)]
  return starts
    .map((start, index) => text.slice(start, starts[index + 1]).trim())
    .filter(Boolean)
}

export function splitObjectives(title = '') {
  const separated = String(title)
    .replace(/\b(?:aynı zamanda|bunun yanında|buna ek olarak|ayrıca|bir de|öte yandan)\b/gi, '|')
    .replace(/[.!?;,\n]+/g, '|')
    .replace(/\bhem\s+(.+?)\s+\bhem\s+(?:de\s+)?/gi, '$1|')

  return separated
    .split('|')
    .flatMap((part) => splitConjoinedObjectives(part.trim()))
    .flatMap(splitImplicitObjectives)
    .map((part) => part.trim())
    .filter(Boolean)
}

export function guessCategory(title = '') {
  const objectives = splitObjectives(title)
  if (objectives.length > 1) {
    const categories = objectives.map((objective) => findIntent(objective)?.category ?? 'genel')
    return categories.every((category) => category === categories[0]) ? categories[0] : 'genel'
  }
  return findIntent(title)?.category ?? 'genel'
}

/** Category-based suggestions used when adding a recommended step. */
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
 * Bir veya daha fazla amacı, içeriklerine uygun mikro adımlara dönüştürür.
 * @param {string} title
 * @param {import('../interfaces/plan').CategoryId} category
 * @returns {import('../interfaces/plan').Step[]}
 */
export function splitIntoSteps(title, category = 'genel') {
  const objectives = splitObjectives(title)
  const multipleObjectives = objectives.length > 1
  const steps = objectives.flatMap((objective) => {
    const intent = findIntent(objective)
    const fallbackIntent = INTENTS.find((candidate) => candidate.category === category)
    const task = intent ?? fallbackIntent
    const recipe = task?.steps ?? GENERIC_STEPS

    return recipe.map(([text, minutes], index) => ({
      text: multipleObjectives ? `${task?.label ?? 'İş'} · ${text}` : text,
      minutes,
      energy: index < 2 ? 'low' : index < recipe.length - 1 ? 'mid' : 'high',
    }))
  })

  return steps.map((step) => ({
    id: uid(),
    ...step,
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
