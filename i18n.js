/* disfilm i18n + account preferences + civilization themes */
(function () {
  "use strict";
  const DICT = {
  "en": {
    "Film Keşif Motoru için JavaScript gereklidir.": "JavaScript is required to use disfilm.",
    "Ara": "Search",
    "Temel Filtreler": "Basic Filters",
    "IMDb puanı (en az)": "IMDb rating (min)",
    "IMDb puanı (en çok)": "IMDb rating (max)",
    "IMDb en az oy sayısı": "Minimum IMDb votes",
    "TMDB en az oy sayısı": "Minimum TMDB votes",
    "TMDB puanı (en az)": "TMDB rating (min)",
    "TMDB puanı (en çok)": "TMDB rating (max)",
    "Film yılı (en erken)": "Release year (from)",
    "Film yılı (en geç)": "Release year (to)",
    "Film süresi (en az)": "Runtime (min)",
    "Film süresi (en çok)": "Runtime (max)",
    "Metascore (en az)": "Metascore (min)",
    "Metascore (en çok)": "Metascore (max)",
    "Hasılat (USD, en az)": "Revenue (USD, min)",
    "Hasılat (USD, en çok)": "Revenue (USD, max)",
    "Bütçe (USD, en az)": "Budget (USD, min)",
    "Bütçe (USD, en çok)": "Budget (USD, max)",
    "Film türü": "Genre",
    "Tümünü seç": "Select all",
    "Çakışan filmleri dahil et": "Include conflicting films",
    "Alt türler": "Subgenres",
    "Klişeler / anlatı motifleri": "Tropes / narrative motifs",
    "Temalar": "Themes",
    "Film dili (özgün dil)": "Original language",
    "Yapım ülkeleri": "Production countries",
    "Kişiler": "People",
    "Yönetmen": "Director",
    "Senarist": "Writer",
    "Oyuncu": "Actor",
    "Yapım": "Production",
    "Yapım şirketi": "Production company",
    "Anahtar kelimeler": "Keywords",
    "Büyük ödüller (kazanılan)": "Major awards (won)",
    "Büyük ödüller (aday gösterilen)": "Major awards (nominated)",
    "Yaş sınırı": "Age rating",
    "İzleme kaynağı (sabit platformlar)": "Streaming service (catalog)",
    "İzleme kaynağı (serbest değer; virgül veya satırla ayırın)": "Streaming service (custom; separate with commas or new lines)",
    "Gelişmiş Filtreler": "Advanced Filters",
    "Hikâyenin geçtiği yerler": "Story locations",
    "Çakışan yerleri dahil et": "Include conflicting locations",
    "Filmin çekildiği yerler": "Filming locations",
    "Hikâyenin geçtiği dönem": "Story period",
    "Hikâyenin coğrafyası": "Story geography",
    "Hikâyenin geçtiği mevsim": "Story season",
    "Hikayedeki karakter niteliği": "Character traits",
    "Filmin en boy oranı": "Aspect ratio",
    "Hikâye anlatım tarzı (yapı)": "Narrative structure",
    "Anlatım temposu": "Narrative pace",
    "Yapım kategorisi": "Production category",
    "Sinemasal yaklaşım": "Cinematic approach",
    "Teknik stil (kamera kullanımı)": "Technical style (camera work)",
    "Filmde ses ve müzik kullanımı": "Sound and music",
    "Hikâyenin gerçekliği": "Story realism",
    "Filmin diğer filmlerle ilgisi": "Connections to other films",
    "Bilinmeyen verileri de dahil et": "Include unknown data",
    "Kapalıyken: filtre alanı bilinmiyorsa film listeden çıkarılır. Açıkken: bilinmeyen veri işaretlenir ama film listede kalır.": "When off: films with unknown filter data are excluded. When on: unknown data is flagged, but the film remains in the results.",
    "Filmin rengi ve görsel stili": "Color and visual style",
    "Renk filtresi": "Color style",
    "Oransal Seçimler": "Ratio Filters",
    "Işık Seçimi": "Lighting",
    "en az %50 gündüz, en çok %50 gece": "At least 50% day, at most 50% night",
    "Mekân Yeri Seçimi": "Location setting",
    "en az %50 dış mekân, en çok %50 iç mekân": "At least 50% exterior, at most 50% interior",
    "Konuşma Yoğunluğu": "Dialogue density",
    "en az %50 yoğun konuşma, en çok %50 sessiz": "At least 50% dialogue-heavy, at most 50% quiet",
    "Mekân sayısı": "Number of locations",
    "En az mekân sayısı": "Minimum locations",
    "En çok mekân sayısı": "Maximum locations",
    "Hikâyedeki karakter sayısı": "Number of characters",
    "Ana karakter (en az)": "Main characters (min)",
    "Ana karakter (en çok)": "Main characters (max)",
    "Yan karakter (en az)": "Supporting characters (min)",
    "Yan karakter (en çok)": "Supporting characters (max)",
    "Figüran (en az)": "Extras (min)",
    "Figüran (en çok)": "Extras (max)",
    "Aile Rehberi": "Family Guide",
    "Hariç tutulacak filmler": "Movies to exclude",
    "(İzlenmişler)": "(Watched)",
    "(İzlenecekler)": "(Want to watch)",
    "(İzlenmeyecekler)": "(Won't watch)",
    "✕ Tümünü iptal et": "✕ Clear all",
    "CSV yüklenmedi.": "No CSV files loaded.",
    "İzlenmişleri hariç tut": "Exclude watched",
    "İzlenecekleri hariç tut": "Exclude want-to-watch",
    "İzlenmeyecekleri hariç tut": "Exclude won't-watch",
    "Arama": "Search",
    "Yapay zekaya özel talimat": "Custom AI instruction",
    "Tüm filtreleri temizle": "Clear all filters",
    "Arama modu": "Search mode",
    "Yapay zekalar": "AI models",
    "Arama servisleri": "Search services",
    "Önce önbelleği tara": "Check cache first",
    "Sayfa": "Page",
    "boyutu": "size",
    "Mod seçimi yükleniyor...": "Loading mode settings...",
    "Dil": "Language",
    "Tasarım": "Theme",
    "Film adı girin": "Enter a movie title",
    "Ara veya değer gir...": "Search or enter a value...",
    "Alt tür ara veya yaz...": "Search or enter a subgenre...",
    "Klişe / motif ara veya yaz...": "Search for a trope / motif...",
    "Temayı": "Theme",
    "Modern": "Modern",
    "Antik Roma": "Ancient Rome",
    "Osmanlı": "Ottoman",
    "Selçuklu": "Seljuk",
    "Endülüs": "Andalusia",
    "Bizans": "Byzantine",
    "Antik Mısır": "Ancient Egypt",
    "Pers / Safevi": "Persian / Safavid",
    "Antik Yunan": "Ancient Greece",
    "Yükleniyor...": "Loading...",
    "Sonuç bulunamadı.": "No results found.",
    "Kapat": "Close",
    "Daha fazla": "More",
    "Daha az": "Less",
    "Aramayı sürdür": "Continue search",
    "İşleniyor...": "Processing...",
    "Kaydedilemedi": "Could not save",
    "Kaldır": "Remove",
    "Henüz yorum yok.": "No comments yet.",
    "Giriş gerekli": "Sign in required",
    "Geçersiz JSON": "Invalid JSON",
    "IMDb veya TMDB ID gerekli.": "IMDb or TMDB ID is required.",
    "Film adı, filtre veya yapay zekaya özel talimat girin.": "Enter a movie title, filters, or a custom AI instruction.",
    "Önce üst menüden bir medeniyet teması seçin.": "Choose a civilization theme from the menu first."
  },
  "ar": {
    "Film Keşif Motoru için JavaScript gereklidir.": "يلزم تفعيل JavaScript لاستخدام disfilm.",
    "Ara": "بحث",
    "Temel Filtreler": "الفلاتر الأساسية",
    "IMDb puanı (en az)": "تقييم IMDb (الحد الأدنى)",
    "IMDb puanı (en çok)": "تقييم IMDb (الحد الأقصى)",
    "IMDb en az oy sayısı": "الحد الأدنى لأصوات IMDb",
    "TMDB en az oy sayısı": "الحد الأدنى لأصوات TMDB",
    "TMDB puanı (en az)": "تقييم TMDB (الحد الأدنى)",
    "TMDB puanı (en çok)": "تقييم TMDB (الحد الأقصى)",
    "Film yılı (en erken)": "سنة الإصدار (من)",
    "Film yılı (en geç)": "سنة الإصدار (إلى)",
    "Film süresi (en az)": "مدة الفيلم (الحد الأدنى بالدقائق)",
    "Film süresi (en çok)": "مدة الفيلم (الحد الأقصى بالدقائق)",
    "Metascore (en az)": "Metascore (الحد الأدنى)",
    "Metascore (en çok)": "Metascore (الحد الأقصى)",
    "Hasılat (USD, en az)": "الإيرادات (دولار، الحد الأدنى)",
    "Hasılat (USD, en çok)": "الإيرادات (دولار، الحد الأقصى)",
    "Bütçe (USD, en az)": "الميزانية (دولار، الحد الأدنى)",
    "Bütçe (USD, en çok)": "الميزانية (دولار، الحد الأقصى)",
    "Film türü": "النوع",
    "Tümünü seç": "تحديد الكل",
    "Çakışan filmleri dahil et": "تضمين الأفلام المتعارضة",
    "Alt türler": "الأنواع الفرعية",
    "Klişeler / anlatı motifleri": "الأنماط السردية",
    "Temalar": "الموضوعات",
    "Film dili (özgün dil)": "اللغة الأصلية",
    "Yapım ülkeleri": "بلدان الإنتاج",
    "Kişiler": "الأشخاص",
    "Yönetmen": "المخرج",
    "Senarist": "كاتب السيناريو",
    "Oyuncu": "الممثل",
    "Yapım": "الإنتاج",
    "Yapım şirketi": "شركة الإنتاج",
    "Anahtar kelimeler": "الكلمات المفتاحية",
    "Büyük ödüller (kazanılan)": "الجوائز الكبرى (الفوز)",
    "Büyük ödüller (aday gösterilen)": "الجوائز الكبرى (الترشيحات)",
    "Yaş sınırı": "التصنيف العمري",
    "İzleme kaynağı (sabit platformlar)": "منصة المشاهدة (قائمة المنصات)",
    "İzleme kaynağı (serbest değer; virgül veya satırla ayırın)": "منصة المشاهدة (قيمة مخصصة؛ افصل بفواصل أو أسطر)",
    "Gelişmiş Filtreler": "الفلاتر المتقدمة",
    "Hikâyenin geçtiği yerler": "أماكن أحداث القصة",
    "Çakışan yerleri dahil et": "تضمين المواقع المتعارضة",
    "Filmin çekildiği yerler": "أماكن التصوير",
    "Hikâyenin geçtiği dönem": "الفترة الزمنية للقصة",
    "Hikâyenin coğrafyası": "جغرافيا القصة",
    "Hikâyenin geçtiği mevsim": "فصل أحداث القصة",
    "Hikayedeki karakter niteliği": "سمات الشخصيات",
    "Filmin en boy oranı": "نسبة أبعاد الفيلم",
    "Hikâye anlatım tarzı (yapı)": "بنية السرد",
    "Anlatım temposu": "إيقاع السرد",
    "Yapım kategorisi": "فئة الإنتاج",
    "Sinemasal yaklaşım": "النهج السينمائي",
    "Teknik stil (kamera kullanımı)": "الأسلوب التقني (حركة الكاميرا)",
    "Filmde ses ve müzik kullanımı": "الصوت والموسيقى في الفيلم",
    "Hikâyenin gerçekliği": "واقعية القصة",
    "Filmin diğer filmlerle ilgisi": "ارتباط الفيلم بأفلام أخرى",
    "Bilinmeyen verileri de dahil et": "تضمين البيانات غير المعروفة",
    "Kapalıyken: filtre alanı bilinmiyorsa film listeden çıkarılır. Açıkken: bilinmeyen veri işaretlenir ama film listede kalır.": "عند الإيقاف: تُستبعد الأفلام ذات بيانات الفلتر غير المعروفة. عند التفعيل: تُعلَّم البيانات غير المعروفة ويبقى الفيلم ضمن النتائج.",
    "Filmin rengi ve görsel stili": "الألوان والأسلوب البصري للفيلم",
    "Renk filtresi": "نمط الألوان",
    "Oransal Seçimler": "فلاتر النسب",
    "Işık Seçimi": "الإضاءة",
    "en az %50 gündüz, en çok %50 gece": "نهار بنسبة 50٪ على الأقل، وليل بنسبة 50٪ كحد أقصى",
    "Mekân Yeri Seçimi": "نوع المكان",
    "en az %50 dış mekân, en çok %50 iç mekân": "أماكن خارجية بنسبة 50٪ على الأقل، وداخلية بنسبة 50٪ كحد أقصى",
    "Konuşma Yoğunluğu": "كثافة الحوار",
    "en az %50 yoğun konuşma, en çok %50 sessiz": "حوار مكثف بنسبة 50٪ على الأقل، ومشاهد هادئة بنسبة 50٪ كحد أقصى",
    "Mekân sayısı": "عدد المواقع",
    "En az mekân sayısı": "الحد الأدنى للمواقع",
    "En çok mekân sayısı": "الحد الأقصى للمواقع",
    "Hikâyedeki karakter sayısı": "عدد الشخصيات",
    "Ana karakter (en az)": "الشخصيات الرئيسية (الحد الأدنى)",
    "Ana karakter (en çok)": "الشخصيات الرئيسية (الحد الأقصى)",
    "Yan karakter (en az)": "الشخصيات الثانوية (الحد الأدنى)",
    "Yan karakter (en çok)": "الشخصيات الثانوية (الحد الأقصى)",
    "Figüran (en az)": "الكومبارس (الحد الأدنى)",
    "Figüran (en çok)": "الكومبارس (الحد الأقصى)",
    "Aile Rehberi": "دليل العائلة",
    "Hariç tutulacak filmler": "الأفلام المستثناة",
    "(İzlenmişler)": "(تمت مشاهدتها)",
    "(İzlenecekler)": "(أرغب بمشاهدتها)",
    "(İzlenmeyecekler)": "(لن أشاهدها)",
    "✕ Tümünü iptal et": "✕ مسح الكل",
    "CSV yüklenmedi.": "لم يتم تحميل ملفات CSV.",
    "İzlenmişleri hariç tut": "استبعاد الأفلام التي تمت مشاهدتها",
    "İzlenecekleri hariç tut": "استبعاد قائمة أرغب بمشاهدتها",
    "İzlenmeyecekleri hariç tut": "استبعاد قائمة لن أشاهدها",
    "Arama": "بحث",
    "Yapay zekaya özel talimat": "تعليمات مخصصة للذكاء الاصطناعي",
    "Tüm filtreleri temizle": "مسح جميع الفلاتر",
    "Arama modu": "وضع البحث",
    "Yapay zekalar": "نماذج الذكاء الاصطناعي",
    "Arama servisleri": "خدمات البحث",
    "Önce önbelleği tara": "فحص الذاكرة المؤقتة أولاً",
    "Sayfa": "الصفحة",
    "boyutu": "الحجم",
    "Mod seçimi yükleniyor...": "جارٍ تحميل إعدادات الوضع...",
    "Dil": "اللغة",
    "Tasarım": "التصميم",
    "Film adı girin": "أدخل اسم الفيلم",
    "Ara veya değer gir...": "ابحث أو أدخل قيمة...",
    "Alt tür ara veya yaz...": "ابحث عن نوع فرعي أو اكتبه...",
    "Klişe / motif ara veya yaz...": "ابحث عن نمط سردي أو اكتبه...",
    "Modern": "عصري",
    "Antik Roma": "روما القديمة",
    "Osmanlı": "العثمانيون",
    "Selçuklu": "السلاجقة",
    "Endülüs": "الأندلس",
    "Bizans": "بيزنطة",
    "Antik Mısır": "مصر القديمة",
    "Pers / Safevi": "فارس / الصفويون",
    "Antik Yunan": "اليونان القديمة",
    "Yükleniyor...": "جارٍ التحميل...",
    "Sonuç bulunamadı.": "لم يتم العثور على نتائج.",
    "Kapat": "إغلاق",
    "Daha fazla": "المزيد",
    "Daha az": "أقل",
    "Aramayı sürdür": "متابعة البحث",
    "İşleniyor...": "جارٍ التنفيذ...",
    "Kaydedilemedi": "تعذر الحفظ",
    "Kaldır": "إزالة",
    "Henüz yorum yok.": "لا توجد تعليقات بعد.",
    "Giriş gerekli": "يلزم تسجيل الدخول",
    "Geçersiz JSON": "JSON غير صالح",
    "IMDb veya TMDB ID gerekli.": "يلزم إدخال معرّف IMDb أو TMDB.",
    "Film adı, filtre veya yapay zekaya özel talimat girin.": "أدخل اسم فيلم أو فلاتر أو تعليمات مخصصة للذكاء الاصطناعي.",
    "Önce üst menüden bir medeniyet teması seçin.": "اختر سمة حضارية من القائمة أولاً."
  }
};
  Object.assign(DICT.en, {"Film türü ara": "Search genres", "Seçenekleri aç/kapat": "Open/close options", "Alt tür ara": "Search subgenres", "Klişe ara": "Search tropes", "Tema ara": "Search themes", "Dil ara": "Search languages", "Ülke ara": "Search countries", "Yönetmen ara (en az 1 karakter)...": "Search directors (at least 1 character)...", "Yönetmen ara": "Search directors", "Senarist ara (en az 1 karakter)...": "Search writers (at least 1 character)...", "Senarist ara": "Search writers", "Oyuncu ara (en az 1 karakter)...": "Search actors (at least 1 character)...", "Oyuncu ara": "Search actors", "Şirket ara (en az 1 karakter)...": "Search companies (at least 1 character)...", "Yapım şirketi ara": "Search production companies", "Anahtar kelime ara (en az 1 karakter)...": "Search keywords (at least 1 character)...", "Anahtar kelime ara": "Search keywords", "Ödül ara (kazanılan)...": "Search won awards...", "Kazanılan ödül ara": "Search won awards", "Ödül ara (aday gösterilen)...": "Search nominated awards...", "Aday gösterilen ödül ara": "Search nominated awards", "Yaş sınırı ara veya yaz...": "Search or enter an age rating...", "Yaş sınırı ara": "Search age ratings", "Platform ara...": "Search platforms...", "İzleme platformu ara": "Search streaming platforms", "Örn. MUBI, BluTV, yerel platform adı (en az 2 karakter)": "E.g. MUBI, local platform name (at least 2 characters)", "Yer ara veya yaz...": "Search or enter a location...", "Hikâye yeri ara": "Search story locations", "Çekim yeri ara veya yaz...": "Search or enter a filming location...", "Çekim yeri ara": "Search filming locations", "Dönem ara veya yaz...": "Search or enter a period...", "Dönem ara": "Search periods", "Coğrafya ara veya yaz...": "Search or enter a geography...", "Coğrafya ara": "Search geographies", "Mevsim ara veya yaz...": "Search or enter a season...", "Mevsim ara": "Search seasons", "Niteliği ara veya yaz...": "Search or enter a trait...", "Karakter niteliği ara": "Search character traits", "Örn. 2.39:1 veya 1.85:1": "E.g. 2.39:1 or 1.85:1", "En boy oranı ara": "Search aspect ratios", "Tarz ara veya yaz...": "Search or enter a style...", "Anlatım tarzı ara": "Search narrative styles", "Tempo ara veya yaz...": "Search or enter a pace...", "Anlatım temposu ara": "Search narrative pace", "Kategori ara veya yaz...": "Search or enter a category...", "Yapım kategorisi ara": "Search production categories", "Akım ara veya yaz...": "Search or enter an approach...", "Sinemasal yaklaşım ara": "Search cinematic approaches", "Kamera tekniği ara veya yaz...": "Search or enter a camera technique...", "Teknik stil ara": "Search technical styles", "Ses/müzik ara veya yaz...": "Search or enter sound/music...", "Ses özelliği ara": "Search sound features", "Gerçeklik ara veya yaz...": "Search or enter realism...", "Gerçeklik ara": "Search realism", "Boyut ara veya yaz...": "Search or enter a dimension...", "Hikâye boyutu ara": "Search story dimensions", "Renk stili ara veya yaz...": "Search or enter a color style...", "Renk stili ara": "Search color styles", "Gündüz oranı": "Daytime ratio", "Dış mekân oranı": "Exterior ratio", "Diyalog yoğunluğu": "Dialogue density", "Yapay zekanın film değerlendirmesinde dikkate almasını istediğiniz özel talimatı yazın (en fazla 300 karakter).": "Enter any special instructions for the AI film assessment (max. 300 characters).", "Sayfa boyutu": "Page size", "Renk filtresi ara": "Search color filters"});
  Object.assign(DICT.ar, {"Film türü ara": "ابحث عن الأنواع", "Seçenekleri aç/kapat": "فتح/إغلاق الخيارات", "Alt tür ara": "ابحث عن الأنواع الفرعية", "Klişe ara": "ابحث عن الأنماط السردية", "Tema ara": "ابحث عن الموضوعات", "Dil ara": "ابحث عن اللغات", "Ülke ara": "ابحث عن البلدان", "Yönetmen ara (en az 1 karakter)...": "ابحث عن المخرجين (حرف واحد على الأقل)...", "Yönetmen ara": "ابحث عن المخرجين", "Senarist ara (en az 1 karakter)...": "ابحث عن كتّاب السيناريو (حرف واحد على الأقل)...", "Senarist ara": "ابحث عن كتّاب السيناريو", "Oyuncu ara (en az 1 karakter)...": "ابحث عن الممثلين (حرف واحد على الأقل)...", "Oyuncu ara": "ابحث عن الممثلين", "Şirket ara (en az 1 karakter)...": "ابحث عن الشركات (حرف واحد على الأقل)...", "Yapım şirketi ara": "ابحث عن شركات الإنتاج", "Anahtar kelime ara (en az 1 karakter)...": "ابحث عن الكلمات المفتاحية (حرف واحد على الأقل)...", "Anahtar kelime ara": "ابحث عن الكلمات المفتاحية", "Ödül ara (kazanılan)...": "ابحث عن الجوائز التي تم الفوز بها...", "Kazanılan ödül ara": "ابحث عن الجوائز التي تم الفوز بها", "Ödül ara (aday gösterilen)...": "ابحث عن الجوائز المرشّح لها...", "Aday gösterilen ödül ara": "ابحث عن الجوائز المرشّح لها", "Yaş sınırı ara veya yaz...": "ابحث عن تصنيف عمري أو أدخله...", "Yaş sınırı ara": "ابحث عن التصنيفات العمرية", "Platform ara...": "ابحث عن المنصات...", "İzleme platformu ara": "ابحث عن منصات المشاهدة", "Örn. MUBI, BluTV, yerel platform adı (en az 2 karakter)": "مثال: MUBI أو اسم منصة محلية (حرفان على الأقل)", "Yer ara veya yaz...": "ابحث عن موقع أو أدخله...", "Hikâye yeri ara": "ابحث عن مواقع أحداث القصة", "Çekim yeri ara veya yaz...": "ابحث عن موقع تصوير أو أدخله...", "Çekim yeri ara": "ابحث عن مواقع التصوير", "Dönem ara veya yaz...": "ابحث عن فترة زمنية أو أدخلها...", "Dönem ara": "ابحث عن الفترات الزمنية", "Coğrafya ara veya yaz...": "ابحث عن منطقة جغرافية أو أدخلها...", "Coğrafya ara": "ابحث عن المناطق الجغرافية", "Mevsim ara veya yaz...": "ابحث عن فصل أو أدخله...", "Mevsim ara": "ابحث عن الفصول", "Niteliği ara veya yaz...": "ابحث عن سمة أو أدخلها...", "Karakter niteliği ara": "ابحث عن سمات الشخصيات", "Örn. 2.39:1 veya 1.85:1": "مثال: 2.39:1 أو 1.85:1", "En boy oranı ara": "ابحث عن نسب الأبعاد", "Tarz ara veya yaz...": "ابحث عن أسلوب أو أدخله...", "Anlatım tarzı ara": "ابحث عن الأساليب السردية", "Tempo ara veya yaz...": "ابحث عن إيقاع أو أدخله...", "Anlatım temposu ara": "ابحث عن إيقاع السرد", "Kategori ara veya yaz...": "ابحث عن فئة أو أدخلها...", "Yapım kategorisi ara": "ابحث عن فئات الإنتاج", "Akım ara veya yaz...": "ابحث عن نهج أو أدخله...", "Sinemasal yaklaşım ara": "ابحث عن المناهج السينمائية", "Kamera tekniği ara veya yaz...": "ابحث عن تقنية تصوير أو أدخلها...", "Teknik stil ara": "ابحث عن الأساليب التقنية", "Ses/müzik ara veya yaz...": "ابحث عن الصوت أو الموسيقى...", "Ses özelliği ara": "ابحث عن خصائص الصوت", "Gerçeklik ara veya yaz...": "ابحث عن مستوى الواقعية أو أدخله...", "Gerçeklik ara": "ابحث عن الواقعية", "Boyut ara veya yaz...": "ابحث عن بُعد أو أدخله...", "Hikâye boyutu ara": "ابحث عن أبعاد القصة", "Renk stili ara veya yaz...": "ابحث عن نمط ألوان أو أدخله...", "Renk stili ara": "ابحث عن أنماط الألوان", "Gündüz oranı": "نسبة النهار", "Dış mekân oranı": "نسبة المشاهد الخارجية", "Diyalog yoğunluğu": "كثافة الحوار", "Yapay zekanın film değerlendirmesinde dikkate almasını istediğiniz özel talimatı yazın (en fazla 300 karakter).": "أدخل تعليمات خاصة تريد من الذكاء الاصطناعي مراعاتها عند تقييم الفيلم (300 حرف كحد أقصى).", "Sayfa boyutu": "حجم الصفحة", "Renk filtresi ara": "ابحث عن فلاتر الألوان"});
  Object.assign(DICT.en, {"Arama yapmak için giriş yapmalısınız.": "You must sign in to search.", "Bu turda yeni film bulunamadı.": "No new movies were found in this round.", "Bütçe": "Budget", "CSV okunamadı.": "Could not read the CSV file.", "CSV yüklenmedi.": "No CSV loaded.", "CSV önbelleği kontrol ediliyor...": "Checking CSV cache...", "Coğrafya": "Geography", "Diğer filmlerle ilgi": "Connections to other films", "Dönem": "Period", "En-boy oranı": "Aspect ratio", "Film ilişkisi": "Film relationship", "Gerçeklik": "Realism", "Global katalog taranıyor...": "Scanning the global catalog...", "Hasılat": "Revenue", "IMDb puanı": "IMDb rating", "Klişe/motif": "Trope / motif", "Ses ve müzik": "Sound and music", "Ses/müzik": "Sound/music", "Sinemasal yaklaşım": "Cinematic approach", "Stüdyo": "Studio", "Süre (dk)": "Runtime (min)", "TMDB havuz istekleri başarısız oldu.": "TMDB pool requests failed.", "TMDB puanı": "TMDB rating", "Tüm sıralamalar ve genişletilmiş arama denendi. Bu filtrelerle eşleşen yeni film yok.": "All sort orders and expanded search were tried. No new films match these filters.", "Tür": "Genre", "Uyarlama kaynağı": "Adaptation source", "Yapay zekaya özel talimatın uygulanması için 'Yapay zekayı kullan' seçeneğini etkinleştirin.": "Enable 'Use AI' to apply the custom AI instruction.", "Yapım kategorisi": "Production category", "Yaş sınırı": "Age rating", "Yetişkin: var": "Adult: yes", "Yetişkin: yok": "Adult: no", "Yönetmen": "Director", "Yükleniyor...": "Loading...", "Yıl": "Year", "alt sınır yok": "No lower limit", "eşleşme bulunamadı": "No match found", "Çekim yeri": "Filming location", "Çekim yeri sayısı": "Number of filming locations", "Ödül": "Award", "Ödül adaylığı": "Award nomination", "Ülke": "Country", "üst sınır yok": "No upper limit", "İzleme platformu": "Streaming platform", "Şirket": "Company", "İlişkili filmler": "Related films", "Altyazı": "Subtitles", "Anlatım Tarzı (Yapı)": "Narrative structure", "Anlatım Temposu": "Narrative pace", "Arama servisi hata verdi; bağlantıları elle kontrol edin": "The search service returned an error; check the links manually.", "Arama sonuçlarında kayıt bulunamadı": "No records found in search results", "Araştırma kesin sonuca ulaşmadı; bağlantıları elle kontrol edin": "Research was inconclusive; check the links manually.", "Aynı hikâyenin farklı açıdan anlatımı": "The same story told from a different perspective", "Ayrıntı verilmedi": "No details provided", "Bazı alanlar bilinmiyor.": "Some fields are unknown.", "Benzer senaryoyla anlatılan aynı hikâye": "The same story told with a similar screenplay", "Bir dizideki hikâyenin devamı": "Continuation of a story from a TV series", "Bir dizideki hikâyenin öncesi": "Prequel to a story from a TV series", "Bir dizideki karakterlerin farklı hikâyesi": "A different story featuring characters from a TV series", "Devam filmi (önceki filmin doğrudan devamı)": "Sequel (direct continuation of the previous film)", "Diyalog Yoğunluğu": "Dialogue density", "Diğer": "Other", "Diğer izleme kaynakları": "Other streaming sources", "Doğrudan eşleşme bulunamadı": "No direct match found", "Ek detaylar yükleniyor...": "Loading additional details...", "Farklı senaryoyla anlatılan aynı hikâye": "The same story told with a different screenplay", "Film bulunamadı": "Movie not found", "Film kartı açılamadı": "Could not open movie card", "Film verisi bulunamadı, sayfayı yenileyin.": "Movie data not found. Refresh the page.", "Filmde konuşulan diller (spoken)": "Languages spoken in the film", "Filmin diğer filmlerle ilgisi": "Connections to other films", "Gece/Gündüz": "Night/Day", "Görseller": "Images", "Görselleri gizle": "Hide images", "Hikâye Dönemi": "Story period", "Karakter Niteliği": "Character traits", "Klişeler / Anlatı Motifleri": "Tropes / narrative motifs", "Kullanıcı": "User", "Mekân Sayısı": "Number of locations", "Puan dağılımını gör": "View rating distribution", "Semantik filtre hatası: ": "Semantic filter error: ", "Site Puanı": "Site rating", "Sonraki görsel": "Next image", "TMDB Puanı": "TMDB rating", "Tekrar yükle": "Reload", "Türkçe ad + yıl + platform": "Localized title + year + platform", "Türkçe adla Google'da ara": "Search Google with localized title", "Yapım Kategorisi": "Production category", "Yapım Ülkeleri": "Production countries", "Yapım Şirketleri": "Production companies", "Yapımcı": "Producer", "Yaş Sınırı": "Age rating", "Yeniden başlatma": "Reboot", "Yeniden çevrim": "Remake", "Yenileme sonuç döndürmedi.": "Refresh returned no results.", "Özgün Eser": "Original work", "Üye puanı": "Member rating", "İzleme Platformları": "Streaming platforms", "İç/Dış Mekân": "Interior/Exterior", "Çıkış": "Sign out", "Giriş Yap": "Sign in", "Hesap Aç": "Create account", "Şifre": "Password", "Şifremi Unuttum": "Forgot password", "İzlediklerim": "Watched", "İzleyeceklerim": "Want to watch", "İzlemeyeceklerim": "Won't watch", "Yönetim": "Admin", "Kullanıcı adı": "Username", "Şifre (min 6 karakter)": "Password (min. 6 characters)", "Şifre (tekrar)": "Confirm password", "Şifreler eşleşmiyor": "Passwords do not match", "Mevcut şifre": "Current password", "Yeni kullanıcı adı": "New username", "Kullanıcı Adı Değiştir": "Change username", "Şifre Değiştir": "Change password", "İzledim": "Watched", "İzlerim": "Want to watch", "İzlemem": "Won't watch", "Kaldır": "Remove", "İşleniyor...": "Processing...", "CSV boş.": "CSV is empty.", "Tamamlandı": "Completed", "İptal edildi": "Cancelled", "Çalışıyor": "Running", "Özet": "Summary", "Önceki": "Previous", "İptal et": "Cancel", "Seçilmedi": "Not selected", "Kart Oluştur": "Create card", "Kart güncellendi.": "Card updated.", "Kart oluşturuldu.": "Card created.", "Kullanıcı Listeleri": "User lists", "Kullanıcılar": "Users", "Öneriler": "Suggestions", "Veritabanı": "Database", "Toplu Görevler": "Bulk tasks", "Harici Liste Yükleme": "Import external list", "Kartları Sil": "Delete cards", "Kartları Yenile": "Refresh cards", "Listelerden Kaldır": "Remove from lists", "Seçilenleri Sil": "Delete selected", "Seçilenleri Yenile": "Refresh selected", "Eksik Kartları Oluştur": "Create missing cards", "Veri kümesi seçin": "Select a dataset", "Başlık (TR)": "Title (TR)", "Özgün Başlık": "Original title", "Çıkış Tarihi (YYYY-AA-GG)": "Release date (YYYY-MM-DD)", "Alkol kullanımı": "Alcohol use", "Alt türler (çoklu seçim)": "Subgenres (multi-select)", "Ana konu (çok yoğun)": "Main topic (very strong)", "Argo ve küfür kullanımı": "Profanity and offensive language", "Cinsel sahneler ve çıplaklık": "Sexual content and nudity", "Ek açıklama (isteğe bağlı)": "Additional notes (optional)", "Filmin diğer filmlerle ilgisi (çoklu seçim)": "Connections to other films (multi-select)", "Gündüz oranı (%)": "Daytime ratio (%)", "Hiç yok": "None", "Irkçılık, ayrımcılık, dini değerlere hakaret ve nefret suçu": "Racism, discrimination, religious insults and hate crimes", "Kötü gösteriyor": "Portrays negatively", "LGBT+ içeriği": "LGBT+ content", "Meşrulaştırıyor": "Justifies", "Nikahsız ilişkiler": "Unmarried relationships", "Pedofili, ensest ve diğer cinsel sapkınlıklar": "Pedophilia, incest and other sexual abuse", "Tarafsız kalıyor": "Neutral", "Terör": "Terrorism", "Tütün ürünleri kullanımı": "Tobacco use", "Uyuşturucu kullanımı": "Drug use", "Yan konu (yoğun)": "Secondary topic (strong)", "Yasadışı eylemler": "Illegal activities", "Yaşam tarzı propagandası": "Lifestyle propaganda", "Ürpertici veya ürkütücü sahneler": "Disturbing or frightening scenes", "İnsanlığa karşı suçlar": "Crimes against humanity", "İç mekân oranı (%)": "Interior ratio (%)", "Şiddet ve kan": "Violence and blood"});
  Object.assign(DICT.ar, {"Arama yapmak için giriş yapmalısınız.": "يجب تسجيل الدخول لإجراء البحث.", "Bu turda yeni film bulunamadı.": "لم يتم العثور على أفلام جديدة في هذه الجولة.", "Bütçe": "الميزانية", "CSV okunamadı.": "تعذرت قراءة ملف CSV.", "CSV yüklenmedi.": "لم يتم تحميل CSV.", "CSV önbelleği kontrol ediliyor...": "جارٍ التحقق من ذاكرة CSV المؤقتة...", "Coğrafya": "الجغرافيا", "Diğer filmlerle ilgi": "الارتباط بأفلام أخرى", "Dönem": "الفترة الزمنية", "En-boy oranı": "نسبة الأبعاد", "Film ilişkisi": "العلاقة بين الأفلام", "Gerçeklik": "الواقعية", "Global katalog taranıyor...": "جارٍ فحص الفهرس العام...", "Hasılat": "الإيرادات", "IMDb puanı": "تقييم IMDb", "Klişe/motif": "نمط سردي", "Ses ve müzik": "الصوت والموسيقى", "Ses/müzik": "الصوت/الموسيقى", "Sinemasal yaklaşım": "النهج السينمائي", "Stüdyo": "الاستوديو", "Süre (dk)": "المدة (دقيقة)", "TMDB havuz istekleri başarısız oldu.": "فشلت طلبات مجموعة TMDB.", "TMDB puanı": "تقييم TMDB", "Tüm sıralamalar ve genişletilmiş arama denendi. Bu filtrelerle eşleşen yeni film yok.": "تمت تجربة جميع ترتيبات الفرز والبحث الموسّع. لا توجد أفلام جديدة تطابق هذه الفلاتر.", "Tür": "النوع", "Uyarlama kaynağı": "مصدر الاقتباس", "Yapay zekaya özel talimatın uygulanması için 'Yapay zekayı kullan' seçeneğini etkinleştirin.": "فعّل خيار «استخدام الذكاء الاصطناعي» لتطبيق التعليمات المخصصة.", "Yapım kategorisi": "فئة الإنتاج", "Yaş sınırı": "التصنيف العمري", "Yetişkin: var": "محتوى للبالغين: نعم", "Yetişkin: yok": "محتوى للبالغين: لا", "Yönetmen": "المخرج", "Yükleniyor...": "جارٍ التحميل...", "Yıl": "السنة", "alt sınır yok": "لا يوجد حد أدنى", "eşleşme bulunamadı": "لم يتم العثور على تطابق", "Çekim yeri": "موقع التصوير", "Çekim yeri sayısı": "عدد مواقع التصوير", "Ödül": "جائزة", "Ödül adaylığı": "ترشيح لجائزة", "Ülke": "البلد", "üst sınır yok": "لا يوجد حد أقصى", "İzleme platformu": "منصة المشاهدة", "Şirket": "الشركة", "İlişkili filmler": "أفلام ذات صلة", "Altyazı": "الترجمة النصية", "Anlatım Tarzı (Yapı)": "بنية السرد", "Anlatım Temposu": "إيقاع السرد", "Arama servisi hata verdi; bağlantıları elle kontrol edin": "حدث خطأ في خدمة البحث؛ تحقق من الروابط يدوياً.", "Arama sonuçlarında kayıt bulunamadı": "لم يتم العثور على سجلات في نتائج البحث", "Araştırma kesin sonuca ulaşmadı; bağlantıları elle kontrol edin": "لم يصل البحث إلى نتيجة مؤكدة؛ تحقق من الروابط يدوياً.", "Aynı hikâyenin farklı açıdan anlatımı": "القصة نفسها من منظور مختلف", "Ayrıntı verilmedi": "لم يتم تقديم تفاصيل", "Bazı alanlar bilinmiyor.": "بعض الحقول غير معروفة.", "Benzer senaryoyla anlatılan aynı hikâye": "القصة نفسها بسيناريو مشابه", "Bir dizideki hikâyenin devamı": "استكمال قصة من مسلسل تلفزيوني", "Bir dizideki hikâyenin öncesi": "قصة سابقة لأحداث مسلسل تلفزيوني", "Bir dizideki karakterlerin farklı hikâyesi": "قصة مختلفة لشخصيات من مسلسل تلفزيوني", "Devam filmi (önceki filmin doğrudan devamı)": "جزء لاحق (استكمال مباشر للفيلم السابق)", "Diyalog Yoğunluğu": "كثافة الحوار", "Diğer": "أخرى", "Diğer izleme kaynakları": "مصادر مشاهدة أخرى", "Doğrudan eşleşme bulunamadı": "لم يتم العثور على تطابق مباشر", "Ek detaylar yükleniyor...": "جارٍ تحميل تفاصيل إضافية...", "Farklı senaryoyla anlatılan aynı hikâye": "القصة نفسها بسيناريو مختلف", "Film bulunamadı": "لم يتم العثور على الفيلم", "Film kartı açılamadı": "تعذر فتح بطاقة الفيلم", "Film verisi bulunamadı, sayfayı yenileyin.": "بيانات الفيلم غير موجودة. حدّث الصفحة.", "Filmde konuşulan diller (spoken)": "اللغات المنطوقة في الفيلم", "Filmin diğer filmlerle ilgisi": "ارتباط الفيلم بأفلام أخرى", "Gece/Gündüz": "ليل/نهار", "Görseller": "الصور", "Görselleri gizle": "إخفاء الصور", "Hikâye Dönemi": "الفترة الزمنية للقصة", "Karakter Niteliği": "سمات الشخصيات", "Klişeler / Anlatı Motifleri": "الأنماط السردية", "Kullanıcı": "المستخدم", "Mekân Sayısı": "عدد المواقع", "Puan dağılımını gör": "عرض توزيع التقييمات", "Semantik filtre hatası: ": "خطأ في الفلتر الدلالي: ", "Site Puanı": "تقييم الموقع", "Sonraki görsel": "الصورة التالية", "TMDB Puanı": "تقييم TMDB", "Tekrar yükle": "إعادة التحميل", "Türkçe ad + yıl + platform": "الاسم المحلي + السنة + المنصة", "Türkçe adla Google'da ara": "ابحث في Google بالاسم المحلي", "Yapım Kategorisi": "فئة الإنتاج", "Yapım Ülkeleri": "بلدان الإنتاج", "Yapım Şirketleri": "شركات الإنتاج", "Yapımcı": "المنتج", "Yaş Sınırı": "التصنيف العمري", "Yeniden başlatma": "إعادة تشغيل", "Yeniden çevrim": "إعادة إنتاج", "Yenileme sonuç döndürmedi.": "لم تُرجع عملية التحديث أي نتائج.", "Özgün Eser": "العمل الأصلي", "Üye puanı": "تقييم العضو", "İzleme Platformları": "منصات المشاهدة", "İç/Dış Mekân": "داخلي/خارجي", "Çıkış": "تسجيل الخروج", "Giriş Yap": "تسجيل الدخول", "Hesap Aç": "إنشاء حساب", "Şifre": "كلمة المرور", "Şifremi Unuttum": "نسيت كلمة المرور", "İzlediklerim": "شاهدتها", "İzleyeceklerim": "أرغب بمشاهدتها", "İzlemeyeceklerim": "لن أشاهدها", "Yönetim": "الإدارة", "Kullanıcı adı": "اسم المستخدم", "Şifre (min 6 karakter)": "كلمة المرور (6 أحرف على الأقل)", "Şifre (tekrar)": "تأكيد كلمة المرور", "Şifreler eşleşmiyor": "كلمتا المرور غير متطابقتين", "Mevcut şifre": "كلمة المرور الحالية", "Yeni kullanıcı adı": "اسم المستخدم الجديد", "Kullanıcı Adı Değiştir": "تغيير اسم المستخدم", "Şifre Değiştir": "تغيير كلمة المرور", "İzledim": "شاهدت", "İzlerim": "أرغب بالمشاهدة", "İzlemem": "لن أشاهد", "Kaldır": "إزالة", "İşleniyor...": "جارٍ التنفيذ...", "CSV boş.": "ملف CSV فارغ.", "Tamamlandı": "اكتمل", "İptal edildi": "تم الإلغاء", "Çalışıyor": "قيد التشغيل", "Özet": "ملخص", "Önceki": "السابق", "İptal et": "إلغاء", "Seçilmedi": "غير محدد", "Kart Oluştur": "إنشاء بطاقة", "Kart güncellendi.": "تم تحديث البطاقة.", "Kart oluşturuldu.": "تم إنشاء البطاقة.", "Kullanıcı Listeleri": "قوائم المستخدمين", "Kullanıcılar": "المستخدمون", "Öneriler": "الاقتراحات", "Veritabanı": "قاعدة البيانات", "Toplu Görevler": "المهام المجمعة", "Harici Liste Yükleme": "استيراد قائمة خارجية", "Kartları Sil": "حذف البطاقات", "Kartları Yenile": "تحديث البطاقات", "Listelerden Kaldır": "إزالة من القوائم", "Seçilenleri Sil": "حذف المحدد", "Seçilenleri Yenile": "تحديث المحدد", "Eksik Kartları Oluştur": "إنشاء البطاقات الناقصة", "Veri kümesi seçin": "اختر مجموعة بيانات", "Başlık (TR)": "العنوان (تركي)", "Özgün Başlık": "العنوان الأصلي", "Çıkış Tarihi (YYYY-AA-GG)": "تاريخ الإصدار (YYYY-MM-DD)", "Alkol kullanımı": "استخدام الكحول", "Alt türler (çoklu seçim)": "الأنواع الفرعية (اختيار متعدد)", "Ana konu (çok yoğun)": "الموضوع الرئيسي (مكثف جداً)", "Argo ve küfür kullanımı": "الألفاظ النابية والشتائم", "Cinsel sahneler ve çıplaklık": "المشاهد الجنسية والعري", "Ek açıklama (isteğe bağlı)": "ملاحظات إضافية (اختياري)", "Filmin diğer filmlerle ilgisi (çoklu seçim)": "الارتباط بأفلام أخرى (اختيار متعدد)", "Gündüz oranı (%)": "نسبة النهار (%)", "Hiç yok": "لا يوجد", "Irkçılık, ayrımcılık, dini değerlere hakaret ve nefret suçu": "العنصرية والتمييز والإساءة إلى القيم الدينية وجرائم الكراهية", "Kötü gösteriyor": "يعرض بصورة سلبية", "LGBT+ içeriği": "محتوى LGBT+", "Meşrulaştırıyor": "يبرر", "Nikahsız ilişkiler": "العلاقات خارج الزواج", "Pedofili, ensest ve diğer cinsel sapkınlıklar": "الاعتداء الجنسي على الأطفال وسفاح القربى وغيره من الانتهاكات الجنسية", "Tarafsız kalıyor": "محايد", "Terör": "الإرهاب", "Tütün ürünleri kullanımı": "استخدام منتجات التبغ", "Uyuşturucu kullanımı": "تعاطي المخدرات", "Yan konu (yoğun)": "موضوع ثانوي (مكثف)", "Yasadışı eylemler": "أنشطة غير قانونية", "Yaşam tarzı propagandası": "دعاية نمط الحياة", "Ürpertici veya ürkütücü sahneler": "مشاهد مزعجة أو مخيفة", "İnsanlığa karşı suçlar": "جرائم ضد الإنسانية", "İç mekân oranı (%)": "نسبة المشاهد الداخلية (%)", "Şiddet ve kan": "العنف والدم"});
  Object.assign(DICT.en, {"Dil ara veya yaz...": "Search or enter a language...", "Tema ara veya yaz...": "Search or enter a theme...", "Ülke ara veya yaz...": "Search or enter a country...", "0/500": "0/500"});
  Object.assign(DICT.ar, {"Dil ara veya yaz...": "ابحث عن لغة أو أدخلها...", "Tema ara veya yaz...": "ابحث عن موضوع أو أدخله...", "Ülke ara veya yaz...": "ابحث عن بلد أو أدخله...", "0/500": "0/500"});
  Object.assign(DICT.en, {"En nefret ettiğin film?": "Your most disliked movie?", "En çok film izlediğin gün?": "The day you watch the most movies?", "En çok film izlediğin saat?": "The time you watch the most movies?", "En çok film izlediğin yıl?": "The year you watched the most movies?", "Favori film türün?": "Your favorite movie genre?", "Favori film yapım ülkesi?": "Your favorite film-producing country?", "Favori film şehri?": "Your favorite film city?", "Favori yönetmen?": "Your favorite director?", "Geçerli bir e-posta adresi girin": "Enter a valid email address", "Her güvenlik sorusuna cevap verin": "Answer every security question", "Kullanıcı adı (3-32 karakter)": "Username (3–32 characters)", "Kullanıcı adı veya kayıt numarası": "Username or registration number", "Lütfen güvenlik doğrulamasını tamamlayın": "Please complete the security verification", "Ortalama film puanın?": "Your average movie rating?", "Veritabanı yoğunluğu nedeniyle kayıt geçici olarak alınamıyor. Lütfen biraz sonra tekrar deneyin.": "Registration is temporarily unavailable due to database load. Please try again shortly.", "Yeni şifre (min 6)": "New password (min. 6)", "Üyeliğiniz aktifleşti. E-posta doğrulaması gerekebileceğinden gerçek e-posta adresinizi kullandığınızdan emin olun.": "Your account has been activated. Use a valid email address in case email verification is required.", "İlk izlediğin film?": "The first movie you watched?", "İzlediğin film sayısı?": "How many movies have you watched?", "Şifre (min 6 karakter)": "Password (min. 6 characters)", "Şifreniz güncellendi. Giriş yapabilirsiniz.": "Your password has been updated. You can sign in now.", "Yönetim paneli yüklenemedi; sayfayı yenileyin.": "The admin panel could not be loaded; refresh the page.", "Aramayı sürdür": "Continue search", "Bu film için henüz kart oluşturulmadı.": "No card has been created for this movie yet.", "Aktarım başlatıldı.": "Import started.", "Aktarım tamamlandı.": "Import completed.", "Aktarım zaten tamamlanmış.": "The import has already been completed.", "Kullanıcı Adı Değiştir": "Change username", "Şifre Değiştir": "Change password", "İşlenen:": "Processed:", "Kaydedilen:": "Saved:", "Çakışma:": "Conflicts:", "Atlanan/hatalı:": "Skipped/failed:", "Durum:": "Status:", "Liste sıfırlanamadı.": "The list could not be reset.", "Listeden kaldırılsın mı?": "Remove from the list?", "Oluşturulacak kart yok.": "No cards to create.", "Önceki aktarım bulundu; kaldığı yerden sürdürülüyor.": "A previous import was found; resuming where it left off.", "İptal edildi; kaydedilmiş kayıtlar korundu.": "Cancelled; saved records were preserved.", "Bu liste zaten boş.": "This list is already empty.", "CSV dosyası en fazla 5 MB olabilir.": "CSV files can be up to 5 MB.", "CSV en fazla 5.000 film içerebilir.": "CSV can contain up to 5,000 movies.", "Veri kümesi seçin": "Select a dataset", "Bu panel yalnızca admin içindir.": "This panel is for administrators only.", "Onay bekleyen öneri yok.": "There are no suggestions awaiting approval.", "İşlem tamamlandı": "Operation completed", "Kart güncellendi.": "Card updated.", "Kart oluşturuldu.": "Card created."});
  Object.assign(DICT.ar, {"En nefret ettiğin film?": "ما الفيلم الذي تكرهه أكثر؟", "En çok film izlediğin gün?": "في أي يوم تشاهد أكبر عدد من الأفلام؟", "En çok film izlediğin saat?": "في أي وقت تشاهد أكبر عدد من الأفلام؟", "En çok film izlediğin yıl?": "في أي سنة شاهدت أكبر عدد من الأفلام؟", "Favori film türün?": "ما نوع أفلامك المفضل؟", "Favori film yapım ülkesi?": "ما بلد إنتاج أفلامك المفضل؟", "Favori film şehri?": "ما مدينة الأفلام المفضلة لديك؟", "Favori yönetmen?": "من مخرجك المفضل؟", "Geçerli bir e-posta adresi girin": "أدخل عنوان بريد إلكتروني صالحاً", "Her güvenlik sorusuna cevap verin": "أجب عن جميع أسئلة الأمان", "Kullanıcı adı (3-32 karakter)": "اسم المستخدم (3 إلى 32 حرفاً)", "Kullanıcı adı veya kayıt numarası": "اسم المستخدم أو رقم التسجيل", "Lütfen güvenlik doğrulamasını tamamlayın": "يرجى إكمال التحقق الأمني", "Ortalama film puanın?": "ما متوسط تقييمك للأفلام؟", "Veritabanı yoğunluğu nedeniyle kayıt geçici olarak alınamıyor. Lütfen biraz sonra tekrar deneyin.": "يتعذر التسجيل مؤقتاً بسبب ضغط قاعدة البيانات. حاول مرة أخرى بعد قليل.", "Yeni şifre (min 6)": "كلمة مرور جديدة (6 أحرف على الأقل)", "Üyeliğiniz aktifleşti. E-posta doğrulaması gerekebileceğinden gerçek e-posta adresinizi kullandığınızdan emin olun.": "تم تفعيل عضويتك. استخدم عنوان بريد إلكتروني حقيقياً لاحتمال الحاجة إلى التحقق منه.", "İlk izlediğin film?": "ما أول فيلم شاهدته؟", "İzlediğin film sayısı?": "كم عدد الأفلام التي شاهدتها؟", "Şifre (min 6 karakter)": "كلمة المرور (6 أحرف على الأقل)", "Şifreniz güncellendi. Giriş yapabilirsiniz.": "تم تحديث كلمة المرور. يمكنك تسجيل الدخول الآن.", "Yönetim paneli yüklenemedi; sayfayı yenileyin.": "تعذر تحميل لوحة الإدارة؛ حدّث الصفحة.", "Aramayı sürdür": "متابعة البحث", "Bu film için henüz kart oluşturulmadı.": "لم يتم إنشاء بطاقة لهذا الفيلم بعد.", "Aktarım başlatıldı.": "بدأ الاستيراد.", "Aktarım tamamlandı.": "اكتمل الاستيراد.", "Aktarım zaten tamamlanmış.": "اكتمل الاستيراد بالفعل.", "Kullanıcı Adı Değiştir": "تغيير اسم المستخدم", "Şifre Değiştir": "تغيير كلمة المرور", "İşlenen:": "تمت المعالجة:", "Kaydedilen:": "تم الحفظ:", "Çakışma:": "التعارضات:", "Atlanan/hatalı:": "تم التخطي/الأخطاء:", "Durum:": "الحالة:", "Liste sıfırlanamadı.": "تعذر إعادة ضبط القائمة.", "Listeden kaldırılsın mı?": "هل تريد الإزالة من القائمة؟", "Oluşturulacak kart yok.": "لا توجد بطاقات لإنشائها.", "Önceki aktarım bulundu; kaldığı yerden sürdürülüyor.": "تم العثور على استيراد سابق؛ جارٍ الاستئناف من حيث توقف.", "İptal edildi; kaydedilmiş kayıtlar korundu.": "تم الإلغاء؛ تم الاحتفاظ بالسجلات المحفوظة.", "Bu liste zaten boş.": "هذه القائمة فارغة بالفعل.", "CSV dosyası en fazla 5 MB olabilir.": "يجب ألا يتجاوز حجم ملف CSV خمسة ميغابايت.", "CSV en fazla 5.000 film içerebilir.": "يمكن أن يحتوي CSV على 5000 فيلم كحد أقصى.", "Veri kümesi seçin": "اختر مجموعة بيانات", "Bu panel yalnızca admin içindir.": "هذه اللوحة مخصصة للمسؤولين فقط.", "Onay bekleyen öneri yok.": "لا توجد اقتراحات بانتظار الموافقة.", "İşlem tamamlandı": "اكتملت العملية", "Kart güncellendi.": "تم تحديث البطاقة.", "Kart oluşturuldu.": "تم إنشاء البطاقة."});

  const EXTRA_EN = {
    "Dijital yayın tarihi": "Digital release date", "Fiziksel yayın tarihi": "Physical release date",
    "Ara": "Discover", "Keşfet": "Discover", "Alt türler": "Subgenres", "Kaynak bilgileri": "Source information",
    "Kaynak Bilgileri": "Source information", "Kaynak Hataları": "Source errors", "Yorumlar": "Comments", "Yorum": "Comment",
    "Öneri": "Suggestion", "oy": "votes", "oyla": "Rate", "dk": "min", "dakika": "minutes",
    "Filmin ana dili (original)": "Original language", "Filmin ana dili": "Original language", "Anahtar Kelimeler": "Keywords",
    "Ödüller": "Awards", "Hikâye Yeri": "Story location", "Çekim Yeri": "Filming location", "Mevsim": "Season",
    "Gece/Gündüz": "Night/Day", "İç/Dış Mekân": "Interior/Exterior", "Yetişkin içerik": "Adult content",
    "Propaganda ve Reklam": "Propaganda and Advertising", "Propaganda Türü (çok seçim)": "Propaganda Type (multi-select)",
    "Propaganda türü veya açıklama (isteğe bağlı)": "Propaganda type or description (optional)",
    "Hiç yok": "None", "Tarafsız kalıyor": "Remains neutral", "İçerik": "Content", "Yaklaşım": "Approach",
    "Gösterilmeyen içeriği değerlendirme": "Do not assess content that is not shown", "Bir veya birkaç sahnede var": "Present in one or more scenes",
    "Cinsellik ve çıplaklık düzeyi": "Level of sexuality and nudity", "Düzey (özel içerik)": "Level (specific content)", "Ayrıntılara veya yaz": "Add details or write",
    "LGBT+": "LGBT+", "Profilim": "My Profile", "Görünürlük ayarları": "Visibility settings",
    "Sadece filmin ana dilini dikkate al": "Consider only the film's original language",
    "Arama Raporu": "Search Report", "sayfa tarandı": "pages scanned", "film araştırma servisine gönderildi": "movies sent to research service",
    "film araştırma sonrası filtrelerden geçemedi": "movies did not pass filters after research", "aday görüldü": "candidates found",
    "aday yerel ön elemeden geçti": "candidates passed local pre-filtering", "Eşleşen film bulunamadı": "No matching movies found",
    "Global katalog taranıyor...": "Scanning global catalog...", "film araştırılıyor...": "movies being researched...",
    "Dosya seç": "Choose file", "Dosya seçilmedi": "No file selected", "CSV yüklenmedi.": "No CSV loaded.",
    "Aile Rehberi": "Family Guide", "Gelişmiş Filtreler": "Advanced Filters", "Film türü": "Genre",
    "Film türü ara": "Search genres", "Alt tür ara": "Search subgenres", "Sadece ana dili dikkate al": "Only consider original language",
    "Kaynak": "Source", "Kaynak Bağlantıları": "Source Links", "Site Puanı": "Site Rating", "Ortalama:": "Average:",
    "Not:": "Note:", "Tüm kullanıcıların puanları dahil edilir; isimler sadece puanını public yapanlar için gösterilir.": "All users' ratings are included; names are shown only for users who make their ratings public."
  };
  const EXTRA_AR = {
    "Dijital yayın tarihi": "تاريخ الإصدار الرقمي", "Fiziksel yayın tarihi": "تاريخ الإصدار المادي",
    "Ara": "اكتشف", "Keşfet": "اكتشف", "Alt türler": "الأنواع الفرعية", "Kaynak bilgileri": "معلومات المصادر",
    "Kaynak Bilgileri": "معلومات المصادر", "Kaynak Hataları": "أخطاء المصادر", "Yorumlar": "التعليقات", "Yorum": "تعليق",
    "Öneri": "اقتراح", "oy": "صوت", "oyla": "قيّم", "dk": "دقيقة", "dakika": "دقائق",
    "Filmin ana dili (original)": "اللغة الأصلية للفيلم", "Filmin ana dili": "اللغة الأصلية للفيلم", "Anahtar Kelimeler": "الكلمات المفتاحية",
    "Ödüller": "الجوائز", "Hikâye Yeri": "موقع أحداث القصة", "Çekim Yeri": "موقع التصوير", "Mevsim": "الفصل",
    "Gece/Gündüz": "ليل/نهار", "İç/Dış Mekân": "داخلي/خارجي", "Yetişkin içerik": "محتوى للبالغين",
    "Propaganda ve Reklam": "الدعاية والإعلان", "Propaganda Türü (çok seçim)": "نوع الدعاية (اختيارات متعددة)",
    "Propaganda türü veya açıklama (isteğe bağlı)": "نوع الدعاية أو وصفها (اختياري)",
    "Hiç yok": "لا يوجد", "Tarafsız kalıyor": "محايد", "İçerik": "المحتوى", "Yaklaşım": "النهج",
    "Gösterilmeyen içeriği değerlendirme": "لا تقيّم المحتوى غير المعروض", "Bir veya birkaç sahnede var": "موجود في مشهد واحد أو أكثر",
    "Cinsellik ve çıplaklık düzeyi": "مستوى المحتوى الجنسي والعري", "Düzey (özel içerik)": "المستوى (محتوى محدد)", "Ayrıntılara veya yaz": "أضف التفاصيل أو اكتب",
    "LGBT+": "مجتمع الميم+", "Profilim": "ملفي الشخصي", "Görünürlük ayarları": "إعدادات الظهور",
    "Sadece filmin ana dilini dikkate al": "اعتمد لغة الفيلم الأصلية فقط",
    "Arama Raporu": "تقرير البحث", "sayfa tarandı": "صفحات تم فحصها", "film araştırma servisine gönderildi": "أفلام أُرسلت إلى خدمة البحث",
    "film araştırma sonrası filtrelerden geçemedi": "أفلام لم تجتز الفلاتر بعد البحث", "aday görüldü": "مرشحون تم العثور عليهم",
    "aday yerel ön elemeden geçti": "مرشحون اجتازوا الفرز الأولي المحلي", "Eşleşen film bulunamadı": "لم يتم العثور على أفلام مطابقة",
    "Global katalog taranıyor...": "جارٍ فحص الفهرس العالمي...", "film araştırılıyor...": "أفلام قيد البحث...",
    "Dosya seç": "اختر ملفاً", "Dosya seçilmedi": "لم يتم اختيار ملف", "CSV yüklenmedi.": "لم يتم تحميل CSV.",
    "Aile Rehberi": "دليل العائلة", "Gelişmiş Filtreler": "الفلاتر المتقدمة", "Film türü": "النوع",
    "Film türü ara": "ابحث عن الأنواع", "Alt tür ara": "ابحث عن الأنواع الفرعية", "Sadece ana dili dikkate al": "اعتماد اللغة الأصلية فقط",
    "Kaynak": "المصدر", "Kaynak Bağlantıları": "روابط المصادر", "Site Puanı": "تقييم الموقع", "Ortalama:": "المتوسط:",
    "Not:": "ملاحظة:", "Tüm kullanıcıların puanları dahil edilir; isimler sadece puanını public yapanlar için gösterilir.": "تُحتسب تقييمات جميع المستخدمين؛ وتظهر الأسماء فقط لمن يتيحون تقييماتهم للعامة."
  };
  Object.assign(DICT.en, EXTRA_EN);
  Object.assign(DICT.ar, EXTRA_AR);
  // Common family-guide, filter-choice and card labels.
  const COMMON = {
    "Yetişkin içerik": ["Adult content", "محتوى للبالغين"], "Var": ["Yes", "نعم"], "Yok": ["No", "لا"],
    "Hiç yok": ["None", "لا يوجد"], "Tarafsız": ["Neutral", "محايد"], "Tarafsız kalıyor": ["Remains neutral", "محايد"],
    "Propaganda": ["Propaganda", "دعاية"], "Reklam": ["Advertising", "إعلان"], "Cinsellik": ["Sexuality", "المحتوى الجنسي"],
    "Çıplaklık": ["Nudity", "العري"], "Şiddet": ["Violence", "العنف"], "Uyuşturucu": ["Drugs", "المخدرات"],
    "Küfür": ["Profanity", "الألفاظ النابية"], "Korku": ["Horror", "الرعب"], "İçerik ve yaklaşım": ["Content and approach", "المحتوى والنهج"],
    "Gösterilmeyen içeriği değerlendirme": ["Do not assess unshown content", "لا تقيّم المحتوى غير المعروض"],
    "Bir veya birkaç sahnede var": ["Present in one or more scenes", "موجود في مشهد واحد أو أكثر"],
    "Cinsellik ve çıplaklık düzeyi": ["Sexuality and nudity level", "مستوى المحتوى الجنسي والعري"], "Düzey (özel içerik)": ["Level (specific content)", "المستوى (محتوى محدد)"],
    "Ayrıntılara veya yaz": ["Add details or write", "أضف التفاصيل أو اكتب"], "Propaganda Türü (çok seçim)": ["Propaganda Type (multi-select)", "نوع الدعاية (اختيارات متعددة)"],
    "Propaganda türü veya açıklama (isteğe bağlı)": ["Propaganda type or description (optional)", "نوع الدعاية أو وصفها (اختياري)"],
    "Sadece filmin ana dilini dikkate al": ["Only consider the original language", "اعتماد اللغة الأصلية فقط"],
    "Film türü": ["Genre", "النوع"], "Alt Türler": ["Subgenres", "الأنواع الفرعية"], "Kaynak Bilgileri": ["Source Information", "معلومات المصادر"],
    "Yorumlar": ["Comments", "التعليقات"], "Öneri": ["Suggestion", "اقتراح"], "Oyla": ["Rate", "قيّم"], "Oy sayısı": ["Vote count", "عدد الأصوات"],
    "Yapım Ülkeleri": ["Production Countries", "بلدان الإنتاج"], "Filmin ana dili": ["Original Language", "اللغة الأصلية للفيلم"],
    "Anahtar Kelimeler": ["Keywords", "الكلمات المفتاحية"], "Ödüller": ["Awards", "الجوائز"], "Hikâye Yeri": ["Story Location", "موقع أحداث القصة"],
    "Çekim Yeri": ["Filming Location", "موقع التصوير"], "Mevsim": ["Season", "الفصل"], "Gece/Gündüz": ["Night/Day", "ليل/نهار"],
    "İç/Dış Mekân": ["Interior/Exterior", "داخلي/خارجي"], "Profilim": ["My Profile", "ملفي الشخصي"], "Görünürlük ayarları": ["Visibility Settings", "إعدادات الظهور"]
  };
  for (const [k,v] of Object.entries(COMMON)) { if (!DICT.en[k]) DICT.en[k]=v[0]; if (!DICT.ar[k]) DICT.ar[k]=v[1]; }


  const FILTER_OPTIONS = {
    "Alkol kullanımı":["Alcohol use","تعاطي الكحول"], "Alternatif anlatımlı hikaye":["Alternative narrative","سرد بديل"], "Alternatif sonlu hikaye":["Alternate ending","نهاية بديلة"],
    "Amatör film":["Amateur film","فيلم هاوٍ"], "Ana veya yan karakter bir hayvan":["Animal as a main or supporting character","حيوان كشخصية رئيسية أو ثانوية"],
    "Ara ara geriye dönüşler yapan hikaye":["Story with occasional flashbacks","قصة تتخللها استرجاعات"], "Argo ve küfür kullanımı":["Slang and profanity","العامية والألفاظ النابية"],
    "Avangart film":["Avant-garde film","فيلم طليعي"], "Aynı hikayenin farklı bir yönünü anlatan başka bir film var":["Another film tells a different side of the same story","فيلم آخر يروي جانباً مختلفاً من القصة نفسها"],
    "Aynı hikayeyi benzer bir senaryoyla anlatan başka bir film var":["Another film tells the same story with a similar screenplay","فيلم آخر يروي القصة نفسها بسيناريو مشابه"],
    "Aynı hikayeyi farklı bir senaryoyla anlatan başka bir film var":["Another film tells the same story with a different screenplay","فيلم آخر يروي القصة نفسها بسيناريو مختلف"],
    "Açık deniz":["Open sea","البحر المفتوح"], "B movie":["B movie","فيلم من الفئة ب"], "Bazı nesnelerin renkli olduğu siyah beyaz":["Black and white with selected colored objects","أبيض وأسود مع عناصر ملوّنة"],
    "Bağımsız film":["Independent film","فيلم مستقل"], "Baştan sona giden hikaye":["Linear story","قصة خطية"], "Bir dizideki hikayenin devamı":["Continuation of a TV series story","تكملة قصة مسلسل تلفزيوني"],
    "Bir dizideki hikayenin öncesi":["Prequel to a TV series story","أحداث سابقة لقصة مسلسل"], "Bir dizideki karakterlerin farklı bir hikayesi":["A different story featuring characters from a TV series","قصة مختلفة بشخصيات من مسلسل"],
    "Bozkır":["Steppe","السهوب"], "Büyük prodüksiyon":["Big-budget production","إنتاج ضخم"], "Cinsel sahneler ve çıplaklık":["Sexual scenes and nudity","مشاهد جنسية وعري"],
    "Cinsel temas var":["Sexual contact","تلامس جنسي"], "Dağlık ve yüksek kesimler":["Mountainous and high-altitude areas","مناطق جبلية ومرتفعة"], "Deniz kenarı":["Seaside","الساحل"],
    "Devam filmi (önceki filmin doğrudan devamı)":["Sequel (direct continuation of a previous film)","جزء لاحق (امتداد مباشر لفيلم سابق)"], "Devam filmi var":["Has a sequel","له جزء لاحق"],
    "Dini propaganda":["Religious propaganda","دعاية دينية"], "Dogme 95":["Dogme 95","دوغما 95"], "Dış ses kullanımı":["Voice-over narration","التعليق الصوتي"], "El kamerası":["Handheld camera","كاميرا محمولة باليد"],
    "Engelli ana karakter":["Disabled main character","شخصية رئيسية من ذوي الإعاقة"], "Erkek ana karakter":["Male main character","شخصية رئيسية ذكر"], "Erkek cinsel organı gözüküyor":["Male genitalia shown","ظهور الأعضاء التناسلية الذكرية"],
    "Erkek figüran":["Male extra","كومبارس ذكر"], "Erkek kaba eti gözüküyor":["Male buttocks shown","ظهور أرداف رجل"], "Erkek yan karakter":["Male supporting character","شخصية ثانوية ذكر"],
    "Farklı hikayelerin ayrı ayrı anlatımı":["Separate telling of multiple stories","سرد قصص متعددة بشكل منفصل"], "Film Franchise (Film Markası / Serisi)":["Film franchise / series","سلسلة أفلام"],
    "G — Genel izleyici":["G — General audiences","G — مناسب لجميع المشاهدين"], "Gelecek":["Future","المستقبل"], "Genç ana karakter":["Young main character","شخصية رئيسية شابة"],
    "Gerçek olaylardan esinlenmiş":["Inspired by true events","مستوحى من أحداث حقيقية"], "Gerçekçi":["Realistic","واقعي"], "Hava":["Air / atmosphere","الهواء / الأجواء"], "Havadan çekim":["Aerial shot","لقطة جوية"],
    "Irkçılık, ayrımcılık, dini değerlere hakaret ve nefret suçu":["Racism, discrimination, religious insults and hate crimes","العنصرية والتمييز والإساءة للقيم الدينية وجرائم الكراهية"],
    "Kadın ana karakter":["Female main character","شخصية رئيسية أنثى"], "Kadın cinsel organı gözüküyor":["Female genitalia shown","ظهور الأعضاء التناسلية الأنثوية"], "Kadın emzirme organı gözüküyor":["Female breasts shown","ظهور ثديي امرأة"],
    "Kadın figüran":["Female extra","كومبارس أنثى"], "Kadın kaba eti gözüküyor":["Female buttocks shown","ظهور أرداف امرأة"], "Kadın yan karakter":["Female supporting character","شخصية ثانوية أنثى"],
    "Kasaba":["Town","بلدة"], "Köy":["Village","قرية"], "Kış":["Winter","الشتاء"], "LGBT+ ana karakter":["LGBT+ main character","شخصية رئيسية من مجتمع الميم+"],
    "LGBT+ figüran":["LGBT+ extra","كومبارس من مجتمع الميم+"], "LGBT+ içeriği":["LGBT+ content","محتوى مجتمع الميم+"], "LGBT+ yan karakter":["LGBT+ supporting character","شخصية ثانوية من مجتمع الميم+"],
    "Mavi filtre":["Blue filter","مرشح أزرق"], "Milattan önce":["BCE","قبل الميلاد"], "Müziksiz film":["Film without music","فيلم بلا موسيقى"], "NC-17 — 17 yaş ve üstü":["NC-17 — ages 17 and over","NC-17 — للأعمار 17 فما فوق"],
    "NR — Sınıflandırılmamış":["NR — Not rated","NR — غير مصنّف"], "Nadir müzikli film":["Film with rare music","فيلم بموسيقى نادرة"], "Nehir kenarı":["Riverside","ضفة النهر"], "Nikahsız ilişkiler":["Unmarried relationships","علاقات خارج الزواج"],
    "Orman":["Forest","غابة"], "Orta yaşlı ana karakter":["Middle-aged main character","شخصية رئيسية في منتصف العمر"], "Ortası önce anlatılıp, öncesi ve sonrası sonra anlatılan hikaye":["Story that begins in the middle, then tells what came before and after","قصة تبدأ من المنتصف ثم تروي ما قبل ذلك وما بعده"],
    "PG — Ebeveyn gözetimi":["PG — Parental guidance","PG — إرشاد الوالدين"], "PG-13 — 13 yaş altı ebeveyn":["PG-13 — parental guidance under 13","PG-13 — إرشاد الوالدين لمن هم دون 13"], "Pan / tilt":["Pan / tilt","تحريك أفقي / عمودي"],
    "Pedofili, ensest ve diğer cinsel sapkınlıklar":["Pedophilia, incest and other sexual abuse themes","الاعتداء الجنسي على الأطفال وسفاح القربى وموضوعات اعتداء أخرى"], "Penatrasyon var":["Penetration shown","ظهور إيلاج"],
    "Propaganda filmi":["Propaganda film","فيلم دعائي"], "Propaganda ve Reklam":["Propaganda and Advertising","الدعاية والإعلان"], "R — 17 yaş altı ebeveyn":["R — under 17 requires parental guidance","R — يتطلب إشراف الوالدين لمن هم دون 17"],
    "Reboot (Yeniden Başlatma)":["Reboot","إعادة إطلاق"], "Reklam":["Advertising","إعلان"], "Remake (Yeniden Çevrim)":["Remake","إعادة إنتاج"], "Renkli":["Color","ملوّن"],
    "Renkli ve siyah beyaz sahneler karışık":["Mixed color and black-and-white scenes","مشاهد ملوّنة وأبيض وأسود مختلطة"], "Sabit kamera":["Static camera","كاميرا ثابتة"], "Sanat filmi / art-house":["Art film / art-house","فيلم فني"],
    "Sarı filtre":["Yellow filter","مرشح أصفر"], "Sepya tonu":["Sepia tone","درجة سيبيا"], "Ses dublajı çoğunlukla stüdyoda yapılmış":["Sound dubbing mostly recorded in a studio","دبلجة صوتية نُفذت غالباً في الاستوديو"],
    "Sessiz film":["Silent film","فيلم صامت"], "Sevişme var":["Sexual intercourse shown","ظهور ممارسة جنسية"], "Siyah beyaz":["Black and white","أبيض وأسود"], "Siyah beyaz + kırmızı vurgu":["Black and white with red accents","أبيض وأسود مع لمسات حمراء"],
    "Siyasi propaganda":["Political propaganda","دعاية سياسية"], "Sonbahar":["Autumn","الخريف"], "Sondan başa doğru giden hikaye":["Story told backwards","قصة تُروى من النهاية إلى البداية"],
    "Sonradan renklendirilmiş":["Colorized later","مُلوّن لاحقاً"], "Sonu olmayan hikaye":["Open-ended story","قصة مفتوحة النهاية"], "Sonu önce anlatılıp başı sonra anlatılan hikaye":["Story that tells the ending first","قصة تُروى نهايتها أولاً"],
    "Steadicam":["Steadicam","ستيديكام"], "Stüdyo filmi":["Studio film","فيلم استوديو"], "Sürekli doğal ortam gürültüsü":["Continuous natural ambient noise","ضجيج بيئي طبيعي مستمر"], "Sınırlı renkler kullanılmış":["Limited color palette","لوحة ألوان محدودة"],
    "Sıradışı ve aşırı tesadüfi olaylara dayalı tamamen kurgusal senaryo":["Entirely fictional plot based on extraordinary coincidences","حبكة خيالية بالكامل تقوم على مصادفات غير عادية"], "Takip çekimi":["Tracking shot","لقطة تتبع"], "Tamamen gerçek olaylara sadık":["Faithful to true events","ملتزم تماماً بالأحداث الحقيقية"],
    "Tek renk tonu (monokrom)":["Monochrome","أحادي اللون"], "Terör":["Terrorism","الإرهاب"], "Teşhircilik yok ama aşırı çıplaklık var":["No exhibitionism, but extensive nudity","لا يوجد استعراض جنسي لكن يوجد عري مكثف"],
    "Tütün ürünleri kullanımı":["Tobacco use","استخدام التبغ"], "Uyuşturucu kullanımı":["Drug use","تعاطي المخدرات"], "Vinç çekimi":["Crane shot","لقطة رافعة"], "Yasadışı eylemler":["Illegal activities","أنشطة غير قانونية"], "Yaz":["Summer","الصيف"],
    "Yaşam tarzı propagandası":["Lifestyle propaganda","دعاية لنمط حياة"], "Yaşlı ana karakter":["Elderly main character","شخصية رئيسية مسنة"], "Yoğun gürültülü efekt kullanımı":["Heavy use of noisy sound effects","استخدام مكثف للمؤثرات الصوتية الصاخبة"],
    "Yoğun müzik kullanımı":["Heavy use of music","استخدام مكثف للموسيقى"], "Zoom kullanımı":["Zoom use","استخدام التقريب"], "Çocuk ana karakter":["Child main character","شخصية رئيسية طفل"], "Çocuk figüran":["Child extra","كومبارس طفل"], "Çocuk yan karakter":["Child supporting character","شخصية ثانوية طفل"],
    "Çok az olayın olduğu durgun hikaye":["Slow story with few events","قصة هادئة قليلة الأحداث"], "Çok fazla olayın olduğu hareketli hikaye":["Fast-paced story with many events","قصة سريعة الإيقاع كثيرة الأحداث"], "Çoğunlukla gerçek olaylara dayalı":["Mostly based on true events","مبنية غالباً على أحداث حقيقية"],
    "Çoğunlukla renkli":["Mostly color","ملوّن في الغالب"], "Çoğunlukla siyah beyaz":["Mostly black and white","أبيض وأسود في الغالب"], "Çöl":["Desert","الصحراء"], "Çıplaklık az":["Mild nudity","عري محدود"], "Öpüşme var":["Kissing shown","ظهور التقبيل"],
    "Ürpertici veya ürkütücü sahneler":["Disturbing or frightening scenes","مشاهد مزعجة أو مخيفة"], "Ütopik":["Utopian","طوباوي"], "İdeolojik propaganda":["Ideological propaganda","دعاية أيديولوجية"], "İlkbahar":["Spring","الربيع"], "İnsanlığa karşı suçlar":["Crimes against humanity","جرائم ضد الإنسانية"], "İç ses kullanımı":["Inner voice / internal monologue","الصوت الداخلي / المونولوج الداخلي"], "Şehir":["City","مدينة"], "Şiddet ve kan":["Violence and blood","العنف والدم"]
  };
  for (const [k,v] of Object.entries(FILTER_OPTIONS)) { DICT.en[k]=v[0]; DICT.ar[k]=v[1]; }
  Object.assign(DICT.en, {"1.33:1 (klasik 4:3)":"1.33:1 (classic 4:3)","1.37:1 (Akademi)":"1.37:1 (Academy)","1.66:1 (Avrupa)":"1.66:1 (European)","1.78:1 (16:9)":"1.78:1 (16:9)","1.85:1 (Amerikan geniş)":"1.85:1 (American widescreen)","1:1 (kare)":"1:1 (square)","2.00:1 (Univisium)":"2.00:1 (Univisium)","2.20:1 (70mm)":"2.20:1 (70mm)","2.35:1 (CinemaScope)":"2.35:1 (CinemaScope)","2.39:1 (Modern anamorfik)":"2.39:1 (modern anamorphic)","2.76:1 (Ultra Panavision)":"2.76:1 (Ultra Panavision)"});
  Object.assign(DICT.ar, {"1.33:1 (klasik 4:3)":"1.33:1 (4:3 الكلاسيكي)","1.37:1 (Akademi)":"1.37:1 (الأكاديمية)","1.66:1 (Avrupa)":"1.66:1 (أوروبي)","1.78:1 (16:9)":"1.78:1 (16:9)","1.85:1 (Amerikan geniş)":"1.85:1 (شاشة أمريكية عريضة)","1:1 (kare)":"1:1 (مربع)","2.00:1 (Univisium)":"2.00:1 (يونيفيزيوم)","2.20:1 (70mm)":"2.20:1 (70 مم)","2.35:1 (CinemaScope)":"2.35:1 (سينما سكوب)","2.39:1 (Modern anamorfik)":"2.39:1 (أنامورفي حديث)","2.76:1 (Ultra Panavision)":"2.76:1 (ألترا بانافيجن)"});


  const INFO_EN = {
    "IMDb puanı 0–10 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.": "IMDb rating ranges from 0 to 10. Set the minimum and maximum together to define a rating range.",
    "Minimum IMDb oy sayısıdır. Boş bırakıldığında varsayılan eşik uygulanır; 0 girildiğinde minimum oy sınırı kaldırılır.": "Minimum number of IMDb votes. If left blank, the default threshold applies; entering 0 removes the minimum-vote limit.",
    "TMDB puanı 0–100 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.": "TMDB rating ranges from 0 to 100. Set the minimum and maximum together to define a rating range.",
    "Filmin TMDB üzerinde sahip olması gereken en düşük oy sayısıdır. 0 girildiğinde bu sınır uygulanmaz.": "Minimum number of votes the movie must have on TMDB. Enter 0 to disable this limit.",
    "Filmin gösterime girdiği yıl için alt ve üst sınırdır. Geçerli aralık 1870–2070'tir.": "Lower and upper release-year limits. The valid range is 1870–2070.",
    "Film süresi dakika cinsindendir. Alt ve üst sınırları birlikte kullanabilirsiniz.": "Runtime is measured in minutes. You can set both lower and upper limits.",
    "Hikâyede görülen farklı mekân sayısının alt ve üst sınırıdır. Tek mekân filmleri için 1 kullanın.": "Lower and upper limits for the number of distinct story locations. Use 1 for a single-location film.",
    "Ana karakter, yan karakter ve figüran sayıları için ayrı alt ve üst sınırlar belirler.": "Set separate minimum and maximum counts for main characters, supporting characters, and extras.",
    "Filmin yaş sınıflandırmasıdır. Seçilen sınıflandırmalarla eşleşen filmler getirilir.": "The movie's age rating. Results match the selected classifications.",
    "Filmdeki gündüz sahnelerinin yaklaşık oranıdır. Kalan oran gece sahnelerini temsil eder.": "Approximate proportion of daytime scenes. The remaining proportion represents night scenes.",
    "Filmdeki dış mekân sahnelerinin yaklaşık oranıdır. Kalan oran iç mekân sahnelerini temsil eder.": "Approximate proportion of exterior scenes. The remaining proportion represents interior scenes.",
    "Konuşma yoğunluğu altyazı metni ve mevcut analiz verileriyle değerlendirilir. Değer yükseldikçe diyalog ağırlığı artar.": "Dialogue density is assessed using subtitle text and available analysis. Higher values indicate more dialogue-heavy films.",
    "Aile rehberi, filmde görülen içeriğin yoğunluğunu ve filmin bu içeriğe yaklaşımını ayrı ayrı belirtir. Yalnızca ekranda gösterilen veya açıkça anlatılan içerik değerlendirilmelidir.": "The Family Guide separately describes the intensity of content shown and the film's attitude toward it. Assess only content that is shown or explicitly described."
  };
  const INFO_AR = {
    "IMDb puanı 0–10 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.": "يتراوح تقييم IMDb من 0 إلى 10. حدّد الحدين الأدنى والأقصى معاً لضبط النطاق.",
    "Minimum IMDb oy sayısıdır. Boş bırakıldığında varsayılan eşik uygulanır; 0 girildiğinde minimum oy sınırı kaldırılır.": "الحد الأدنى لعدد أصوات IMDb. عند تركه فارغاً يُطبّق الحد الافتراضي؛ وإدخال 0 يلغي هذا القيد.",
    "TMDB puanı 0–100 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.": "يتراوح تقييم TMDB من 0 إلى 100. حدّد الحدين الأدنى والأقصى معاً لضبط النطاق.",
    "Filmin TMDB üzerinde sahip olması gereken en düşük oy sayısıdır. 0 girildiğinde bu sınır uygulanmaz.": "الحد الأدنى لعدد الأصوات التي يجب أن يحصل عليها الفيلم في TMDB. أدخل 0 لإلغاء القيد.",
    "Filmin gösterime girdiği yıl için alt ve üst sınırdır. Geçerli aralık 1870–2070'tir.": "الحدان الأدنى والأقصى لسنة إصدار الفيلم. النطاق الصالح هو 1870–2070.",
    "Film süresi dakika cinsindendir. Alt ve üst sınırları birlikte kullanabilirsiniz.": "تُقاس مدة الفيلم بالدقائق. يمكنك تحديد الحدين الأدنى والأقصى.",
    "Hikâyede görülen farklı mekân sayısının alt ve üst sınırıdır. Tek mekân filmleri için 1 kullanın.": "الحدان الأدنى والأقصى لعدد المواقع المختلفة في القصة. استخدم 1 للأفلام التي تدور في موقع واحد.",
    "Ana karakter, yan karakter ve figüran sayıları için ayrı alt ve üst sınırlar belirler.": "حدّد حدوداً دنيا وعليا منفصلة للشخصيات الرئيسية والثانوية والكومبارس.",
    "Filmin yaş sınıflandırmasıdır. Seçilen sınıflandırmalarla eşleşen filmler getirilir.": "التصنيف العمري للفيلم. تظهر الأفلام المطابقة للتصنيفات المحددة.",
    "Filmdeki gündüz sahnelerinin yaklaşık oranıdır. Kalan oran gece sahnelerini temsil eder.": "النسبة التقريبية لمشاهد النهار في الفيلم؛ وتمثل النسبة المتبقية مشاهد الليل.",
    "Filmdeki dış mekân sahnelerinin yaklaşık oranıdır. Kalan oran iç mekân sahnelerini temsil eder.": "النسبة التقريبية للمشاهد الخارجية؛ وتمثل النسبة المتبقية المشاهد الداخلية.",
    "Konuşma yoğunluğu altyazı metni ve mevcut analiz verileriyle değerlendirilir. Değer yükseldikçe diyalog ağırlığı artar.": "تُقيّم كثافة الحوار باستخدام نصوص الترجمة والبيانات التحليلية المتاحة. كلما ارتفعت القيمة زادت كثافة الحوار.",
    "Aile rehberi, filmde görülen içeriğin yoğunluğunu ve filmin bu içeriğe yaklaşımını ayrı ayrı belirtir. Yalnızca ekranda gösterilen veya açıkça anlatılan içerik değerlendirilmelidir.": "يعرض دليل العائلة شدة المحتوى الظاهر وموقف الفيلم منه كلٌّ على حدة. ينبغي تقييم ما يظهر على الشاشة أو يُوصف بوضوح فقط."
  };
  Object.assign(DICT.en, INFO_EN); Object.assign(DICT.ar, INFO_AR);
  Object.assign(DICT.en, {
    "Filmin ana türlerini seçin. Birden fazla tür seçildiğinde seçiminize uyan filmler aranır.": "Choose the movie's main genres. Multiple selections are matched together.",
    "Ana türleri daha ayrıntılı alt türlerle daraltır. Birden fazla alt tür seçebilirsiniz.": "Narrow main genres using more specific subgenres. You can select multiple subgenres.",
    "Hikâyede kullanılan klişe, motif ve tekrar eden anlatı unsurlarını seçer.": "Select tropes, motifs, and recurring narrative devices used in the story.",
    "Filmin işlediği ana temaları seçer. Tema seçimi tür seçiminden farklıdır.": "Select the main themes explored by the film. Themes are different from genres.",
    "Filmin TMDB kaydındaki özgün dilidir. Yalnızca ana dili dikkate al seçeneği açıksa konuşulan diğer diller eşleştirmeye katılmaz.": "The original language in the movie's TMDB record. When original-language-only is enabled, other spoken languages are ignored.",
    "Filmin yapımında yer alan ülkeleri filtreler; hikâyenin geçtiği ülkeyle aynı olmak zorunda değildir.": "Filters countries involved in production; they do not have to be where the story takes place.",
    "Yönetmen adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "Searches by director. Matching people appear as you type.",
    "Senarist adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "Searches by writer. Matching people appear as you type.",
    "Oyuncu adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "Searches by actor. Matching people appear as you type.",
    "TMDB anahtar kelimeleriyle film içeriğini daha ayrıntılı eşleştirir.": "Matches movie content more precisely using TMDB keywords.",
    "Yalnızca ilgili ödülü kazanan filmleri eşleştirir.": "Matches only films that won the selected award.",
    "Ödüle aday gösterilmiş filmleri eşleştirir; kazanmış olması gerekmez.": "Matches films nominated for the award; winning is not required."
  });
  Object.assign(DICT.ar, {
    "Filmin ana türlerini seçin. Birden fazla tür seçildiğinde seçiminize uyan filmler aranır.": "اختر الأنواع الرئيسية للفيلم. تُطابق النتائج الاختيارات المتعددة معاً.",
    "Ana türleri daha ayrıntılı alt türlerle daraltır. Birden fazla alt tür seçebilirsiniz.": "ضيّق الأنواع الرئيسية باستخدام أنواع فرعية أكثر تحديداً. يمكنك اختيار أكثر من نوع.",
    "Hikâyede kullanılan klişe, motif ve tekrar eden anlatı unsurlarını seçer.": "اختر الأنماط السردية والرموز والعناصر المتكررة في القصة.",
    "Filmin işlediği ana temaları seçer. Tema seçimi tür seçiminden farklıdır.": "اختر الموضوعات الرئيسية التي يتناولها الفيلم. الموضوعات تختلف عن الأنواع.",
    "Filmin TMDB kaydındaki özgün dilidir. Yalnızca ana dili dikkate al seçeneği açıksa konuşulan diğer diller eşleştirmeye katılmaz.": "اللغة الأصلية في سجل الفيلم على TMDB. عند تفعيل خيار اللغة الأصلية فقط، تُستبعد اللغات الأخرى المنطوقة من المطابقة.",
    "Filmin yapımında yer alan ülkeleri filtreler; hikâyenin geçtiği ülkeyle aynı olmak zorunda değildir.": "يُرشّح البلدان المشاركة في الإنتاج، وليس بالضرورة البلد الذي تدور فيه القصة.",
    "Yönetmen adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "يبحث باسم المخرج. تظهر الأسماء المطابقة أثناء الكتابة.",
    "Senarist adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "يبحث باسم كاتب السيناريو. تظهر الأسماء المطابقة أثناء الكتابة.",
    "Oyuncu adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.": "يبحث باسم الممثل. تظهر الأسماء المطابقة أثناء الكتابة.",
    "TMDB anahtar kelimeleriyle film içeriğini daha ayrıntılı eşleştirir.": "يطابق محتوى الفيلم بدقة أكبر باستخدام الكلمات المفتاحية في TMDB.",
    "Yalnızca ilgili ödülü kazanan filmleri eşleştirir.": "يطابق الأفلام التي فازت بالجائزة المحددة فقط.",
    "Ödüle aday gösterilmiş filmleri eşleştirir; kazanmış olması gerekmez.": "يطابق الأفلام المرشحة للجائزة؛ ولا يشترط الفوز بها."
  });


  Object.assign(DICT.en, {
    "Havuz A (keyword'lü):": "Pool A (with keywords):", "Havuz B (keyword'süz):": "Pool B (without keywords):", "film eşleşti": "movies matched",
    "Araştırma servisine gönderiliyor...": "Sending to research service...", "Arama başlatılıyor...": "Starting search...", "Arama tamamlandı.": "Search completed.",
    "TMDB oy sayısı": "TMDB vote count", "IMDb oy sayısı": "IMDb vote count", "sadece ana dil": "original language only", "ana+konuşulan": "original + spoken languages",
    "Propaganda türü:": "Propaganda type:", "Ek açıklama (isteğe bağlı)": "Additional description (optional)", "Gösterilmeyen içeriği değerlendirme": "Do not assess unshown content",
    "Yan konu (yoğun)": "Secondary topic (strong)", "Ana konu (çok yoğun)": "Main topic (very strong)", "Kötü gösteriyor": "Portrays negatively", "Meşrulaştırıyor": "Justifies",
    "Ayrıntı verilmedi": "No details provided", "Puan dağılımını gör": "View rating distribution", "Puan ver": "Rate", "Oyla": "Rate"
  });
  Object.assign(DICT.ar, {
    "Havuz A (keyword'lü):": "المجموعة أ (مع كلمات مفتاحية):", "Havuz B (keyword'süz):": "المجموعة ب (دون كلمات مفتاحية):", "film eşleşti": "أفلام متطابقة",
    "Araştırma servisine gönderiliyor...": "جارٍ الإرسال إلى خدمة البحث...", "Arama başlatılıyor...": "جارٍ بدء البحث...", "Arama tamamlandı.": "اكتمل البحث.",
    "TMDB oy sayısı": "عدد أصوات TMDB", "IMDb oy sayısı": "عدد أصوات IMDb", "sadece ana dil": "اللغة الأصلية فقط", "ana+konuşulan": "الأصلية والمنطوقة",
    "Propaganda türü:": "نوع الدعاية:", "Ek açıklama (isteğe bağlı)": "وصف إضافي (اختياري)", "Gösterilmeyen içeriği değerlendirme": "لا تقيّم المحتوى غير المعروض",
    "Yan konu (yoğun)": "موضوع ثانوي (مكثف)", "Ana konu (çok yoğun)": "موضوع رئيسي (مكثف جداً)", "Kötü gösteriyor": "يعرضه بصورة سلبية", "Meşrulaştırıyor": "يبرّره",
    "Ayrıntı verilmedi": "لم تُقدّم تفاصيل", "Puan dağılımını gör": "عرض توزيع التقييمات", "Puan ver": "قيّم", "Oyla": "قيّم"
  });

  const TAXONOMY_TRANSLATIONS = [
    ["Absürt komedi","Absurd comedy","كوميديا عبثية"],["Aile dramı","Family drama","دراما عائلية"],["Beden korkusu","Body horror","رعب جسدي"],["Biyografik dram","Biographical drama","دراما سيرة ذاتية"],["Buluntu görüntü korkusu","Found-footage horror","رعب اللقطات المكتشفة"],["Büyüme hikâyesi","Coming-of-age story","قصة بلوغ ونضج"],["Cadı korkusu","Witch horror","رعب الساحرات"],["Canavar korkusu","Monster horror","رعب الوحوش"],["Casusluk filmi","Spy film","فيلم تجسس"],["Dans filmi","Dance film","فيلم رقص"],["Dedektif filmi","Detective film","فيلم تحرٍّ"],["Distopik bilim kurgu","Dystopian science fiction","خيال علمي ديستوبي"],["Dostluk filmi","Buddy / friendship film","فيلم صداقة"],["Doğa/çevre korkusu","Eco-horror","رعب بيئي"],["Doğaüstü korku","Supernatural horror","رعب خارق للطبيعة"],["Dövüş sanatları filmi","Martial arts film","فيلم فنون قتالية"],["Dövüş sanatları komedisi","Martial arts comedy","كوميديا فنون قتالية"],["Felaket filmi","Disaster film","فيلم كوارث"],["Gangster filmi","Gangster film","فيلم عصابات"],["Gerçeküstü film","Surrealist film","فيلم سريالي"],["Giallo","Giallo","جيالو"],["Gizemli cinayet","Mystery murder","جريمة قتل غامضة"],["Gotik korku","Gothic horror","رعب قوطي"],["Halk korkusu","Folk horror","رعب الفلكلور"],["Halk müzikalı","Folk musical","مسرحية موسيقية شعبية"],["Hapishane dramı","Prison drama","دراما السجون"],["Hayatta kalma filmi","Survival film","فيلم بقاء"],["Hukuk gerilimi","Legal thriller","إثارة قانونية"],["Kara film","Film noir","فيلم نوار"],["Kara komedi","Dark comedy","كوميديا سوداء"],["Komplo gerilimi","Conspiracy thriller","إثارة مؤامرات"],["Kostüm dramı","Costume drama","دراما أزياء تاريخية"],["Kozmik korku","Cosmic horror","رعب كوني"],["Kung fu filmi","Kung fu film","فيلم كونغ فو"],["Kurt adam korkusu","Werewolf horror","رعب المستذئبين"],["Kıyamet sonrası","Post-apocalyptic","ما بعد نهاية العالم"],["Mahkeme dramı","Courtroom drama","دراما قاعة المحكمة"],["Müzik belgeseli","Music documentary","وثائقي موسيقي"],["Müzik dramı","Music drama","دراما موسيقية"],["Müzikal komedi","Musical comedy","كوميديا غنائية"],["Polis soruşturması","Police procedural","تحقيقات الشرطة"],["Politik gerilim","Political thriller","إثارة سياسية"],["Politik hiciv","Political satire","سخرية سياسية"],["Psikolojik dram","Psychological drama","دراما نفسية"],["Psikolojik gerilim","Psychological thriller","إثارة نفسية"],["Rahat gizem","Cozy mystery","غموض هادئ"],["Revizyonist western","Revisionist western","ويسترن تنقيحي"],["Romantik dram","Romantic drama","دراما رومانسية"],["Romantik komedi","Romantic comedy","كوميديا رومانسية"],["Sahte belgesel","Mockumentary","وثائقي ساخر"],["Samuray filmi","Samurai film","فيلم ساموراي"],["Savaş dramı","War drama","دراما حرب"],["Savaş karşıtı film","Anti-war film","فيلم مناهض للحرب"],["Screwball komedi","Screwball comedy","كوميديا لولبية"],["Seri katil filmi","Serial killer film","فيلم قاتل متسلسل"],["Siberpunk","Cyberpunk","سايبربانك"],["Slapstick komedi","Slapstick comedy","كوميديا تهريجية"],["Slasher korku","Slasher horror","رعب القاتل المتسلسل"],["Soygun filmi","Heist film","فيلم سرقة كبرى"],["Spagetti western","Spaghetti western","ويسترن إيطالي"],["Spor dramı","Sports drama","دراما رياضية"],["Steampunk","Steampunk","ستيم بانك"],["Suç belgeseli","Crime documentary","وثائقي جريمة"],["Süper kahraman filmi","Superhero film","فيلم أبطال خارقين"],["Tarihî dram","Historical drama","دراما تاريخية"],["Tarihî olay dramı","Historical event drama","دراما أحداث تاريخية"],["Tıp/hastane dramı","Medical / hospital drama","دراما طبية / مستشفى"],["Uzay bilim kurgusu","Space science fiction","خيال علمي فضائي"],["Vampir korkusu","Vampire horror","رعب مصاصي الدماء"],["Yeni kara film","Neo-noir","نيو نوار"],["Yol filmi","Road movie","فيلم طريق"],["Zaman yolculuğu","Time travel","السفر عبر الزمن"],["Zombi korkusu","Zombie horror","رعب الزومبي"],["Çağdaş western","Contemporary western","ويسترن معاصر"],["İntikam gerilimi","Revenge thriller","إثارة انتقامية"],["İş yeri dramı","Workplace drama","دراما مكان العمل"],
    ["Aile sırrının kuşaklar boyunca saklanması","Family secret kept across generations","سر عائلي مخفي عبر الأجيال"],["Anlatıcının gerçeği saklaması","Narrator conceals the truth","إخفاء الراوي للحقيقة"],["Ayrı büyüyen aile üyelerinin buluşması","Family members separated while growing up reunite","لقاء أفراد عائلة نشؤوا متفرقين"],["Ayrıntılı plan","Elaborate plan","خطة محكمة"],["Açık uçlu final","Open-ended finale","نهاية مفتوحة"],["Aşk uğruna kimliğini veya hayatını değiştirme","Changing identity or life for love","تغيير الهوية أو الحياة من أجل الحب"],["Aşk üçgeni","Love triangle","مثلث حب"],["Aşkın arkadaşlıktan doğması","Love grows out of friendship","نشوء الحب من الصداقة"],["Beklenmedik ittifak","Unexpected alliance","تحالف غير متوقع"],["Beklenmedik kurtarıcı","Unexpected rescuer","منقذ غير متوقع"],["Beklenmedik ters köşe","Unexpected twist","انعطافة مفاجئة"],["Bir karakterin başkasının yerine geçmesi","A character takes another's place","شخصية تحل محل شخصية أخرى"],["Birbirine bağlı görünen tesadüfler","Seemingly connected coincidences","مصادفات تبدو مترابطة"],["Birbirine zıt kişilerin âşık olması","Opposites fall in love","وقوع شخصين متضادين في الحب"],["Büyük finalde gerçeklerin ortaya çıkması","Truth revealed in the grand finale","انكشاف الحقائق في النهاية الكبرى"],["Cinayet tanığı","Murder witness","شاهد جريمة قتل"],["Daha önce görülen nesnenin önem kazanması","Previously seen object becomes important","اكتساب غرض ظهر سابقاً أهمية"],["Dostluğun düşmanlığa dönüşmesi","Friendship turns into enmity","تحول الصداقة إلى عداوة"],["Düşmanların birlikte hayatta kalması","Enemies must survive together","اضطرار الأعداء إلى النجاة معاً"],["Düşmanlıktan aşka","Enemies to lovers","تحول العداوة إلى حب"],["Düşmanın müttefike dönüşmesi","Enemy becomes an ally","تحول العدو إلى حليف"],["Ebeveyn-çocuk buluşması","Parent and child reunion","لقاء الوالد والطفل"],["Ebeveynin çocuğunu araması","Parent searches for their child","بحث أحد الوالدين عن طفله"],["Emeklilikten geri dönüş","Comeback from retirement","العودة بعد التقاعد"],["Esaretten kaçış","Escape from captivity","الهروب من الأسر"],["Eski düşmanla iş birliği","Team-up with an old enemy","التعاون مع عدو قديم"],["Eski sevgililerin yeniden bir araya gelmesi","Former lovers reunite","اجتماع الحبيبين السابقين مجدداً"],["Evlatlık gerçeği","Adoption revelation","انكشاف حقيقة التبني"],["Felaketten tek başına kurtulma","Sole survivor of a disaster","الناجي الوحيد من كارثة"],["Finalde ihanet","Betrayal at the finale","خيانة في النهاية"],["Geleceği önceden görme","Seeing the future in advance","رؤية المستقبل مسبقاً"],["Gerçek kimliğin finalde ortaya çıkması","True identity revealed at the end","انكشاف الهوية الحقيقية في النهاية"],["Geçmişe dönerek hatayı düzeltme","Returning to the past to correct a mistake","العودة إلى الماضي لتصحيح خطأ"],["Geçmişin hayaleti","Ghost from the past","شبح من الماضي"],["Geçmişteki sırrın açığa çıkması","A past secret is revealed","انكشاف سر من الماضي"],["Gizli ajanda","Hidden agenda","أجندة خفية"],["Gizli ebeveynlik","Secret parentage","أبوة أو أمومة سرية"],["Gizli görevde kimlik saklama","Concealing identity on an undercover mission","إخفاء الهوية في مهمة سرية"],["Gizli hazine","Hidden treasure","كنز مخفي"],["Gizli ikiz","Secret twin","توأم مخفي"],["Gizli ilişki","Secret relationship","علاقة سرية"],["Gizli kimliğin açığa çıkması","Secret identity exposed","انكشاف الهوية السرية"],["Gizli mirasçı","Secret heir","وريث سري"],["Gizli polis","Undercover police officer","شرطي متخفٍ"],["Gizli topluluk","Secret society","جمعية سرية"],["Gizli çocuk","Secret child","طفل مخفي"],["Gücün insanı yozlaştırması","Power corrupts","السلطة تفسد الإنسان"],["Gücünü keşfetme","Discovering one's power","اكتشاف القوة الذاتية"],["Güvenilmez anlatıcı","Unreliable narrator","راوٍ غير موثوق"],["Hafıza kaybı","Memory loss","فقدان الذاكرة"],["Haksız mahkûmiyet","Wrongful conviction","إدانة ظالمة"],["Hayatların tesadüfen kesişmesi","Lives cross by chance","تقاطع حياة أشخاص بالمصادفة"],["Hayatta kalan son kişi","Last person standing","آخر شخص باقٍ"],["Hazine avı","Treasure hunt","البحث عن كنز"],["Herkesin şüpheli olması","Everyone is a suspect","الجميع مشتبه بهم"],["Kaderin çağrısı","Call of destiny","نداء القدر"],["Kahramanın düşmanına dönüşmesi","Hero becomes the villain's enemy","تحول البطل إلى عدو خصمه"],["Kahramanın kendi hatasının bedelini ödemesi","Hero pays for their own mistake","دفع البطل ثمن خطئه"],["Kahramanın kendi karanlık tarafıyla yüzleşmesi","Hero confronts their dark side","مواجهة البطل جانبه المظلم"],["Kapalı mekânda katil arama","Searching for a killer in a locked setting","البحث عن قاتل في مكان مغلق"],["Kapalı yerde mahsur kalma","Trapped in a confined place","الاحتجاز في مكان مغلق"],["Karşılıksız aşk","Unrequited love","حب من طرف واحد"],["Kavuşamayan âşıklar","Lovers kept apart","حبيبان لا يستطيعان الاجتماع"],["Kayıp eser","Lost artifact","قطعة أثرية مفقودة"],["Kayıp kişinin geri dönmesi","Missing person returns","عودة شخص مفقود"],["Kaçak durumuna düşen kahraman","Hero becomes a fugitive","تحول البطل إلى هارب"],["Kaçırılma","Kidnapping","اختطاف"],["Kefaret yayı","Redemption arc","مسار التكفير عن الذنب"],["Kehanetin gerçekleşmesi","Prophecy comes true","تحقق النبوءة"],["Kimlik değişimi","Identity swap","تبديل الهوية"],["Kimliğini gizleyerek yaşama","Living under a hidden identity","العيش بهوية مخفية"],["Koruyucu ile korunan arasında bağ","Bond between protector and protected","رابطة بين الحامي والمحمي"],["Kriminal zekâ","Criminal mastermind","عبقرية إجرامية"],["Kusursuz soygun planı","Perfect heist plan","خطة سرقة مثالية"],["Kötü ikiz","Evil twin","التوأم الشرير"],["Kötü karakterin haklı gerekçesi olması","Villain has a justified motive","امتلاك الشرير دافعاً مبرراً"],["Kötü karakterin kurtuluşu","Villain's redemption","خلاص الشرير"],["Küçük bir kararın büyük sonuçlar doğurması","Small decision has major consequences","قرار صغير يؤدي إلى عواقب كبيرة"],["Küçümsenen kişinin yükselişi","Underdog rises","صعود الشخص المستهان به"],["Kıyameti önleme yarışı","Race to prevent the apocalypse","سباق لمنع نهاية العالم"],["Mahsur kalma","Being stranded","الاحتجاز أو العلوق"],["Mutlu sonun bozulması","Happy ending is undone","إفساد النهاية السعيدة"],["Ortağın ihaneti","Partner's betrayal","خيانة الشريك"],["Planın ters gitmesi","Plan goes wrong","فشل الخطة"],["Rehine ile kaçıran arasında bağ oluşması","Bond forms between hostage and captor","نشوء رابطة بين الرهينة والخاطف"],["Rehine krizi","Hostage crisis","أزمة رهائن"],["Sahte ilişki","Fake relationship","علاقة زائفة"],["Sahte iz / yanıltıcı ipucu","False trail / misleading clue","أثر زائف / دليل مضلل"],["Sahte ölüm","Faked death","وفاة مزيفة"],["Seçilmiş kişi","Chosen one","الشخص المختار"],["Son anda gelen itiraf","Last-minute confession","اعتراف في اللحظة الأخيرة"],["Son anda kurtarılma","Last-minute rescue","إنقاذ في اللحظة الأخيرة"],["Son bir iş","One last job","المهمة الأخيرة"],["Son fedakârlık","Final sacrifice","التضحية الأخيرة"],["Son tanığın peşine düşülmesi","Pursuit of the last witness","مطاردة الشاهد الأخير"],["Soygun ekibinin bir araya gelmesi","Heist crew assembles","اجتماع فريق السرقة"],["Soygun sırasında beklenmedik engel","Unexpected obstacle during a heist","عقبة غير متوقعة أثناء السرقة"],["Suçlu kılığında sızma","Infiltration disguised as a criminal","التسلل متنكراً كمجرم"],["Suçun başkasına yüklenmesi","Someone else is framed for the crime","تلفيق الجريمة لشخص آخر"],["Sırrın açığa çıkması","Secret is revealed","انكشاف السر"],["Tanık koruma","Witness protection","حماية الشهود"],["Tanığın susturulması","Witness silenced","إسكات الشاهد"],["Tehlikedeki çocuk","Child in danger","طفل في خطر"],["Trajik aşk","Tragic love","حب مأساوي"],["Usta ve çırak","Master and apprentice","المعلم والمتدرب"],["Ustanın ölümü","Master's death","وفاة المعلم"],["Uzun süredir kayıp akraba","Long-lost relative","قريب مفقود منذ زمن"],["Yabancı bir dünyaya düşme","Thrown into a strange world","السقوط في عالم غريب"],["Yanlış anlaşılmanın ilişkiyi bozması","Misunderstanding ruins a relationship","سوء فهم يفسد علاقة"],["Yanlış kimlik","Mistaken identity","هوية خاطئة"],["Yanlış kişiye emanet edilen sır","Secret entrusted to the wrong person","سر اؤتمن عليه الشخص الخطأ"],["Yanlış suçlama","False accusation","اتهام باطل"],["Yanlış yerde yanlış zamanda","Wrong place, wrong time","في المكان الخطأ والوقت الخطأ"],["Yanlışlıkla kahraman olma","Becoming a hero by accident","التحول إلى بطل بالمصادفة"],["Yasak aşk","Forbidden love","حب ممنوع"],["Yer değiştiren bedenler","Body swap","تبادل الأجساد"],["Yozlaştırıcı güç (motif)","Corrupting power (motif)","السلطة المفسدة (عنصر سردي)"],["Yıllar sonra yeniden karşılaşma","Reunion after many years","لقاء بعد سنوات طويلة"],["Zaman döngüsüne sıkışma","Trapped in a time loop","الوقوع في حلقة زمنية"],["Zamanla yarış","Race against time","سباق مع الزمن"],["Zoraki ortaklık","Forced partnership","شراكة قسرية"],["Zıt karakterlerin ortaklığı","Partnership of opposites","شراكة بين شخصيتين متضادتين"],["Çalınan nesnenin beklenenden farklı çıkması","Stolen object is not what it seems","اتضاح أن الشيء المسروق ليس كما يبدو"],["Çifte hayat","Double life","حياة مزدوجة"],["Çocuğun ebeveynini kurtarması","Child saves their parent","إنقاذ الطفل لأحد والديه"],["Çıkar evliliği","Marriage of convenience","زواج مصلحة"],["Ölmediği sanılan karakterin geri dönmesi","Character presumed dead returns","عودة شخصية ظُن أنها ماتت"],["Ölümden dönüş","Return from death","العودة من الموت"],["Ölüme yakın deneyim","Near-death experience","تجربة الاقتراب من الموت"],["Önceden verilen ipucunun anlam kazanması","Earlier clue gains significance","اكتساب دليل سابق أهمية"],["Örtbas","Cover-up","تستر"],["Öğrencinin ustayı aşması","Student surpasses the master","تفوّق التلميذ على المعلم"],["İhanete uğrayan kahramanın intikamı","Betrayed hero takes revenge","انتقام البطل الذي تعرض للخيانة"],["İki tarafın aynı hedefin peşinde olması","Both sides pursue the same goal","سعي الطرفين وراء الهدف نفسه"],["İkili ajan","Double agent","عميل مزدوج"],["İkinci benlik","Alter ego","الأنا البديلة"],["İkizlerin karıştırılması","Twins are mistaken for each other","الخلط بين التوأمين"],["İktidara yükseliş","Rise to power","الصعود إلى السلطة"],["İlk görüşte aşk","Love at first sight","الحب من النظرة الأولى"],["İmkânsız görev","Impossible mission","مهمة مستحيلة"],["İntikam yemini","Vow of revenge","قسم الانتقام"],["İntikamın hedefi şaşırması","Revenge targets the wrong person","توجيه الانتقام إلى الشخص الخطأ"],["İntikamın yeni bir intikam doğurması","Revenge leads to further revenge","الانتقام يولّد انتقاماً جديداً"],["İsteksiz kahraman","Reluctant hero","بطل متردد"],["İtibardan düşüş","Fall from grace","السقوط من المكانة"],["İtiraf","Confession","اعتراف"],["İyi karakterin kötüye dönüşmesi","Good character turns evil","تحول الشخصية الطيبة إلى الشر"],["İyilik yapanın karşılığında kötülük görmesi","Kindness is repaid with cruelty","مقابلة الإحسان بالإساءة"],["İçeriden hain","Insider traitor","خائن من الداخل"],["İçeriden iş","Inside job","عملية من الداخل"],
    ["Adalet","Justice","العدالة"],["Ahlaki ikilemler","Moral dilemmas","معضلات أخلاقية"],["Aidiyet","Belonging","الانتماء"],["Aile bağları","Family bonds","الروابط العائلية"],["Aile içi çatışma","Family conflict","صراع عائلي"],["Aileyle yeniden birleşme","Family reunion","لمّ شمل الأسرة"],["Aşk ve bağlılık","Love and commitment","الحب والالتزام"],["Barış ve uzlaşma","Peace and reconciliation","السلام والمصالحة"],["Baskı ve otoriterlik","Oppression and authoritarianism","القمع والاستبداد"],["Bağışlama","Forgiveness","التسامح"],["Beden imajı","Body image","صورة الجسد"],["Bellek ve unutma","Memory and forgetting","الذاكرة والنسيان"],["Bilim ve etik","Science and ethics","العلم والأخلاق"],["Cinsiyet eşitsizliği","Gender inequality","عدم المساواة بين الجنسين"],["Cinsiyet kimliği","Gender identity","الهوية الجندرية"],["Cinsiyetçilik","Sexism","التمييز الجنسي"],["Delilik ve akıl sağlığı","Madness and mental health","الجنون والصحة النفسية"],["Din ve maneviyat","Religion and spirituality","الدين والروحانية"],["Dostluk","Friendship","الصداقة"],["Ebeveynlik ve çocuk yetiştirme","Parenting and child-rearing","الأبوة وتربية الأطفال"],["Fedakârlık","Sacrifice","التضحية"],["Gerçek ve aldatma","Truth and deception","الحقيقة والخداع"],["Geçmişle hesaplaşma","Confronting the past","مواجهة الماضي"],["Gizlilik ve gözetim","Privacy and surveillance","الخصوصية والمراقبة"],["Göç ve yerinden edilme","Migration and displacement","الهجرة والتهجير"],["Gücün yozlaştırması","Corruption of power","فساد السلطة"],["Güç ve iktidar","Power and authority","القوة والسلطة"],["Hayatın anlamı","Meaning of life","معنى الحياة"],["Irkçılık","Racism","العنصرية"],["Kardeşlik","Brotherhood","الأخوّة"],["Kayıp ve yas","Loss and grief","الفقد والحزن"],["Kefaret ve arınma","Redemption and atonement","الخلاص والتكفير"],["Kendini kabul","Self-acceptance","تقبّل الذات"],["Kendini keşfetme","Self-discovery","اكتشاف الذات"],["Kimlik arayışı","Search for identity","البحث عن الهوية"],["Korku ve cesaret","Fear and courage","الخوف والشجاعة"],["Kuşak çatışması","Generational conflict","صراع الأجيال"],["Pişmanlık","Regret","الندم"],["Sadakat","Loyalty","الولاء"],["Sanat ve yaratıcılık","Art and creativity","الفن والإبداع"],["Savaşın insani bedeli","Human cost of war","الكلفة الإنسانية للحرب"],["Sosyal adaletsizlik","Social injustice","الظلم الاجتماعي"],["Suçluluk","Guilt","الشعور بالذنب"],["Sömürgecilik","Colonialism","الاستعمار"],["Sömürü","Exploitation","الاستغلال"],["Sınıf atlama ve toplumsal hareketlilik","Social mobility","الحراك الاجتماعي"],["Sınıf eşitsizliği","Class inequality","عدم المساواة الطبقية"],["Sınıf mücadelesi","Class struggle","الصراع الطبقي"],["Takıntı","Obsession","الهوس"],["Teknoloji ve insanlık","Technology and humanity","التكنولوجيا والإنسانية"],["Toplumsal dışlanma","Social exclusion","الإقصاء الاجتماعي"],["Travma ve iyileşme","Trauma and healing","الصدمة والتعافي"],["Umut","Hope","الأمل"],["Umutsuzluk","Despair","اليأس"],["Vatan ve aidiyet duygusu","Homeland and belonging","الوطن والانتماء"],["Yabancılaşma","Alienation","الاغتراب"],["Yalnızlık","Loneliness","الوحدة"],["Yasak aşk","Forbidden love","الحب المحرّم"],["Yoksulluk","Poverty","الفقر"],["Yolsuzluk ve yozlaşma","Corruption and moral decay","الفساد والانحلال"],["Zamanın geçişi","Passage of time","مرور الزمن"],["Zenginlik ve açgözlülük","Wealth and greed","الثروة والجشع"],["Çevre yıkımı","Environmental destruction","التدمير البيئي"],["Çocukluk","Childhood","الطفولة"],["Ölüm ve fanilik","Death and mortality","الموت والفناء"],["Önyargı ve ayrımcılık","Prejudice and discrimination","التحيز والتمييز"],["Özgür irade ve kader","Free will and fate","الإرادة الحرة والقدر"],["Özgürlük","Freedom","الحرية"],["Özgürlük ve güvenlik ikilemi","Freedom versus security dilemma","معضلة الحرية والأمن"],["İhanet","Betrayal","الخيانة"],["İnanç ve şüphe","Faith and doubt","الإيمان والشك"],["İnsan ve doğa","Humanity and nature","الإنسان والطبيعة"],["İntikam","Revenge","الانتقام"],["İyilik ve kötülük","Good and evil","الخير والشر"],["Şöhret ve ünlülük","Fame and celebrity","الشهرة والنجومية"]
  ];
  for (const [tr, en, ar] of TAXONOMY_TRANSLATIONS) { DICT.en[tr] = en; DICT.ar[tr] = ar; }


  const GENRE_LABELS = {
    "Aksiyon":["Action","أكشن"],"Macera":["Adventure","مغامرة"],"Animasyon":["Animation","رسوم متحركة"],"Komedi":["Comedy","كوميديا"],"Suç":["Crime","جريمة"],"Belgesel":["Documentary","وثائقي"],"Dram":["Drama","دراما"],"Aile":["Family","عائلي"],"Fantastik":["Fantasy","فانتازيا"],"Tarih":["History","تاريخي"],"Korku":["Horror","رعب"],"Müzik":["Music","موسيقى"],"Gizem":["Mystery","غموض"],"Romantik":["Romance","رومانسي"],"Bilim Kurgu":["Science Fiction","خيال علمي"],"TV film":["TV Movie","فيلم تلفزيوني"],"Gerilim":["Thriller","إثارة"],"Savaş":["War","حرب"],"Vahşi Batı":["Western","ويسترن"],"Bilim kurgu":["Science Fiction","خيال علمي"],"Çocuk":["Kids","أطفال"]
  };
  for (const [k,v] of Object.entries(GENRE_LABELS)) { DICT.en[k]=v[0]; DICT.ar[k]=v[1]; }


  Object.assign(DICT.en, {
    "Araştırmaya dayalı veriler yapay zeka ile sınıflandırılır, arama servisi açık. Nesnel veriler sabit kaynaklara dayalı.": "Research-based data is classified by AI, and web search is enabled. Objective data comes from fixed sources.",
    "Yapay zeka kapalı, araştırmaya dayalı veriler devre dışı. Sadece sabit kaynaklar ve arama servisi açık.": "AI is off and research-based data is disabled. Only fixed sources and web search are enabled.",
    "Yapay zeka açık, arama servisi kapalı. Nesnel veriler sabit kaynaklara, subjektif veriler yapay zekaya dayalı.": "AI is on and web search is off. Objective data comes from fixed sources; subjective data is assessed by AI.",
    "Yapay zeka ve arama servisi kapalı. Sadece sabit kaynaklara dayalı nesnel veriler.": "AI and web search are off. Only objective data from fixed sources is used.",
    "Başlıyor": "Starting", "kaynaklar çekiliyor": "fetching sources", "sınıflandırılıyor": "classifying", "önbellekten": "from cache", "okunuyor": "reading",
    " — kaynaklar çekiliyor": " — fetching sources", " — YZ": " — AI", " — önbellekten": " — from cache", " — okunuyor": " — reading",
    "tamamlandı": "completed", "Havuz:": "Pool:", "keyword'lü": "with keywords", "keyword'süz": "without keywords",
    "Araştırma grubu": "Research batch", "işleniyor": "processing", "yapay zeka": "AI", "tahmini": "estimated",
    "CSV önbelleğinden": "from CSV cache", "film bulundu": "movies found", "Global katalogdan": "from global catalog", "aday": "candidates",
    "Tüm sıralamalar ve genişletilmiş arama denendi.": "All sort orders and expanded search were tried.", "Bu turda yeni film bulunamadı.": "No new movies were found in this round."
  });
  Object.assign(DICT.en, {"Giriş / Kayıt":"Sign in / Register", "Varsayılan":"Default","Roma":"Rome","Pers":"Persian","Mısır":"Egypt","Yunan":"Greece"});
  Object.assign(DICT.ar, {"Giriş / Kayıt":"تسجيل الدخول / إنشاء حساب", "Varsayılan":"افتراضي","Roma":"روما","Pers":"فارس","Mısır":"مصر","Yunan":"اليونان"});
  Object.assign(DICT.ar, {
    "Araştırmaya dayalı veriler yapay zeka ile sınıflandırılır, arama servisi açık. Nesnel veriler sabit kaynaklara dayalı.": "تُصنّف البيانات البحثية بالذكاء الاصطناعي، والبحث عبر الويب مفعّل. تستند البيانات الموضوعية إلى مصادر ثابتة.",
    "Yapay zeka kapalı, araştırmaya dayalı veriler devre dışı. Sadece sabit kaynaklar ve arama servisi açık.": "الذكاء الاصطناعي متوقف والبيانات البحثية معطلة. المصادر الثابتة والبحث عبر الويب فقط مفعّلان.",
    "Yapay zeka açık, arama servisi kapalı. Nesnel veriler sabit kaynaklara, subjektif veriler yapay zekaya dayalı.": "الذكاء الاصطناعي مفعّل والبحث عبر الويب متوقف. تستند البيانات الموضوعية إلى مصادر ثابتة والبيانات التقديرية إلى الذكاء الاصطناعي.",
    "Yapay zeka ve arama servisi kapalı. Sadece sabit kaynaklara dayalı nesnel veriler.": "الذكاء الاصطناعي والبحث عبر الويب متوقفان. تُستخدم البيانات الموضوعية من المصادر الثابتة فقط.",
    "Başlıyor": "جارٍ البدء", "kaynaklar çekiliyor": "جارٍ جلب المصادر", "sınıflandırılıyor": "جارٍ التصنيف", "önbellekten": "من الذاكرة المؤقتة", "okunuyor": "جارٍ القراءة",
    " — kaynaklar çekiliyor": " — جارٍ جلب المصادر", " — YZ": " — الذكاء الاصطناعي", " — önbellekten": " — من الذاكرة المؤقتة", " — okunuyor": " — جارٍ القراءة",
    "tamamlandı": "اكتمل", "Havuz:": "المجموعة:", "keyword'lü": "مع كلمات مفتاحية", "keyword'süz": "دون كلمات مفتاحية",
    "Araştırma grubu": "دفعة البحث", "işleniyor": "قيد المعالجة", "yapay zeka": "الذكاء الاصطناعي", "tahmini": "تقديري",
    "CSV önbelleğinden": "من ذاكرة CSV المؤقتة", "film bulundu": "أفلام تم العثور عليها", "Global katalogdan": "من الفهرس العالمي", "aday": "مرشحون",
    "Tüm sıralamalar ve genişletilmiş arama denendi.": "تمت تجربة جميع ترتيبات الفرز والبحث الموسّع.", "Bu turda yeni film bulunamadı.": "لم يتم العثور على أفلام جديدة في هذه الجولة."
  });


  const EXTRA_TRANSLATIONS = {
    "Yapım Ülkeleri":"Production Countries", "Yapım ülkeleri":"Production countries",
    "Bilim-Kurgu":"Science Fiction", "Bilim-Kurgu Filmi":"Science Fiction Film", "Bilim Kurgu":"Science Fiction", "Bilim kurgu":"Science Fiction",
    "Kayıt":"Register", "Herkese açık":"Public", "herkese açık":"public", "gizli":"private",
    "Toplam":"Total", "film":"films", "Yıla göre":"By year", "Puana göre":"By rating", "IMDb'ye göre":"By IMDb rating", "Kendi puanıma göre":"By my rating",
    "CSV aktar":"Import CSV", "CSV aktar (aynı dosya yeniden seçilirse kaldığı yerden devam eder)":"Import CSV (selecting the same file again resumes where it left off)",
    "Bu listeyi sıfırla":"Reset this list", "Liste görünürlüğü":"List visibility", "Puan görünürlüğü":"Rating visibility",
    "Puanlarım ismimle herkese açık görünsün (site puanına her durumda katılır)":"Show my ratings publicly under my name (they always count toward the site rating)",
    "Kullanıcı:":"User:", "Kayıt #":"Registration #", "açık":"public", "gizli":"private", "Sayfa boyutu":"Page size", "Sayfa başına":"Per page",
    "Önceki":"Previous", "Sonraki":"Next", "Tüm Kartları Oluştur":"Generate All Cards", "Tümünü seç":"Select all", "Seçilenleri listeden kaldır":"Remove selected from list", "Tüm veri kümesini sil":"Delete entire dataset",
    "Aramak için yazın":"Type to search", "Aramak için yazın...":"Type to search...", "Anahtar kelime aramak için yazın":"Type to search keywords", "Anahtar kelimelerde aramak için yazın":"Type to search keywords",
    "Serbest metin değeri için birebir eşleşme aranır.":"An exact match is required for a free-text value.",
    "Aktif filtreler:":"Active filters:", "Aktif filtreler":"Active filters", "Filtreleri gevşetmeyi deneyin veya":"Try relaxing the filters or", "Aramayı sürdür":"Continue search",
    "Hazırlanıyor...":"Preparing...", "Arama başlatılıyor...":"Starting search...", "Arama tamamlandı":"Search complete", "Arama sürüyor":"Search in progress",
    "Film aranıyor...":"Searching for films...", "Filmler aranıyor...":"Searching for films...", "Kaynaklar araştırılıyor...":"Researching sources...", "Sonuçlar hazırlanıyor...":"Preparing results...",
    "Başlıyor":"Starting", "işleniyor":"processing", "tamamlandı":"completed", "kaynaklar çekiliyor":"fetching sources", "sınıflandırılıyor":"classifying", "önbellekten":"from cache", "okunuyor":"reading", "aday":"candidates", "film bulundu":"films found",
    "Milattan önce":"Before Common Era", "Gelecek":"Future", "Şehir":"City", "Kasaba":"Town", "Köy":"Village", "Dağlık ve yüksek kesimler":"Mountains and highlands", "Çöl":"Desert", "Bozkır":"Steppe", "Orman":"Forest", "Deniz kenarı":"Seaside", "Nehir kenarı":"Riverside", "Açık deniz":"Open sea", "Hava":"Air",
    "İlkbahar":"Spring", "Yaz":"Summer", "Sonbahar":"Autumn", "Kış":"Winter", "Gündüz":"Day", "Gece":"Night", "İç mekân":"Interior", "Dış mekân":"Exterior", "İç/Dış Mekân":"Interior/Exterior",
    "Ödül":"Award", "Ödüller":"Awards", "Ödül adayları":"Award nominees", "Ödül adaylığı":"Award nomination", "Kazanan":"Winner", "Aday":"Nominee", "Kazanılan":"Won", "Aday gösterilen":"Nominated",
    "Hikâyenin geçtiği yerler":"Story locations", "Hikâyenin geçtiği dönem":"Story period", "Filmin çekildiği yerler":"Filming locations", "Hikâye Dönemi":"Story period",
    "Kişiler":"People", "Şirketler":"Companies", "Kişi":"Person", "Yapım şirketi":"Production company", "Oyuncular":"Cast", "Yönetmen":"Director", "Senarist":"Writer", "Yapımcı":"Producer",
    "Yetişkin içerik":"Adult content", "Var":"Yes", "Yok":"No", "İçerik":"Content", "Yaklaşım":"Approach", "Gösterilmeyen içeriği değerlendirme":"Do not assess content that is not shown", "Bir veya daha fazla sahne":"One or more scenes", "Cinsellik ve çıplaklık düzeyi":"Sexuality and nudity level", "Düzey (özel içerik)":"Level (specific content)", "Ayrıntılar":"Details", "Yaz":"Write", "Propaganda türü":"Propaganda type", "İsteğe bağlı tür/açıklama":"Optional type/description", "Açıklama":"Description", "LGBT+":"LGBT+",
    "Dosya seç":"Choose file", "Dosya seçilmedi":"No file selected",
    "Rotten Tomatoes Tomatometer (en az)":"Rotten Tomatoes Tomatometer (min)", "Tomatometer (en çok)":"Tomatometer (max)",
    "Rotten Tomatoes Popcornmeter (en az)":"Rotten Tomatoes Popcornmeter (min)", "Popcornmeter (en çok)":"Popcornmeter (max)",
    "Metacritic User Score (en az)":"Metacritic User Score (min)", "Metacritic User Score (en çok)":"Metacritic User Score (max)",
    "Oyuncu sayısı (en az)":"Cast size (min)", "Oyuncu sayısı (en çok)":"Cast size (max)",
    "Rotten Tomatoes":"Rotten Tomatoes", "Tomatometer (en az)":"Tomatometer (min)", "Tomatometer (en çok)":"Tomatometer (max)",
    "Popcornmeter (en az)":"Popcornmeter (min)", "Popcornmeter (en çok)":"Popcornmeter (max)", "Metacritic User Score":"Metacritic User Score",
    "Tomatometer":"Tomatometer", "Popcornmeter":"Popcornmeter", "Metascore":"Metascore", "User Score":"User Score", "Trakt":"Trakt", "RogerEbert":"RogerEbert",
    "Veri Kaynakları":"Data Sources", "Veri Analiz Kaynakları":"Data Analysis Sources", "Diyalog Yoğunluğu":"Dialogue Density", "Altyazı analizi":"Subtitle analysis",
    "Diğer izleme kaynakları":"Other streaming sources", "(Serbest değer; virgül veya satırla ayırın.)":"(Custom value; separate with commas or new lines.)",
    "Teknik Stil":"Technical Style", "Ses":"Sound", "Renk Stili":"Color Style", "En-Boy Oranı":"Aspect Ratio", "YZ analizi":"AI analysis", "Letterboxd":"Letterboxd",
    "Filmin ana dili (original)":"Original film language", "Filmde konuşulan diller (spoken)":"Languages spoken in the film", "TMDB Puanı":"TMDB Rating", "IMDb ID":"IMDb ID", "Site Puanı":"Site Rating", "Üye puanı":"Member Rating",
    "Oyuncu sayısı":"Cast size", "Ödül kazanımları":"Awards won", "Ödül adaylıkları":"Award nominations", "Nitelikli değerlendirmeler":"Qualified reviews", "4K UHD / Dolby Vision / Dolby Atmos / Blu-ray":"4K UHD / Dolby Vision / Dolby Atmos / Blu-ray", "Dijital yayın tarihi":"Digital release date", "Fiziksel yayın tarihi":"Physical release date", "Ayrıntılı site puanları":"Detailed site ratings", "Parents Guide kaynakları":"Parents Guide sources", "OMDb Rotten Tomatoes":"OMDb Rotten Tomatoes", "Hasılat":"Revenue", "Bütçe":"Budget", "Yönetmen":"Director", "Senarist":"Writer", "Oyuncular":"Cast", "Yapımcı":"Producer", "Yapım Şirketleri":"Production Companies", "Yapım Ülkeleri":"Production Countries", "Tür":"Genre", "Alt Türler":"Subgenres", "Klişeler / Anlatı Motifleri":"Tropes / Narrative Motifs", "Temalar":"Themes", "Anahtar Kelimeler":"Keywords", "Yaş Sınırı":"Age Rating", "Ödüller":"Awards", "Metascore":"Metascore", "Diyalog Yoğunluğu":"Dialogue Density", "Mekân Sayısı":"Number of Locations", "Aile Rehberi":"Family Guide", "Özgün Eser":"Original Work",
    "Oyuncu":"Actor", "Yapımcı":"Producer", "Yapay Zekâ":"AI", "Altyazı":"Subtitles", "Diğer":"Other", "Alan → Kaynak Dökümü":"Field → Source Breakdown", "Kaynak Bilgileri":"Source Information", "Ortalama":"Average", "oy":"votes", "Not":"Note", "Tüm kullanıcıların puanları dahil edilir; isimler sadece puanını public yapanlar için gösterilir.":"All user ratings are included; names are shown only for users who make their ratings public.", "IMDb Parents Guide":"IMDb Parents Guide", "Common Sense Media":"Common Sense Media", "MDBList Community Votes":"MDBList Community Votes", "MDBList AI Estimates":"MDBList AI Estimates"
  };
  Object.assign(DICT.en, {
    "Tomatometer (en az oy)":"Tomatometer (min votes)",
    "Popcornmeter (en az oy)":"Popcornmeter (min votes)",
    "Metascore (en az inc.)":"Metascore (min reviews)",
    "User Score (en az oy)":"User Score (min votes)",
    "Ücretli kaynakları dahil etme":"Exclude paid sources",
    "Ücretsiz":"Free",
    "Kinopoisk bilgileri":"Kinopoisk information",
    "Film eleştirmenleri":"Film critics",
    "Olumlu eleştiri":"Positive reviews",
    "Rus eleştirmenleri":"Russian critics",
    "İnceleme sayısı":"Review count",
    "Yaş sınırı":"Age limit",
    "Yapım durumu":"Production status",
    "Beklenti puanı":"Awaiting score",
    "Slogan":"Tagline",
    "Kinopoisk sayfası":"Kinopoisk page"
  });
  Object.assign(DICT.en, EXTRA_TRANSLATIONS);
  Object.assign(DICT.ar, {
    "Yapım Ülkeleri":"بلدان الإنتاج", "Yapım ülkeleri":"بلدان الإنتاج",
    "Bilim-Kurgu":"خيال علمي", "Bilim-Kurgu Filmi":"فيلم خيال علمي", "Bilim Kurgu":"خيال علمي", "Bilim kurgu":"خيال علمي",
    "Kayıt":"إنشاء حساب", "Herkese açık":"عام", "herkese açık":"عام", "gizli":"خاص",
    "Toplam":"الإجمالي", "film":"أفلام", "Yıla göre":"حسب السنة", "Puana göre":"حسب التقييم", "IMDb'ye göre":"حسب تقييم IMDb", "Kendi puanıma göre":"حسب تقييمي",
    "CSV aktar":"استيراد CSV", "CSV aktar (aynı dosya yeniden seçilirse kaldığı yerden devam eder)":"استيراد CSV (عند اختيار الملف نفسه مجدداً، يُستأنف من موضع التوقف)",
    "Bu listeyi sıfırla":"إعادة ضبط هذه القائمة", "Liste görünürlüğü":"ظهور القائمة", "Puan görünürlüğü":"ظهور التقييمات",
    "Puanlarım ismimle herkese açık görünsün (site puanına her durumda katılır)":"إظهار تقييماتي للعامة باسمي (تُحتسب دائماً ضمن تقييم الموقع)",
    "Kullanıcı:":"المستخدم:", "Kayıt #":"رقم التسجيل #", "açık":"عام", "gizli":"خاص", "Sayfa boyutu":"حجم الصفحة", "Sayfa başına":"لكل صفحة",
    "Önceki":"السابق", "Sonraki":"التالي", "Tüm Kartları Oluştur":"إنشاء جميع البطاقات", "Tümünü seç":"تحديد الكل", "Seçilenleri listeden kaldır":"إزالة المحدد من القائمة", "Tüm veri kümesini sil":"حذف مجموعة البيانات بالكامل",
    "Aramak için yazın":"اكتب للبحث", "Aramak için yazın...":"اكتب للبحث...", "Anahtar kelime aramak için yazın":"اكتب للبحث عن الكلمات المفتاحية", "Anahtar kelimelerde aramak için yazın":"اكتب للبحث عن الكلمات المفتاحية",
    "Serbest metin değeri için birebir eşleşme aranır.":"يجب أن تتطابق قيمة النص الحر تماماً.",
    "Aktif filtreler:":"الفلاتر النشطة:", "Aktif filtreler":"الفلاتر النشطة", "Filtreleri gevşetmeyi deneyin veya":"جرّب تخفيف الفلاتر أو", "Aramayı sürdür":"متابعة البحث",
    "Hazırlanıyor...":"جارٍ التحضير...", "Arama başlatılıyor...":"جارٍ بدء البحث...", "Arama tamamlandı":"اكتمل البحث", "Arama sürüyor":"البحث جارٍ",
    "Film aranıyor...":"جارٍ البحث عن الأفلام...", "Filmler aranıyor...":"جارٍ البحث عن الأفلام...", "Kaynaklar araştırılıyor...":"جارٍ البحث في المصادر...", "Sonuçlar hazırlanıyor...":"جارٍ إعداد النتائج...",
    "Başlıyor":"جارٍ البدء", "işleniyor":"قيد المعالجة", "tamamlandı":"اكتمل", "kaynaklar çekiliyor":"جارٍ جلب المصادر", "sınıflandırılıyor":"جارٍ التصنيف", "önbellekten":"من الذاكرة المؤقتة", "okunuyor":"جارٍ القراءة", "aday":"مرشحون", "film bulundu":"أفلام تم العثور عليها",
    "Milattan önce":"قبل الميلاد", "Gelecek":"المستقبل", "Şehir":"مدينة", "Kasaba":"بلدة", "Köy":"قرية", "Dağlık ve yüksek kesimler":"مناطق جبلية ومرتفعات", "Çöl":"صحراء", "Bozkır":"سهوب", "Orman":"غابة", "Deniz kenarı":"شاطئ البحر", "Nehir kenarı":"ضفة النهر", "Açık deniz":"أعالي البحار", "Hava":"الجو",
    "İlkbahar":"الربيع", "Yaz":"الصيف", "Sonbahar":"الخريف", "Kış":"الشتاء", "Gündüz":"النهار", "Gece":"الليل", "İç mekân":"داخلي", "Dış mekân":"خارجي", "İç/Dış Mekân":"داخلي/خارجي",
    "Ödül":"جائزة", "Ödüller":"الجوائز", "Ödül adayları":"المرشحون للجوائز", "Ödül adaylığı":"ترشيح لجائزة", "Kazanan":"الفائز", "Aday":"مرشح", "Kazanılan":"تم الفوز بها", "Aday gösterilen":"تم ترشيحها",
    "Hikâyenin geçtiği yerler":"أماكن أحداث القصة", "Hikâyenin geçtiği dönem":"الفترة الزمنية للقصة", "Filmin çekildiği yerler":"أماكن التصوير", "Hikâye Dönemi":"الفترة الزمنية للقصة",
    "Kişiler":"الأشخاص", "Şirketler":"الشركات", "Kişi":"شخص", "Yapım şirketi":"شركة الإنتاج", "Oyuncular":"طاقم التمثيل", "Yönetmen":"المخرج", "Senarist":"كاتب السيناريو", "Yapımcı":"المنتج",
    "Yetişkin içerik":"محتوى للبالغين", "Var":"نعم", "Yok":"لا", "İçerik":"المحتوى", "Yaklaşım":"المعالجة", "Gösterilmeyen içeriği değerlendirme":"عدم تقييم المحتوى غير المعروض", "Bir veya daha fazla sahne":"مشهد واحد أو أكثر", "Cinsellik ve çıplaklık düzeyi":"مستوى المشاهد الجنسية والعري", "Düzey (özel içerik)":"المستوى (محتوى محدد)", "Ayrıntılar":"التفاصيل", "Yaz":"اكتب", "Propaganda türü":"نوع الدعاية", "İsteğe bağlı tür/açıklama":"نوع/وصف اختياري", "Açıklama":"الوصف", "LGBT+":"LGBT+",
    "Dosya seç":"اختر ملفاً", "Dosya seçilmedi":"لم يتم اختيار ملف",
    "Rotten Tomatoes Tomatometer (en az)":"تقييم النقاد من Rotten Tomatoes (الحد الأدنى)", "Tomatometer (en çok)":"تقييم النقاد (الحد الأقصى)",
    "Rotten Tomatoes Popcornmeter (en az)":"تقييم الجمهور من Rotten Tomatoes (الحد الأدنى)", "Popcornmeter (en çok)":"تقييم الجمهور (الحد الأقصى)",
    "Metacritic User Score (en az)":"تقييم مستخدمي Metacritic (الحد الأدنى)", "Metacritic User Score (en çok)":"تقييم مستخدمي Metacritic (الحد الأقصى)",
    "Oyuncu sayısı (en az)":"عدد الممثلين (الحد الأدنى)", "Oyuncu sayısı (en çok)":"عدد الممثلين (الحد الأقصى)",
    "Rotten Tomatoes":"Rotten Tomatoes", "Tomatometer (en az)":"Tomatometer (الحد الأدنى)", "Tomatometer (en çok)":"Tomatometer (الحد الأقصى)",
    "Popcornmeter (en az)":"Popcornmeter (الحد الأدنى)", "Popcornmeter (en çok)":"Popcornmeter (الحد الأقصى)", "Metacritic User Score":"تقييم مستخدمي Metacritic",
    "Tomatometer":"تقييم النقاد", "Popcornmeter":"تقييم الجمهور", "Metascore":"Metascore", "User Score":"تقييم المستخدمين", "Trakt":"Trakt", "RogerEbert":"RogerEbert",
    "Veri Kaynakları":"مصادر البيانات", "Veri Analiz Kaynakları":"مصادر تحليل البيانات", "Diyalog Yoğunluğu":"كثافة الحوار", "Altyazı analizi":"تحليل الترجمة النصية",
    "Diğer izleme kaynakları":"مصادر مشاهدة أخرى", "(Serbest değer; virgül veya satırla ayırın.)":"(قيمة مخصصة؛ افصل بفواصل أو أسطر.)",
    "Teknik Stil":"الأسلوب التقني", "Ses":"الصوت", "Renk Stili":"نمط الألوان", "En-Boy Oranı":"نسبة العرض إلى الارتفاع", "YZ analizi":"تحليل الذكاء الاصطناعي", "Letterboxd":"Letterboxd",
    "Filmin ana dili (original)":"اللغة الأصلية للفيلم", "Filmde konuşulan diller (spoken)":"اللغات المنطوقة في الفيلم", "TMDB Puanı":"تقييم TMDB", "IMDb ID":"معرّف IMDb", "Site Puanı":"تقييم الموقع", "Üye puanı":"تقييم العضو",
    "Oyuncu sayısı":"عدد الممثلين", "Ödül kazanımları":"الجوائز التي فاز بها", "Ödül adaylıkları":"الترشيحات للجوائز", "Nitelikli değerlendirmeler":"المراجعات المؤهلة", "Dijital yayın tarihi":"تاريخ الإصدار الرقمي", "Fiziksel yayın tarihi":"تاريخ الإصدار المادي", "Ayrıntılı site puanları":"تقييمات المواقع التفصيلية", "Parents Guide kaynakları":"مصادر دليل الوالدين", "OMDb Rotten Tomatoes":"Rotten Tomatoes من OMDb", "Hasılat":"الإيرادات", "Bütçe":"الميزانية", "Yönetmen":"المخرج", "Senarist":"كاتب السيناريو", "Oyuncular":"طاقم التمثيل", "Yapımcı":"المنتج", "Yapım Şirketleri":"شركات الإنتاج", "Yapım Ülkeleri":"بلدان الإنتاج", "Tür":"النوع", "Alt Türler":"الأنواع الفرعية", "Klişeler / Anlatı Motifleri":"الكليشيهات / الأنماط السردية", "Temalar":"الموضوعات", "Anahtar Kelimeler":"الكلمات المفتاحية", "Yaş Sınırı":"التصنيف العمري", "Ödüller":"الجوائز", "Mekân Sayısı":"عدد المواقع", "Aile Rehberi":"دليل العائلة", "Özgün Eser":"العمل الأصلي", "Oyuncu":"ممثل", "Yapay Zekâ":"الذكاء الاصطناعي", "Altyazı":"الترجمة النصية", "Diğer":"أخرى", "Alan → Kaynak Dökümü":"الحقل ← مصدر البيانات", "Kaynak Bilgileri":"معلومات المصادر", "Ortalama":"المتوسط", "oy":"أصوات", "Not":"ملاحظة", "Tüm kullanıcıların puanları dahil edilir; isimler sadece puanını public yapanlar için gösterilir.":"تُحتسب تقييمات جميع المستخدمين؛ وتُعرض الأسماء فقط لمن يجعلون تقييماتهم عامة.", "IMDb Parents Guide":"دليل الوالدين من IMDb", "Common Sense Media":"Common Sense Media", "MDBList Community Votes":"تصويتات مجتمع MDBList", "MDBList AI Estimates":"تقديرات الذكاء الاصطناعي من MDBList"
  });
  Object.assign(DICT.en, {
    "Anahtar kelimelerde aramak için yazın...":"Type to search keywords...", "Anahtar kelimelerde aramak için yazın":"Type to search keywords",
    "Anahtar kelime aramak için yazın...":"Type to search keywords...", "Anahtar kelime ara (en az 1 karakter)...":"Search keywords (at least 1 character)...",
    "Bilim-Kurgu":"Science Fiction", "Bilim Kurgu":"Science Fiction", "Science Fiction":"Science Fiction",
    "Kayıt herkese açık":"Registration is public", "Herkese açık görünsün":"Make public", "Toplam film":"Total films",
    "Arama raporu":"Search report", "📊 Arama Raporu":"📊 Search Report", "Arama ilerlemesi":"Search progress", "İlerleme":"Progress", "Aktif filtreler:":"Active filters:",
    "sayfa tarandı":"pages scanned", "Havuz A (keyword'lü):":"Pool A (with keywords):", "Havuz B (keyword'süz):":"Pool B (without keywords):", "aday görüldü":"candidates found", "aday yerel ön elemeden geçti":"candidates passed local pre-filtering", "film araştırma servisine gönderildi":"films sent to research", "film araştırma sonrası filtrelerden geçemedi":"films failed filters after research", "film eşleşti":"films matched", "Eşleşen film bulunamadı":"No matching films found",
    "Bulunan:":"Found:", "sayfa":"pages", "filtre geçti":"passed filters", "Yön:":"Dir:", "Sen:":"Writer:", "Oyn:":"Cast:", "Şir:":"Co:", "Tür:":"Genre:", "Kw:":"Kw:", "Ödül:":"Award:", "Aday:":"Nominee:", "Yaş:":"Rating:", "Dil:":"Language:", "Yetişkin: var":"Adult: yes", "Yetişkin: yok":"Adult: no", "Özel platform:":"Custom platform:", "hariç:":"excluded:", "alt sınır yok":"no lower limit", "üst sınır yok":"no upper limit", "Bilinmeyen veriler: dahil":"Unknown data: included", "Aile:":"Family:", "Mekân:":"Locations:", "Gündüz:":"Day:", "Dış:":"Exterior:", "Diyalog:":"Dialogue:"
  });
  Object.assign(DICT.ar, {
    "Tomatometer (en az oy)":"Tomatometer (الحد الأدنى من الأصوات)",
    "Popcornmeter (en az oy)":"Popcornmeter (الحد الأدنى من الأصوات)",
    "Metascore (en az inc.)":"Metascore (الحد الأدنى من المراجعات)",
    "User Score (en az oy)":"User Score (الحد الأدنى من الأصوات)",
    "Ücretli kaynakları dahil etme":"استبعاد المصادر المدفوعة",
    "Ücretsiz":"مجاني",
    "Kinopoisk bilgileri":"معلومات كينوبويسك",
    "Film eleştirmenleri":"نقاد الأفلام",
    "Olumlu eleştiri":"المراجعات الإيجابية",
    "Rus eleştirmenleri":"النقاد الروس",
    "İnceleme sayısı":"عدد المراجعات",
    "Yaş sınırı":"التصنيف العمري",
    "Yapım durumu":"حالة الإنتاج",
    "Beklenti puanı":"تقييم الترقب",
    "Slogan":"الشعار",
    "Kinopoisk sayfası":"صفحة كينوبويسك"
  });
  Object.assign(DICT.ar, {
    "Anahtar kelimelerde aramak için yazın...":"اكتب للبحث عن الكلمات المفتاحية...", "Anahtar kelimelerde aramak için yazın":"اكتب للبحث عن الكلمات المفتاحية",
    "Anahtar kelime aramak için yazın...":"اكتب للبحث عن الكلمات المفتاحية...", "Anahtar kelime ara (en az 1 karakter)...":"ابحث عن الكلمات المفتاحية (حرف واحد على الأقل)...",
    "Bilim-Kurgu":"خيال علمي", "Bilim Kurgu":"خيال علمي", "Science Fiction":"خيال علمي",
    "Kayıt herkese açık":"التسجيل متاح للجميع", "Herkese açık görünsün":"إظهار للعامة", "Toplam film":"إجمالي الأفلام",
    "Arama raporu":"تقرير البحث", "📊 Arama Raporu":"📊 تقرير البحث", "Arama ilerlemesi":"تقدم البحث", "İlerleme":"التقدم", "Aktif filtreler:":"الفلاتر النشطة:",
    "sayfa tarandı":"صفحات تم فحصها", "Havuz A (keyword'lü):":"المجموعة أ (مع كلمات مفتاحية):", "Havuz B (keyword'süz):":"المجموعة ب (دون كلمات مفتاحية):", "aday görüldü":"مرشحون", "aday yerel ön elemeden geçti":"مرشحون اجتازوا الفرز الأولي المحلي", "film araştırma servisine gönderildi":"أفلام أُرسلت إلى خدمة البحث", "film araştırma sonrası filtrelerden geçemedi":"أفلام لم تجتز الفلاتر بعد البحث", "film eşleşti":"أفلام متطابقة", "Eşleşen film bulunamadı":"لم يتم العثور على أفلام مطابقة",
    "Bulunan:":"تم العثور على:", "sayfa":"صفحات", "filtre geçti":"اجتازت الفلاتر", "Yön:":"مخرج:", "Sen:":"كاتب:", "Oyn:":"طاقم:", "Şir:":"شركة:", "Tür:":"النوع:", "Kw:":"كلمات:", "Ödül:":"جائزة:", "Aday:":"ترشيح:", "Yaş:":"تصنيف عمري:", "Dil:":"اللغة:", "Yetişkin: var":"للبالغين: نعم", "Yetişkin: yok":"للبالغين: لا", "Özel platform:":"منصة مخصصة:", "hariç:":"مستثنى:", "alt sınır yok":"لا حد أدنى", "üst sınır yok":"لا حد أقصى", "Bilinmeyen veriler: dahil":"البيانات المجهولة: مضمنة", "Aile:":"العائلة:", "Mekân:":"المواقع:", "Gündüz:":"النهار:", "Dış:":"خارجي:", "Diyalog:":"الحوار:"
  });
  // Common English-language genre values can also occur in cached movie cards.
  const ENGLISH_GENRES = {
    "Action":["Action","أكشن"],"Adventure":["Adventure","مغامرة"],"Animation":["Animation","رسوم متحركة"],"Comedy":["Comedy","كوميديا"],"Crime":["Crime","جريمة"],"Documentary":["Documentary","وثائقي"],"Drama":["Drama","دراما"],"Family":["Family","عائلي"],"Fantasy":["Fantasy","فانتازيا"],"History":["History","تاريخي"],"Horror":["Horror","رعب"],"Music":["Music","موسيقى"],"Mystery":["Mystery","غموض"],"Romance":["Romance","رومانسي"],"Science Fiction":["Science Fiction","خيال علمي"],"TV Movie":["TV Movie","فيلم تلفزيوني"],"Thriller":["Thriller","إثارة"],"War":["War","حرب"],"Western":["Western","ويسترن"]
  };
  for (const [k,v] of Object.entries(ENGLISH_GENRES)) { DICT.en[k]=v[0]; DICT.ar[k]=v[1]; }
  const AWARD_TRANSLATIONS = {
    "Akademi Ödülleri":["Academy Awards","جوائز الأوسكار"], "Oscar Ödülleri":["Academy Awards","جوائز الأوسكار"], "Oscar":"Oscar","Altın Küre Ödülleri":["Golden Globe Awards","جوائز غولدن غلوب"], "BAFTA Ödülleri":["BAFTA Awards","جوائز الأكاديمية البريطانية"], "Cannes Film Festivali":["Cannes Film Festival","مهرجان كان السينمائي"], "Venedik Film Festivali":["Venice Film Festival","مهرجان البندقية السينمائي"], "Berlin Film Festivali":["Berlin International Film Festival","مهرجان برلين السينمائي"], "Sundance Film Festivali":["Sundance Film Festival","مهرجان صندانس السينمائي"], "Emmy Ödülleri":["Emmy Awards","جوائز إيمي"], "César Ödülleri":["César Awards","جوائز سيزار"], "Goya Ödülleri":["Goya Awards","جوائز غويا"], "Bağımsız Ruh Ödülleri":["Independent Spirit Awards","جوائز الروح المستقلة"], "Eleştirmenlerin Seçimi Ödülleri":["Critics Choice Awards","جوائز اختيار النقاد"], "Oyuncular Birliği Ödülleri":["Screen Actors Guild Awards","جوائز نقابة ممثلي الشاشة"], "Altın Palmiye":["Palme d'Or","السعفة الذهبية"], "Altın Portakal Ödülleri":["Golden Orange Awards","جوائز البرتقالة الذهبية"],
    "Academy Awards":["Academy Awards","جوائز الأوسكار"], "Golden Globe Awards":["Golden Globe Awards","جوائز غولدن غلوب"], "BAFTA Awards":["BAFTA Awards","جوائز الأكاديمية البريطانية"], "Cannes Film Festival":["Cannes Film Festival","مهرجان كان السينمائي"], "Venice Film Festival":["Venice Film Festival","مهرجان البندقية السينمائي"], "Berlin International Film Festival":["Berlin International Film Festival","مهرجان برلين السينمائي"], "Sundance Film Festival":["Sundance Film Festival","مهرجان صندانس السينمائي"], "Emmy Awards":["Emmy Awards","جوائز إيمي"], "César Awards":["César Awards","جوائز سيزار"], "Goya Awards":["Goya Awards","جوائز غويا"], "Independent Spirit Awards":["Independent Spirit Awards","جوائز الروح المستقلة"], "Critics Choice Awards":["Critics Choice Awards","جوائز اختيار النقاد"], "Screen Actors Guild Awards":["Screen Actors Guild Awards","جوائز نقابة ممثلي الشاشة"], "Palme d'Or":["Palme d'Or","السعفة الذهبية"], "Golden Orange Awards":["Golden Orange Awards","جوائز البرتقالة الذهبية"]
  };
  for (const [label, pair] of Object.entries(AWARD_TRANSLATIONS)) { DICT.en[label] = pair[0]; DICT.ar[label] = pair[1]; }
  const COUNTRY_TRANSLATIONS = {
    "ABD":["United States","الولايات المتحدة"], "Amerika Birleşik Devletleri":["United States","الولايات المتحدة"], "Birleşik Krallık":["United Kingdom","المملكة المتحدة"], "Türkiye":["Türkiye","تركيا"], "Fransa":["France","فرنسا"], "Almanya":["Germany","ألمانيا"], "İtalya":["Italy","إيطاليا"], "İspanya":["Spain","إسبانيا"], "Japonya":["Japan","اليابان"], "Güney Kore":["South Korea","كوريا الجنوبية"], "Kuzey Kore":["North Korea","كوريا الشمالية"], "Çin":["China","الصين"], "Hong Kong":["Hong Kong","هونغ كونغ"], "Rusya":["Russia","روسيا"], "Kanada":["Canada","كندا"], "Avustralya":["Australia","أستراليا"], "Hindistan":["India","الهند"], "Brezilya":["Brazil","البرازيل"], "Meksika":["Mexico","المكسيك"], "Arjantin":["Argentina","الأرجنتين"], "İsveç":["Sweden","السويد"], "Norveç":["Norway","النرويج"], "Danimarka":["Denmark","الدنمارك"], "Finlandiya":["Finland","فنلندا"], "Hollanda":["Netherlands","هولندا"], "Belçika":["Belgium","بلجيكا"], "İsviçre":["Switzerland","سويسرا"], "Avusturya":["Austria","النمسا"], "Polonya":["Poland","بولندا"], "Portekiz":["Portugal","البرتغال"], "Yunanistan":["Greece","اليونان"], "İrlanda":["Ireland","أيرلندا"], "İran":["Iran","إيران"], "İsrail":["Israel","إسرائيل"], "Mısır":["Egypt","مصر"], "Güney Afrika":["South Africa","جنوب أفريقيا"], "Yeni Zelanda":["New Zealand","نيوزيلندا"], "Tayland":["Thailand","تايلاند"], "Endonezya":["Indonesia","إندونيسيا"], "Pakistan":["Pakistan","باكستان"], "Ukrayna":["Ukraine","أوكرانيا"], "Romanya":["Romania","رومانيا"], "Macaristan":["Hungary","المجر"], "Çekya":["Czechia","التشيك"], "Bulgaristan":["Bulgaria","بلغاريا"], "Fas":["Morocco","المغرب"], "Suudi Arabistan":["Saudi Arabia","السعودية"], "Birleşik Arap Emirlikleri":["United Arab Emirates","الإمارات العربية المتحدة"], "Nijerya":["Nigeria","نيجيريا"], "Kenya":["Kenya","كينيا"], "Etiyopya":["Ethiopia","إثيوبيا"], "Şili":["Chile","تشيلي"], "Kolombiya":["Colombia","كولومبيا"], "Peru":["Peru","بيرو"], "Küba":["Cuba","كوبا"], "Singapur":["Singapore","سنغافورة"], "Malezya":["Malaysia","ماليزيا"], "Vietnam":["Vietnam","فيتنام"], "Filipinler":["Philippines","الفلبين"], "Tayvan":["Taiwan","تايوان"], "Sırbistan":["Serbia","صربيا"], "Hırvatistan":["Croatia","كرواتيا"], "Slovenya":["Slovenia","سلوفينيا"], "Slovakya":["Slovakia","سلوفاكيا"], "Estonya":["Estonia","إستونيا"], "Letonya":["Latvia","لاتفيا"], "Litvanya":["Lithuania","ليتوانيا"], "İzlanda":["Iceland","آيسلندا"], "Çekoslovakya":["Czechoslovakia","تشيكوسلوفاكيا"], "Yugoslavya":["Yugoslavia","يوغوسلافيا"], "SSCB":["USSR","الاتحاد السوفيتي"], "Doğu Almanya":["East Germany","ألمانيا الشرقية"], "Batı Almanya":["West Germany","ألمانيا الغربية"]
  };
  for (const [label, pair] of Object.entries(COUNTRY_TRANSLATIONS)) { DICT.en[label] = pair[0]; DICT.ar[label] = pair[1]; }
  // Exact phrase matching comes first; dynamic replacement is limited to whole phrases.


  const FILTER_VALUE_TRANSLATIONS = {
    "Erkek ana karakter":["Male lead character","شخصية رئيسية رجل"], "Kadın ana karakter":["Female lead character","شخصية رئيسية امرأة"], "Çocuk ana karakter":["Child lead character","شخصية رئيسية طفل"], "LGBT+ ana karakter":["LGBT+ lead character","شخصية رئيسية من مجتمع الميم"],
    "Erkek yan karakter":["Male supporting character","شخصية مساندة رجل"], "Kadın yan karakter":["Female supporting character","شخصية مساندة امرأة"], "Çocuk yan karakter":["Child supporting character","شخصية مساندة طفل"], "LGBT+ yan karakter":["LGBT+ supporting character","شخصية مساندة من مجتمع الميم"],
    "Erkek figüran":["Male extra","كومبارس رجل"], "Kadın figüran":["Female extra","كومبارس امرأة"], "Çocuk figüran":["Child extra","كومبارس طفل"], "LGBT+ figüran":["LGBT+ extra","كومبارس من مجتمع الميم"],
    "Genç ana karakter":["Young lead character","شخصية رئيسية شابة"], "Orta yaşlı ana karakter":["Middle-aged lead character","شخصية رئيسية متوسطة العمر"], "Yaşlı ana karakter":["Elderly lead character","شخصية رئيسية مسنة"], "Engelli ana karakter":["Disabled lead character","شخصية رئيسية من ذوي الإعاقة"], "Ana veya yan karakter bir hayvan":["An animal as a main or supporting character","حيوان كشخصية رئيسية أو مساندة"],
    "1:1 (kare)":["1:1 (square)","1:1 (مربع)"], "1.33:1 (klasik 4:3)":["1.33:1 (classic 4:3)","1.33:1 (كلاسيكي 4:3)"], "1.37:1 (Akademi)":["1.37:1 (Academy)","1.37:1 (أكاديمية)"], "1.66:1 (Avrupa)":["1.66:1 (European)","1.66:1 (أوروبي)"], "1.85:1 (Amerikan geniş)":["1.85:1 (American widescreen)","1.85:1 (عريض أمريكي)"], "2.39:1 (Modern anamorfik)":["2.39:1 (modern anamorphic)","2.39:1 (أنامورفي حديث)"],
    "Farklı hikayelerin ayrı ayrı anlatımı":["Separate telling of different stories","سرد قصص مختلفة كلٌّ على حدة"], "Sondan başa doğru giden hikaye":["Story told in reverse order","قصة تُروى من النهاية إلى البداية"], "Baştan sona giden hikaye":["Story told from beginning to end","قصة تُروى من البداية إلى النهاية"], "Ara ara geriye dönüşler yapan hikaye":["Story with occasional flashbacks","قصة تتضمن استرجاعات متفرقة"], "Sonu önce anlatılıp başı sonra anlatılan hikaye":["Story that reveals its ending first","قصة تُروى نهايتها أولاً ثم بدايتها"], "Ortası önce anlatılıp, öncesi ve sonrası sonra anlatılan hikaye":["Story that begins in the middle","قصة تبدأ من المنتصف"], "Sonu olmayan hikaye":["Open-ended story","قصة مفتوحة النهاية"], "Alternatif sonlu hikaye":["Story with an alternate ending","قصة ذات نهاية بديلة"], "Alternatif anlatımlı hikaye":["Story with an alternative narrative","قصة بسرد بديل"],
    "Çok fazla olayın olduğu hareketli hikaye":["Fast-paced story with many events","قصة سريعة الإيقاع كثيرة الأحداث"], "Çok az olayın olduğu durgun hikaye":["Slow story with few events","قصة هادئة قليلة الأحداث"],
    "Amatör film":["Amateur film","فيلم هاوٍ"], "Bağımsız film":["Independent film","فيلم مستقل"], "Büyük prodüksiyon":["Big-budget production","إنتاج ضخم"], "Stüdyo filmi":["Studio film","فيلم استوديو"], "Propaganda filmi":["Propaganda film","فيلم دعائي"], "Sanat filmi / art-house":["Art film / art-house","فيلم فني / سينما مؤلف"], "Avangart film":["Avant-garde film","فيلم طليعي"],
    "El kamerası":["Handheld camera","كاميرا محمولة"], "Sabit kamera":["Static camera","كاميرا ثابتة"], "Takip çekimi":["Tracking shot","لقطة تتبّع"], "Vinç çekimi":["Crane shot","لقطة برافعة"], "Havadan çekim":["Aerial shot","لقطة جوية"], "Zoom kullanımı":["Use of zoom","استخدام التقريب"], "Sürekli doğal ortam gürültüsü":["Continuous ambient sound","أصوات بيئية مستمرة"], "Yoğun müzik kullanımı":["Heavy use of music","استخدام مكثف للموسيقى"], "Nadir müzikli film":["Film with little music","فيلم قليل الموسيقى"], "Müziksiz film":["Film without music","فيلم بلا موسيقى"], "Yoğun gürültülü efekt kullanımı":["Heavy use of loud sound effects","استخدام مكثف للمؤثرات الصوتية العالية"], "Dış ses kullanımı":["Use of voice-over","استخدام التعليق الصوتي"], "İç ses kullanımı":["Use of inner voice","استخدام الصوت الداخلي"], "Sessiz film":["Silent film","فيلم صامت"],
    "Tamamen gerçek olaylara sadık":["Faithful to real events","ملتزم تماماً بالأحداث الحقيقية"], "Çoğunlukla gerçek olaylara dayalı":["Mostly based on true events","مبني غالباً على أحداث حقيقية"], "Gerçek olaylardan esinlenmiş":["Inspired by true events","مستوحى من أحداث حقيقية"], "Gerçekçi":["Realistic","واقعي"], "Ütopik":["Utopian","مثالي"],
    "Devam filmi var":["Has a sequel","له جزء لاحق"], "Bir dizideki hikayenin devamı":["Continuation of a TV series story","استكمال لقصة مسلسل تلفزيوني"], "Bir dizideki hikayenin öncesi":["Prequel to a TV series story","أحداث سابقة لقصة مسلسل"], "Bir dizideki karakterlerin farklı bir hikayesi":["Different story featuring TV series characters","قصة مختلفة بشخصيات من مسلسل"], "Reboot (Yeniden Başlatma)":["Reboot","إعادة إطلاق"], "Film Franchise (Film Markası / Serisi)":["Film franchise / series","سلسلة أفلام"], "Remake (Yeniden Çevrim)":["Remake","إعادة إنتاج"],
    "Cinsel temas var":["Sexual contact","تلامس جنسي"], "Öpüşme var":["Kissing","تقبيل"], "Sevişme var":["Sexual intercourse","ممارسة جنسية"], "Penatrasyon var":["Penetration","إيلاج"], "Erkek cinsel organı gözüküyor":["Male genitalia shown","ظهور الأعضاء التناسلية الذكرية"], "Kadın cinsel organı gözüküyor":["Female genitalia shown","ظهور الأعضاء التناسلية الأنثوية"], "Çıplaklık az":["Mild nudity","عري محدود"], "Siyah beyaz":["Black and white","أبيض وأسود"], "Renkli":["Color","ملون"], "Çoğunlukla renkli":["Mostly color","ملون في معظمه"], "Çoğunlukla siyah beyaz":["Mostly black and white","أبيض وأسود في معظمه"], "Mavi filtre":["Blue filter","مرشح أزرق"], "Sarı filtre":["Yellow filter","مرشح أصفر"], "Sepya tonu":["Sepia tone","درجة سيبيا"], "Tek renk tonu (monokrom)":["Monochrome","أحادي اللون"], "Sonradan renklendirilmiş":["Colorized later","مُلوّن لاحقاً"]
  };
  for (const [tr, pair] of Object.entries(FILTER_VALUE_TRANSLATIONS)) { DICT.en[tr] = pair[0]; DICT.ar[tr] = pair[1]; }

  Object.assign(DICT.en, {
    "Sinemasal Yaklaşım": "Cinematic Approach",
    "gece": "night", "gündüz": "day", "iç": "interior", "dış": "exterior",
    "Ekşi Sözlük": "Ekşi Sözlük", "Disfilm kullanıcı yorumları": "Disfilm user comments",
    "Bu film için uygun bir Ekşi Sözlük başlığı bulunamadı.": "No suitable Ekşi Sözlük topic was found for this film.",
    "Bu başlıkta kalite ölçütlerini karşılayan entry bulunamadı.": "No entries in this topic met the quality criteria.",
    "Ekşi Sözlük yorumları şu anda alınamadı.": "Ekşi Sözlük comments are temporarily unavailable.",
    "Ekşi Sözlük yorumları yükleniyor...": "Loading Ekşi Sözlük entries...",
    "Kalan": "Remaining", "entry'yi görmek için Ekşi Sözlük'te devam et": "entries — continue on Ekşi Sözlük",
    "Başlığın tamamını Ekşi Sözlük'te görüntüle": "View the full topic on Ekşi Sözlük",
    "Entry'yi aç": "Open entry", "Spoiler": "Spoiler", "Disfilm kullanıcı yorumları": "Disfilm user comments"
  });
  Object.assign(DICT.ar, {
    "Sinemasal Yaklaşım": "النهج السينمائي",
    "gece": "الليل", "gündüz": "النهار", "iç": "داخلي", "dış": "خارجي",
    "Ekşi Sözlük": "إكشي سوزلوك", "Disfilm kullanıcı yorumları": "تعليقات مستخدمي Disfilm",
    "Bu film için uygun bir Ekşi Sözlük başlığı bulunamadı.": "لم يتم العثور على موضوع مناسب لهذا الفيلم في إكشي سوزلوك.",
    "Bu başlıkta kalite ölçütlerini karşılayan entry bulunamadı.": "لم تستوفِ أي إدخالات في هذا الموضوع معايير الجودة.",
    "Ekşi Sözlük yorumları şu anda alınamadı.": "تعذر تحميل إدخالات إكشي سوزلوك حالياً.",
    "Ekşi Sözlük yorumları yükleniyor...": "جارٍ تحميل إدخالات إكشي سوزلوك...",
    "Kalan": "المتبقي", "entry'yi görmek için Ekşi Sözlük'te devam et": "إدخال — تابع القراءة في إكشي سوزلوك",
    "Başlığın tamamını Ekşi Sözlük'te görüntüle": "عرض الموضوع كاملاً في إكشي سوزلوك",
    "Entry'yi aç": "فتح الإدخال", "Spoiler": "حرق للأحداث"
  });

  const REPLACEMENT_KEYS = {
    en: Object.keys(DICT.en).filter(key => key.length >= 3).sort((a, b) => b.length - a.length),
    ar: Object.keys(DICT.ar).filter(key => key.length >= 3).sort((a, b) => b.length - a.length)
  };
  const UI_OPTIONS = window.FILM_OPTIONS?.ui || {};
  const LANG_KEY = UI_OPTIONS.languageStorageKey || "disfilm_language";
  const THEME_KEY = UI_OPTIONS.themeStorageKey || "disfilm_theme";
  const LANGUAGES = Array.isArray(UI_OPTIONS.languages) ? UI_OPTIONS.languages : [
    { value: "tr", label: "Türkçe", tmdbLocale: "tr-TR" },
    { value: "en", label: "English", tmdbLocale: "en-US" },
    { value: "ar", label: "العربية", tmdbLocale: "ar-SA" }
  ];
  const THEMES = Array.isArray(UI_OPTIONS.themes) ? UI_OPTIONS.themes : [
    { value: "default", label: "Varsayılan" },
    { value: "theme-ottoman", label: "Osmanlı" },
    { value: "theme-seljuk", label: "Selçuklu" },
    { value: "theme-andalus", label: "Endülüs" },
    { value: "theme-roman", label: "Roma" },
    { value: "theme-persian", label: "Pers" },
    { value: "theme-egypt", label: "Mısır" },
    { value: "theme-byzantine", label: "Bizans" },
    { value: "theme-greek", label: "Yunan" }
  ];
  const VALID_LANGS = new Set(LANGUAGES.map(item => item.value));
  // Use the requested display order regardless of the order in an older saved config.
  const THEME_ORDER = ["default", "theme-ottoman", "theme-seljuk", "theme-andalus", "theme-roman", "theme-persian", "theme-egypt", "theme-byzantine", "theme-greek"];
  THEMES.sort((a,b) => THEME_ORDER.indexOf(a.value) - THEME_ORDER.indexOf(b.value));
  const THEME_LABELS = {default:"Varsayılan", "theme-ottoman":"Osmanlı", "theme-seljuk":"Selçuklu", "theme-andalus":"Endülüs", "theme-roman":"Roma", "theme-persian":"Pers", "theme-egypt":"Mısır", "theme-byzantine":"Bizans", "theme-greek":"Yunan"};
  THEMES.forEach(item => { if (THEME_LABELS[item.value]) item.label = THEME_LABELS[item.value]; });
  const VALID_THEMES = new Set(THEMES.map(item => item.value));
  const originals = new WeakMap();
  const lastApplied = new WeakMap();
  const attrOriginals = new WeakMap();
  const attrLast = new WeakMap();
  let currentLanguage = "tr";
  let currentTheme = "default";
  let userChangedPreferences = false;
  let hasStoredLanguagePreference = false;
  let hasStoredThemePreference = false;
  let observer = null;

  function trMap(lang) { return DICT[lang] || {}; }
  function translated(value, lang) {
    if (lang === "tr") return value;
    const map = trMap(lang);
    if (map[value]) return map[value];
    const century = value.match(/^(\d+)\.\s*yüzyıl$/i);
    if (century) {
      const n = Number(century[1]);
      if (lang === "en") { const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1:"st",2:"nd",3:"rd"}[n % 10] || "th"); return `${n}${suffix} century`; }
      if (lang === "ar") return `القرن ${n}`;
    }
    const decade = value.match(/^(\d{4})'ler$/);
    if (decade) return lang === "en" ? `${decade[1]}s` : `عقد ${decade[1]}`;
    // Dynamic progress/status sentences may contain interpolated numbers.
    // Replace only known UI phrases; user/movie titles without these phrases remain unchanged.
    let result = value;
    const keys = REPLACEMENT_KEYS[lang] || [];
    for (const key of keys) {
      if (!result.includes(key)) continue;
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${escaped})(?=$|[^\\p{L}\\p{N}])`, "gu");
      result = result.replace(pattern, (_m, before) => before + map[key]);
    }
    return result;
  }
  function rememberText(node) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    else if (node.nodeValue !== lastApplied.get(node)) originals.set(node, node.nodeValue);
    return originals.get(node);
  }
  function translateTextNode(node, lang) {
    const source = rememberText(node);
    const trimmed = source.trim();
    if (!trimmed) return;
    const result = translated(trimmed, lang);
    const leading = source.match(/^\s*/)?.[0] || "";
    const trailing = source.match(/\s*$/)?.[0] || "";
    const next = leading + result + trailing;
    if (node.nodeValue !== next) {
      node.nodeValue = next;
      lastApplied.set(node, next);
    }
  }
  const ATTRS = ["placeholder", "aria-label", "title"];
  function translateElement(el, lang) {
    if (!(el instanceof Element)) return;
    if (el.tagName === "INPUT" && el.type === "file") updateFileInput(el, lang);
    let saved = attrOriginals.get(el);
    if (!saved) { saved = {}; attrOriginals.set(el, saved); }
    let last = attrLast.get(el);
    if (!last) { last = {}; attrLast.set(el, last); }
    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const value = el.getAttribute(attr);
      if (!(attr in saved) || value !== last[attr]) saved[attr] = value;
      const next = translated(saved[attr], lang);
      if (value !== next) {
        el.setAttribute(attr, next);
        last[attr] = next;
      }
    }
    if (el.tagName === "OPTION") {
      const value = el.textContent;
      if (!saved.option || value !== last.option) saved.option = value;
      const next = translated(saved.option, lang);
      if (value !== next) { el.textContent = next; last.option = next; }
    }
  }
  function translateTree(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const parent = node.parentElement;
      if (parent && /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/i.test(parent.tagName)) return;
      translateTextNode(node, lang);
    });
    if (root instanceof Element) translateElement(root, lang);
    root.querySelectorAll?.("*").forEach(el => translateElement(el, lang));
  }
  function populateSelectors() {
    const languageSelect = document.getElementById("disfilm-language");
    const themeSelect = document.getElementById("disfilm-theme");
    if (languageSelect) {
      languageSelect.replaceChildren();
      LANGUAGES.forEach(item => {
        const option = document.createElement("option");
        option.value = item.value;
        option.textContent = item.label;
        languageSelect.appendChild(option);
      });
    }
    if (themeSelect) {
      themeSelect.replaceChildren();
      THEMES.forEach(item => {
        const option = document.createElement("option");
        option.value = item.value;
        option.textContent = item.label;
        themeSelect.appendChild(option);
      });
    }
  }

  function setTheme(theme) {
    currentTheme = VALID_THEMES.has(theme) ? theme : "default";
    const themes = [...VALID_THEMES].filter(x => x !== "default");
    document.body.classList.remove(...themes);
    if (currentTheme !== "default") document.body.classList.add(currentTheme);
    const selector = document.getElementById("disfilm-theme");
    if (selector) selector.value = currentTheme;
    try { localStorage.setItem(THEME_KEY, currentTheme); } catch {}
  }
  function updateFileInput(input, lang) {
    if (!input || input.type !== "file") return;
    const parent = input.parentElement;
    if (!parent) return;
    let ui = parent.querySelector(":scope > .disfilm-file-ui");
    if (!ui) {
      if (!input.closest(".csv-row")) input.classList.add("disfilm-file-input-proxy");
      ui = document.createElement("span"); ui.className = "disfilm-file-ui";
      const button = document.createElement("span"); button.className = "disfilm-file-button";
      const name = document.createElement("span"); name.className = "disfilm-file-name";
      ui.append(button, name); ui.setAttribute("dir", "ltr"); ui.setAttribute("role", "button"); ui.setAttribute("tabindex", "0");
      ui.addEventListener("click", event => { if (event.target === ui || event.target.closest(".disfilm-file-button,.disfilm-file-name")) input.click(); });
      ui.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); input.click(); } });
      parent.insertBefore(ui, input.nextSibling);
      input.addEventListener("change", () => updateFileInput(input, currentLanguage));
    }
    ui.querySelector(".disfilm-file-button").textContent = lang === "tr" ? "Dosya seç" : lang === "ar" ? "اختر ملفاً" : "Choose file";
    const f = input.files && input.files[0];
    ui.querySelector(".disfilm-file-name").textContent = f ? f.name : (lang === "tr" ? "Dosya seçilmedi" : lang === "ar" ? "لم يتم اختيار ملف" : "No file selected");
  }
  window.DISFILM_UPDATE_FILE_INPUT = input => updateFileInput(input, currentLanguage);
  function setLanguage(lang) {
    currentLanguage = VALID_LANGS.has(lang) ? lang : "tr";
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = "ltr";
    document.body.dir = "ltr";
    document.body.dataset.language = currentLanguage;
    const selector = document.getElementById("disfilm-language");
    if (selector) selector.value = currentLanguage;
    translateTree(document.body, currentLanguage);
    window.DISFILM_LANGUAGE = currentLanguage;
    window.dispatchEvent(new Event("disfilm:languagechange"));
    window.DISFILM_TMDB_LOCALE = LANGUAGES.find(item => item.value === currentLanguage)?.tmdbLocale || "tr-TR";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = currentLanguage === "ar"
      ? "اكتشف الأفلام باستخدام فلاتر متقدمة والذكاء الاصطناعي."
      : currentLanguage === "en"
        ? "Discover films with advanced filters and AI."
        : "Film keşif motoru — gelişmiş filtrelerle film arayın.";
    window.disfilmTranslate = value => translated(String(value ?? ""), currentLanguage);
    const discover = currentLanguage === "tr" ? "Keşfet" : currentLanguage === "ar" ? "اكتشف" : "Discover";
    ["searchBtn", "topSearchBtn"].forEach(id => { const b = document.getElementById(id); if (b) b.textContent = discover; });
    document.querySelectorAll('input[type="file"]').forEach(input => updateFileInput(input, currentLanguage));
  }
  function getApiBase() {
    return window.FILM_OPTIONS?.api?.baseUrl || "";
  }
  async function savePreferences() {
    const base = getApiBase();
    if (!base) return;
    try {
      const response = await fetch(`${base}/user/preferences`, {
        method: "PUT", credentials: "include", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: currentLanguage, theme: currentTheme })
      });
      // 401 is expected for visitors who are not signed in; local preference remains active.
      if (!response.ok && response.status !== 401) console.warn("[disfilm preferences] save failed:", response.status);
    } catch (error) {
      console.warn("[disfilm preferences] save unavailable:", error?.message || error);
    }
  }
  async function loadAccountPreferences() {
    const base = getApiBase();
    if (!base) return;
    try {
      const response = await fetch(`${base}/user/preferences`, { credentials: "include", cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      if (data?.preferences && !userChangedPreferences) {
        if (VALID_LANGS.has(data.preferences.language)) setLanguage(data.preferences.language);
        if (VALID_THEMES.has(data.preferences.theme)) setTheme(data.preferences.theme);
        try {
          localStorage.setItem(LANG_KEY, currentLanguage);
          localStorage.setItem(THEME_KEY, currentTheme);
        } catch {}
      } else {
        // A Vercel/Cloudflare country hint chooses the initial language only
        // when the visitor has not explicitly saved a language.
        if (!userChangedPreferences && !hasStoredLanguagePreference &&
            !String(navigator.language || "").toLowerCase().startsWith("ar") &&
            VALID_LANGS.has(data?.suggestedLanguage)) {
          setLanguage(data.suggestedLanguage);
        }
        // Migrate explicit guest choices to the account on first authenticated visit.
        if (userChangedPreferences || hasStoredLanguagePreference || hasStoredThemePreference) {
          await savePreferences();
        }
      }
    } catch (error) {
      console.warn("[disfilm preferences] account preferences unavailable:", error?.message || error);
    }
  }
  function init() {
    populateSelectors();
    const browserLanguage = String(navigator.language || "tr").toLowerCase();
    let savedLang = browserLanguage.startsWith("ar") ? "ar" :
      (browserLanguage.startsWith("tr") ? "tr" : "en");
    let savedTheme = UI_OPTIONS.defaultTheme || "default";
    try {
      const l = localStorage.getItem(LANG_KEY);
      const t = localStorage.getItem(THEME_KEY);
      if (VALID_LANGS.has(l)) { savedLang = l; hasStoredLanguagePreference = true; }
      if (VALID_THEMES.has(t)) { savedTheme = t; hasStoredThemePreference = true; }
    } catch {}
    setTheme(savedTheme);
    setLanguage(savedLang);

    const langSelect = document.getElementById("disfilm-language");
    const themeSelect = document.getElementById("disfilm-theme");
    langSelect?.addEventListener("change", () => {
      userChangedPreferences = true;
      setLanguage(langSelect.value);
      try { localStorage.setItem(LANG_KEY, currentLanguage); } catch {}
      savePreferences();
    });
    themeSelect?.addEventListener("change", () => {
      userChangedPreferences = true;
      setTheme(themeSelect.value);
      savePreferences();
    });

    if (observer) observer.disconnect();
    observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "characterData") translateTextNode(record.target, currentLanguage);
        else record.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, currentLanguage);
          else if (node.nodeType === Node.ELEMENT_NODE) translateTree(node, currentLanguage);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.DISFILM_PREFERENCES_READY = loadAccountPreferences();
  }
  init();
})();
