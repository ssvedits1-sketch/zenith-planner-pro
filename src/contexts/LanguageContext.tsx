import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "en" | "hi" | "ta" | "te" | "kn" | "mr" | "bn" | "gu" | "es" | "fr" | "de" | "zh" | "ja" | "ar";

interface Translations {
  [key: string]: {
    [lang: string]: string;
  };
}

const translations: Translations = {
  dashboard: { en: "Dashboard", hi: "डैशबोर्ड", ta: "டாஷ்போர்டு", te: "డాష్‌బోర్డ్", kn: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", mr: "डॅशबोर्ड", bn: "ড্যাশবোর্ড", gu: "ડેશબોર્ડ", es: "Tablero", fr: "Tableau de bord", de: "Armaturenbrett", zh: "仪表板", ja: "ダッシュボード", ar: "لوحة القيادة" },
  planner: { en: "Monthly Planner", hi: "मासिक योजनाकार", ta: "மாதாந்திர திட்டமிடல்", te: "నెలవారీ ప్లానర్", kn: "ಮಾಸಿಕ ಯೋಜಕ", mr: "मासिक नियोजक", bn: "মাসিক পরিকল্পনাকারী", gu: "માસિક આયોજક", es: "Planificador mensual", fr: "Planificateur mensuel", de: "Monatsplaner", zh: "月度计划", ja: "月間プランナー", ar: "المخطط الشهري" },
  dairy: { en: "Daily Dairy", hi: "दैनिक डायरी", ta: "தினசரி டைரி", te: "రోజువారీ డైరీ", kn: "ದೈನಿಕ ಡೈರಿ", mr: "दैनिक डायरी", bn: "দৈনিক ডায়েরি", gu: "દૈનિક ડાયરી", es: "Diario diario", fr: "Journal quotidien", de: "Tagestagebuch", zh: "每日日记", ja: "日記", ar: "مذكرات يومية" },
  calendar: { en: "Calendar", hi: "कैलेंडर", ta: "நாட்காட்டி", te: "క్యాలెండర్", kn: "ಕ್ಯಾಲೆಂಡರ್", mr: "कॅलेंडर", bn: "ক্যালেন্ডার", gu: "કેલેન્ડર", es: "Calendario", fr: "Calendrier", de: "Kalender", zh: "日历", ja: "カレンダー", ar: "التقويم" },
  tasks: { en: "Tasks", hi: "कार्य", ta: "பணிகள்", te: "టాస్క్‌లు", kn: "ಕಾರ್ಯಗಳು", mr: "कार्ये", bn: "কাজ", gu: "કાર્યો", es: "Tareas", fr: "Tâches", de: "Aufgaben", zh: "任务", ja: "タスク", ar: "المهام" },
  profile: { en: "Profile", hi: "प्रोफ़ाइल", ta: "சுயவிவரம்", te: "ప్రొఫైల్", kn: "ಪ್ರೊಫೈಲ್", mr: "प्रोफाइल", bn: "প্রোফাইল", gu: "પ્રોફાઇલ", es: "Perfil", fr: "Profil", de: "Profil", zh: "个人资料", ja: "プロフィール", ar: "الملف الشخصي" },
  todayEvents: { en: "Today's Events", hi: "आज के कार्यक्रम", ta: "இன்றைய நிகழ்வுகள்", te: "ఈ రోజు ఈవెంట్‌లు", kn: "ಇಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳು", mr: "आजचे कार्यक्रम", bn: "আজকের ইভেন্ট", gu: "આજની ઇવેન્ટ્સ", es: "Eventos de hoy", fr: "Événements d'aujourd'hui", de: "Heutige Veranstaltungen", zh: "今日活动", ja: "今日のイベント", ar: "أحداث اليوم" },
  todayTasks: { en: "Today's Tasks", hi: "आज के कार्य", ta: "இன்றைய பணிகள்", te: "ఈ రోజు టాస్క్‌లు", kn: "ಇಂದಿನ ಕಾರ್ಯಗಳು", mr: "आजचे कार्ये", bn: "আজকের কাজ", gu: "આજના કાર્યો", es: "Tareas de hoy", fr: "Tâches d'aujourd'hui", de: "Heutige Aufgaben", zh: "今日任务", ja: "今日のタスク", ar: "مهام اليوم" },
  weather: { en: "Weather", hi: "मौसम", ta: "வானிலை", te: "వాతావరణం", kn: "ಹವಾಮಾನ", mr: "हवामान", bn: "আবহাওয়া", gu: "હવામાન", es: "Clima", fr: "Météo", de: "Wetter", zh: "天气", ja: "天気", ar: "الطقس" },
  daily: { en: "Daily", hi: "दैनिक", ta: "தினசரி", te: "రోజువారీ", kn: "ದೈನಿಕ", mr: "दैनिक", bn: "দৈনিক", gu: "દૈનિક", es: "Diario", fr: "Quotidien", de: "Täglich", zh: "每日", ja: "毎日", ar: "يومي" },
  weekly: { en: "Weekly", hi: "साप्ताहिक", ta: "வாராந்திர", te: "వారపు", kn: "ಸಾಪ್ತಾಹಿಕ", mr: "साप्ताहिक", bn: "সাপ্তাহিক", gu: "સાપ્તાહિક", es: "Semanal", fr: "Hebdomadaire", de: "Wöchentlich", zh: "每周", ja: "毎週", ar: "أسبوعي" },
  monthly: { en: "Monthly", hi: "मासिक", ta: "மாதாந்திர", te: "నెలవారీ", kn: "ಮಾಸಿಕ", mr: "मासिक", bn: "মাসিক", gu: "માસિક", es: "Mensual", fr: "Mensuel", de: "Monatlich", zh: "每月", ja: "毎月", ar: "شهري" },
  totalEvents: { en: "Total Events", hi: "कुल कार्यक्रम", ta: "மொத்த நிகழ்வுகள்", te: "మొత్తం ఈవెంట్‌లు", kn: "ಒಟ್ಟು ಕಾರ್ಯಕ್ರಮಗಳು", mr: "एकूण कार्यक्रम", bn: "মোট ইভেন্ট", gu: "કુલ ઇવેન્ટ્સ", es: "Eventos totales", fr: "Total des événements", de: "Gesamte Veranstaltungen", zh: "总活动", ja: "総イベント", ar: "إجمالي الأحداث" },
  totalTasks: { en: "Total Tasks", hi: "कुल कार्य", ta: "மொத்த பணிகள்", te: "మొత్తం టాస్క్‌లు", kn: "ಒಟ್ಟು ಕಾರ್ಯಗಳು", mr: "एकूण कार्ये", bn: "মোট কাজ", gu: "કુલ કાર્યો", es: "Tareas totales", fr: "Total des tâches", de: "Gesamte Aufgaben", zh: "总任务", ja: "総タスク", ar: "إجمالي المهام" },
  completed: { en: "Completed", hi: "पूर्ण", ta: "நிறைவு", te: "పూర్తయింది", kn: "ಪೂರ್ಣಗೊಂಡಿದೆ", mr: "पूर्ण", bn: "সম্পন্ন", gu: "પૂર્ણ", es: "Completado", fr: "Terminé", de: "Abgeschlossen", zh: "已完成", ja: "完了", ar: "مكتمل" },
  completionRate: { en: "Completion Rate", hi: "पूर्णता दर", ta: "நிறைவு விகிதம்", te: "పూర్తి రేటు", kn: "ಪೂರ್ಣತೆ ದರ", mr: "पूर्णता दर", bn: "সম্পূর্ণতা হার", gu: "પૂર્ણતા દર", es: "Tasa de finalización", fr: "Taux d'achèvement", de: "Abschlussrate", zh: "完成率", ja: "完了率", ar: "معدل الإنجاز" },
  productivity: { en: "Productivity", hi: "उत्पादकता", ta: "உற்பத்தித்திறன்", te: "ఉత్పాదకత", kn: "ಉತ್ಪಾದಕತೆ", mr: "उत्पादकता", bn: "উৎপাদনশীলতা", gu: "ઉત્પાદકતા", es: "Productividad", fr: "Productivité", de: "Produktivität", zh: "生产力", ja: "生産性", ar: "الإنتاجية" },
  analytics: { en: "Analytics", hi: "विश्लेषण", ta: "பகுப்பாய்வு", te: "విశ్లేషణలు", kn: "ವಿಶ್ಲೇಷಣೆ", mr: "विश्लेषण", bn: "বিশ্লেষণ", gu: "વિશ્લેષણ", es: "Análisis", fr: "Analytique", de: "Analytik", zh: "分析", ja: "分析", ar: "التحليلات" },
  upcomingEvents: { en: "Upcoming Events", hi: "आगामी कार्यक्रम", ta: "வரவிருக்கும் நிகழ்வுகள்", te: "రాబోయే ఈవెంట్‌లు", kn: "ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳು", mr: "आगामी कार्यक्रम", bn: "আসন্ন ইভেন্ট", gu: "આગામી ઇવેન્ટ્સ", es: "Próximos eventos", fr: "Événements à venir", de: "Bevorstehende Veranstaltungen", zh: "即将到来的活动", ja: "今後のイベント", ar: "الأحداث القادمة" },
  noEventsToday: { en: "No events scheduled for today", hi: "आज के लिए कोई कार्यक्रम निर्धारित नहीं है", ta: "இன்றைக்கு நிகழ்வுகள் இல்லை", te: "ఈ రోజు ఈవెంట్‌లు లేవు", kn: "ಇಂದು ಯಾವುದೇ ಕಾರ್ಯಕ್ರಮಗಳಿಲ್ಲ", mr: "आज कोणतेही कार्यक्रम नाहीत", bn: "আজ কোনো ইভেন্ট নেই", gu: "આજે કોઈ ઇવેન્ટ નથી", es: "Sin eventos hoy", fr: "Aucun événement aujourd'hui", de: "Heute keine Veranstaltungen", zh: "今天没有活动", ja: "今日のイベントなし", ar: "لا أحداث اليوم" },
  noTasksToday: { en: "No tasks due today", hi: "आज कोई कार्य नहीं", ta: "இன்று எந்த பணிகளும் இல்லை", te: "ఈ రోజు టాస్క్‌లు లేవు", kn: "ಇಂದು ಯಾವುದೇ ಕಾರ್ಯಗಳಿಲ್ಲ", mr: "आज कोणतीही कार्ये नाहीत", bn: "আজ কোনো কাজ নেই", gu: "આજે કોઈ કાર્ય નથી", es: "Sin tareas hoy", fr: "Aucune tâche aujourd'hui", de: "Heute keine Aufgaben", zh: "今天没有任务", ja: "今日のタスクなし", ar: "لا مهام اليوم" },
  taskCompletionTrend: { en: "Task Completion Trend", hi: "कार्य पूर्णता प्रवृत्ति", ta: "பணி நிறைவு போக்கு", te: "టాస్క్ పూర్తి ట్రెండ్", kn: "ಕಾರ್ಯ ಪೂರ್ಣತೆ ಪ್ರವೃತ್ತಿ", mr: "कार्य पूर्णता प्रवृत्ती", bn: "কাজ সম্পূর্ণতা প্রবণতা", gu: "કાર્ય પૂર્ણતા વલણ", es: "Tendencia de finalización", fr: "Tendance d'achèvement", de: "Abschlusstrend", zh: "任务完成趋势", ja: "タスク完了傾向", ar: "اتجاه إنجاز المهام" },
  categoryBreakdown: { en: "Category Breakdown", hi: "श्रेणी विश्लेषण", ta: "வகை பிரிவு", te: "వర్గ విభజన", kn: "ವರ್ಗ ವಿಭಜನೆ", mr: "श्रेणी विश्लेषण", bn: "বিভাগ বিশ্লেষণ", gu: "વર્ગ વિશ્લેષણ", es: "Desglose por categoría", fr: "Répartition par catégorie", de: "Kategorieaufschlüsselung", zh: "分类明细", ja: "カテゴリ内訳", ar: "تفصيل الفئة" },
  priorityDistribution: { en: "Priority Distribution", hi: "प्राथमिकता वितरण", ta: "முன்னுரிமை விநியோகம்", te: "ప్రాధాన్యత పంపిణీ", kn: "ಆದ್ಯತೆ ವಿತರಣೆ", mr: "प्राधान्य वितरण", bn: "অগ্রাধিকার বিতরণ", gu: "પ્રાથમિકતા વિતરણ", es: "Distribución de prioridad", fr: "Distribution des priorités", de: "Prioritätsverteilung", zh: "优先级分布", ja: "優先度分布", ar: "توزيع الأولوية" },
  logout: { en: "Logout", hi: "लॉग आउट", ta: "வெளியேறு", te: "లాగ్ అవుట్", kn: "ಲಾಗ್ ಔಟ್", mr: "बाहेर पडा", bn: "লগ আউট", gu: "લૉગ આઉટ", es: "Cerrar sesión", fr: "Déconnexion", de: "Abmelden", zh: "登出", ja: "ログアウト", ar: "تسجيل الخروج" },
  high: { en: "High", hi: "उच्च", ta: "உயர்ந்த", te: "అధిక", kn: "ಹೆಚ್ಚಿನ", mr: "उच्च", bn: "উচ্চ", gu: "ઉચ્ચ", es: "Alto", fr: "Élevé", de: "Hoch", zh: "高", ja: "高", ar: "عالي" },
  medium: { en: "Medium", hi: "मध्यम", ta: "நடுத்தர", te: "మధ్యస్థ", kn: "ಮಧ್ಯಮ", mr: "मध्यम", bn: "মাঝারি", gu: "મધ్યમ", es: "Medio", fr: "Moyen", de: "Mittel", zh: "中", ja: "中", ar: "متوسط" },
  low: { en: "Low", hi: "निम्न", ta: "குறைந்த", te: "తక్కువ", kn: "ಕಡಿಮೆ", mr: "कमी", bn: "নিম্ন", gu: "નીચું", es: "Bajo", fr: "Faible", de: "Niedrig", zh: "低", ja: "低", ar: "منخفض" },
};

export const languageNames: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  ta: "தமிழ்",
  te: "తెలుగు",
  kn: "ಕನ್ನಡ",
  mr: "मराठी",
  bn: "বাংলা",
  gu: "ગુજરાતી",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
  ja: "日本語",
  ar: "العربية",
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const savedPrefs = localStorage.getItem('zenith-preferences');
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs);
      if (prefs.language) setLanguageState(prefs.language as Language);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    const savedPrefs = JSON.parse(localStorage.getItem('zenith-preferences') || '{}');
    savedPrefs.language = lang;
    localStorage.setItem('zenith-preferences', JSON.stringify(savedPrefs));
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || translations[key]?.en || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
