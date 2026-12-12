/* วลี "ฉันรักเธอ" ภาษาต่างๆ ที่ใช้สร้างหัวใจ (เพิ่ม/ลบได้ ห้ามซ้ำ) */
'use strict';

// "ฉันรักเธอ" หลายภาษา — ใช้คำละครั้งเดียว ไม่ซ้ำในหัวใจ
const LOVE = [
  "I love you", "ฉันรักเธอ", "Je t'aime", "Te amo", "Te quiero", "Ti amo", "Ich liebe dich", "Eu te amo",
  "Ik hou van jou", "Jag älskar dig", "Jeg elsker deg", "Jeg elsker dig", "Minä rakastan sinua",
  "Ég elska þig", "Eg elski teg", "Seni seviyorum", "Я тебя люблю", "Я тебе кохаю", "Я цябе кахаю",
  "Kocham cię", "Miluji tě", "Ľúbim ťa", "Szeretlek", "Te iubesc", "Volim te", "Ljubim te",
  "Обичам те", "Те сакам", "Σ'αγαπώ", "Të dua", "Aš tave myliu", "Es tevi mīlu", "Ma armastan sind",
  "Tá grá agam duit", "Rwy'n dy garu di", "Tha gaol agam ort", "Maite zaitut", "T'estimo", "Quérote",
  "Inħobbok", "Ech hunn dech gär", "Ik hâld fan dy", "Da garout a ran", "Mi amas vin",
  "愛してる", "사랑해", "我爱你", "我愛你", "Anh yêu em", "Aku cinta kamu", "Saya cintakan awak",
  "Mahal kita", "Gihigugma tika", "Aku tresna marang kowe", "Abdi bogoh ka anjeun",
  "ខ្ញុំស្រលាញ់អ្នក", "ຂ້ອຍຮັກເຈົ້າ", "ချစ်တယ်", "Kuv hlub koj",
  "मैं तुमसे प्यार करता हूँ", "मी तुझ्यावर प्रेम करतो", "म तिमीलाई माया गर्छु", "আমি তোমাকে ভালোবাসি",
  "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", "હું તને પ્રેમ કરું છું", "நான் உன்னை காதலிக்கிறேன்", "నేను నిన్ను ప్రేమిస్తున్నాను",
  "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ", "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", "මම ඔයාට ආදරෙයි",
  "میں تم سے محبت کرتا ہوں", "أحبك", "دوستت دارم", "زه تا سره مینه لرم", "אני אוהב אותך", "איך האָב דיך ליב",
  "Ez ji te hez dikim", "Mən səni sevirəm", "Men seni sevaman", "Мен сені сүйемін", "Мен сени сүйөм",
  "Men seni söýýärin", "Ман туро дӯст медорам", "Мин сине яратам", "Би чамд хайртай",
  "მიყვარხარ", "Ես քեզ սիրում եմ",
  "Nakupenda", "Ngiyakuthanda", "Ndiyakuthanda", "Ek is lief vir jou", "እወድሃለሁ", "Mo nifẹ rẹ",
  "Ina son ki", "A hụrụ m gị n'anya", "Waan ku jeclahay", "Tiako ianao", "Ndinokuda", "Ndagukunda",
  "Nalingi yo", "Dama la nob", "Kea u rata", "Ke a go rata", "Ndimakukonda", "Sin jaalladha",
  "Mwen renmen ou", "Munakuyki", "Aloha au iā ʻoe", "Aroha ahau ki a koe", "Ou te alofa ia te oe", "Ofa atu"
];
