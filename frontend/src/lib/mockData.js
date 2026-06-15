// Mock vocabulary, grammar, phrases, and conversation data for all supported languages.
export const LANGUAGES = [
  { code: "spanish", name: "Spanish", flag: "ES", tag: "es-ES" },
  { code: "french",  name: "French",  flag: "FR", tag: "fr-FR" },
  { code: "german",  name: "German",  flag: "DE", tag: "de-DE" },
  { code: "english", name: "English", flag: "EN", tag: "en-US" },
  { code: "hindi",   name: "Hindi",   flag: "HI", tag: "hi-IN" },
];

// Each word: { id, word, translation, phonetic, level, example }
const V = (id, word, translation, phonetic, level, example) => ({ id, word, translation, phonetic, level, example });

export const VOCAB = {
  spanish: [
    V("es-1","Hola","Hello","/ˈo.la/","Beginner","Hola, ¿cómo estás?"),
    V("es-2","Gracias","Thank you","/ˈɡɾa.sjas/","Beginner","Muchas gracias por tu ayuda."),
    V("es-3","Buenos días","Good morning","/ˈbwe.nos ˈdi.as/","Beginner","Buenos días, profesora."),
    V("es-4","Libro","Book","/ˈli.βɾo/","Beginner","Este libro es muy interesante."),
    V("es-5","Casa","House","/ˈka.sa/","Beginner","Mi casa es tu casa."),
    V("es-6","Aprender","To learn","/a.pɾenˈdeɾ/","Intermediate","Quiero aprender español."),
    V("es-7","Pensar","To think","/penˈsaɾ/","Intermediate","Pienso, luego existo."),
    V("es-8","Aunque","Although","/ˈawn.ke/","Advanced","Aunque llueva, iremos."),
  ],
  french: [
    V("fr-1","Bonjour","Hello","/bɔ̃.ʒuʁ/","Beginner","Bonjour, comment allez-vous ?"),
    V("fr-2","Merci","Thank you","/mɛʁ.si/","Beginner","Merci beaucoup."),
    V("fr-3","S'il vous plaît","Please","/sil vu plɛ/","Beginner","Un café, s'il vous plaît."),
    V("fr-4","Livre","Book","/livʁ/","Beginner","J'aime ce livre."),
    V("fr-5","Maison","House","/mɛ.zɔ̃/","Beginner","La maison est grande."),
    V("fr-6","Apprendre","To learn","/a.pʁɑ̃dʁ/","Intermediate","J'apprends le français."),
    V("fr-7","Penser","To think","/pɑ̃.se/","Intermediate","Je pense à toi."),
    V("fr-8","Cependant","However","/sə.pɑ̃.dɑ̃/","Advanced","Cependant, il faut essayer."),
  ],
  german: [
    V("de-1","Hallo","Hello","/ˈha.lo/","Beginner","Hallo, wie geht's?"),
    V("de-2","Danke","Thank you","/ˈdaŋ.kə/","Beginner","Danke schön."),
    V("de-3","Guten Morgen","Good morning","/ˈɡuːtn̩ ˈmɔʁɡn̩/","Beginner","Guten Morgen, Frau Müller."),
    V("de-4","Buch","Book","/buːx/","Beginner","Das Buch ist neu."),
    V("de-5","Haus","House","/haʊ̯s/","Beginner","Mein Haus ist klein."),
    V("de-6","Lernen","To learn","/ˈlɛʁnən/","Intermediate","Ich lerne Deutsch."),
    V("de-7","Denken","To think","/ˈdɛŋkn̩/","Intermediate","Ich denke nach."),
    V("de-8","Trotzdem","Nevertheless","/ˈtʁɔt͡sdeːm/","Advanced","Trotzdem versuche ich es."),
  ],
  english: [
    V("en-1","Serendipity","Lucky discovery","/ˌsɛr.ənˈdɪp.ɪ.ti/","Advanced","Their meeting was pure serendipity."),
    V("en-2","Ephemeral","Short-lived","/ɪˈfɛm.ər.əl/","Advanced","Beauty is ephemeral."),
    V("en-3","Hello","Greeting","/həˈloʊ/","Beginner","Hello, nice to meet you."),
    V("en-4","Book","Bound pages","/bʊk/","Beginner","I read a book."),
    V("en-5","House","Dwelling","/haʊs/","Beginner","Our house is on the hill."),
    V("en-6","Learn","Acquire knowledge","/lɜːrn/","Beginner","I want to learn English."),
    V("en-7","Although","In spite of","/ɔːlˈðoʊ/","Intermediate","Although it rained, we went."),
    V("en-8","Resilient","Tough","/rɪˈzɪl.jənt/","Advanced","A resilient community."),
  ],
  hindi: [
    V("hi-1","नमस्ते","Hello","/nəməsˈteː/","Beginner","नमस्ते, आप कैसे हैं?"),
    V("hi-2","धन्यवाद","Thank you","/dʱənjə.vaːd/","Beginner","आपका धन्यवाद।"),
    V("hi-3","पुस्तक","Book","/pʊstək/","Beginner","यह पुस्तक अच्छी है।"),
    V("hi-4","घर","House","/ɡʱər/","Beginner","मेरा घर बड़ा है।"),
    V("hi-5","सीखना","To learn","/siːkʰnaː/","Intermediate","मैं हिन्दी सीख रहा हूँ।"),
    V("hi-6","सोचना","To think","/sotʃnaː/","Intermediate","मैं सोच रहा हूँ।"),
    V("hi-7","फिर भी","Even so","/pʰɪr bʱiː/","Advanced","फिर भी कोशिश करो।"),
    V("hi-8","अद्भुत","Wonderful","/ədbʱʊt/","Advanced","यह अद्भुत है!"),
  ],
};

export const GRAMMAR = {
  spanish: [
    { id:"g-es-1", title:"Ser vs. Estar", level:"Beginner", description:"Both mean 'to be' — Ser for identity, Estar for state.", example:"Yo soy alto. / Yo estoy cansado." },
    { id:"g-es-2", title:"Preterite Tense", level:"Intermediate", description:"Used for completed past actions.", example:"Comí pizza ayer." },
    { id:"g-es-3", title:"Subjunctive Mood", level:"Advanced", description:"Used for doubt, desire, or hypothetical.", example:"Espero que vengas." },
  ],
  french: [
    { id:"g-fr-1", title:"Articles définis", level:"Beginner", description:"le, la, les — match noun gender and number.", example:"Le livre / La maison / Les amis." },
    { id:"g-fr-2", title:"Passé composé", level:"Intermediate", description:"Past tense with avoir or être.", example:"J'ai mangé une pomme." },
    { id:"g-fr-3", title:"Subjonctif", level:"Advanced", description:"Expresses doubt, emotion, necessity.", example:"Il faut que tu viennes." },
  ],
  german: [
    { id:"g-de-1", title:"Der/Die/Das", level:"Beginner", description:"Definite articles by gender.", example:"Der Mann, die Frau, das Kind." },
    { id:"g-de-2", title:"Akkusativ", level:"Intermediate", description:"Direct object case.", example:"Ich sehe den Hund." },
    { id:"g-de-3", title:"Konjunktiv II", level:"Advanced", description:"Hypothetical / polite.", example:"Ich würde gerne kommen." },
  ],
  english: [
    { id:"g-en-1", title:"Present Simple", level:"Beginner", description:"Habits, facts, routines.", example:"She walks to school." },
    { id:"g-en-2", title:"Present Perfect", level:"Intermediate", description:"Connects past to present.", example:"I have lived here for 5 years." },
    { id:"g-en-3", title:"Conditional", level:"Advanced", description:"Hypothetical situations.", example:"If I were rich, I would travel." },
  ],
  hindi: [
    { id:"g-hi-1", title:"लिंग (Gender)", level:"Beginner", description:"Nouns are masculine or feminine.", example:"लड़का / लड़की" },
    { id:"g-hi-2", title:"काल (Tense)", level:"Intermediate", description:"Present, past, and future forms.", example:"मैं जाता हूँ।" },
    { id:"g-hi-3", title:"क्रिया विशेषण", level:"Advanced", description:"Adverbs modify verbs.", example:"वह तेज़ दौड़ता है।" },
  ],
};

export const PHRASES = {
  spanish: [
    { id:"p-es-1", phrase:"¿Cómo te llamas?", meaning:"What is your name?" },
    { id:"p-es-2", phrase:"Encantado de conocerte", meaning:"Nice to meet you" },
    { id:"p-es-3", phrase:"¿Dónde está el baño?", meaning:"Where is the bathroom?" },
    { id:"p-es-4", phrase:"La cuenta, por favor", meaning:"The check, please" },
  ],
  french: [
    { id:"p-fr-1", phrase:"Comment vous appelez-vous ?", meaning:"What is your name?" },
    { id:"p-fr-2", phrase:"Enchanté de vous rencontrer", meaning:"Pleased to meet you" },
    { id:"p-fr-3", phrase:"Où sont les toilettes ?", meaning:"Where is the restroom?" },
    { id:"p-fr-4", phrase:"L'addition, s'il vous plaît", meaning:"The bill, please" },
  ],
  german: [
    { id:"p-de-1", phrase:"Wie heißt du?", meaning:"What is your name?" },
    { id:"p-de-2", phrase:"Freut mich, dich kennenzulernen", meaning:"Nice to meet you" },
    { id:"p-de-3", phrase:"Wo ist die Toilette?", meaning:"Where is the bathroom?" },
    { id:"p-de-4", phrase:"Die Rechnung, bitte", meaning:"The bill, please" },
  ],
  english: [
    { id:"p-en-1", phrase:"How are you doing?", meaning:"Greeting / asking wellbeing" },
    { id:"p-en-2", phrase:"Could you repeat that?", meaning:"Asking for repetition" },
    { id:"p-en-3", phrase:"It's a pleasure to meet you", meaning:"Polite introduction" },
    { id:"p-en-4", phrase:"Could I have the bill?", meaning:"Asking for the check" },
  ],
  hindi: [
    { id:"p-hi-1", phrase:"आपका नाम क्या है?", meaning:"What is your name?" },
    { id:"p-hi-2", phrase:"मिलकर खुशी हुई", meaning:"Pleased to meet you" },
    { id:"p-hi-3", phrase:"शौचालय कहाँ है?", meaning:"Where is the restroom?" },
    { id:"p-hi-4", phrase:"बिल लाइए", meaning:"Please bring the bill" },
  ],
};

export const CONVERSATIONS = {
  spanish: [
    { id:"c-es-1", title:"At the café", lines:[
      { speaker:"A", text:"Buenos días, ¿qué desea?" },
      { speaker:"B", text:"Un café con leche, por favor." },
      { speaker:"A", text:"¿Algo más?" },
      { speaker:"B", text:"No, gracias." },
    ]},
  ],
  french: [
    { id:"c-fr-1", title:"At the bakery", lines:[
      { speaker:"A", text:"Bonjour, vous désirez ?" },
      { speaker:"B", text:"Une baguette, s'il vous plaît." },
      { speaker:"A", text:"Très bien, deux euros." },
    ]},
  ],
  german: [
    { id:"c-de-1", title:"Bei der Arbeit", lines:[
      { speaker:"A", text:"Guten Morgen, wie geht's?" },
      { speaker:"B", text:"Danke, gut. Und dir?" },
    ]},
  ],
  english: [
    { id:"c-en-1", title:"Meeting a friend", lines:[
      { speaker:"A", text:"Hey! Long time no see." },
      { speaker:"B", text:"I know, it's been ages. How are you?" },
    ]},
  ],
  hindi: [
    { id:"c-hi-1", title:"बाज़ार में", lines:[
      { speaker:"A", text:"नमस्ते, यह कितने का है?" },
      { speaker:"B", text:"पचास रुपये।" },
    ]},
  ],
};

export const LESSONS = {
  // category cards shown in /lessons
  categories: [
    { id:"vocabulary",    title:"Vocabulary",     overline:"Foundation",  description:"Build a strong word base." },
    { id:"grammar",       title:"Grammar",        overline:"Structure",   description:"Master tenses & forms." },
    { id:"phrases",       title:"Common Phrases", overline:"Survival",    description:"Everyday expressions." },
    { id:"conversations", title:"Conversations",  overline:"Fluency",     description:"Real-world dialogues." },
    { id:"pronunciation", title:"Pronunciation",  overline:"Speech",      description:"Speak with confidence." },
    { id:"daily",         title:"Daily Challenge",overline:"Today",       description:"A bite-sized push." },
    { id:"tests",         title:"Practice Tests", overline:"Assessment",  description:"Test your skill." },
  ],
};

export const BADGE_META = {
  century:   { name:"Century",      tag:"100 XP",     description:"Crossed 100 XP." },
  scholar:   { name:"Scholar",      tag:"500 XP",     description:"Crossed 500 XP." },
  polyglot:  { name:"Polyglot",     tag:"1000 XP",    description:"A true polyglot." },
  streak_3:  { name:"Triple Day",   tag:"3-day",      description:"3 day streak." },
  streak_7:  { name:"Week Strong",  tag:"7-day",      description:"7 day streak." },
  vocab_50:  { name:"Lexicographer",tag:"50 words",   description:"50 words learned." },
  lesson_5:  { name:"Apprentice",   tag:"5 lessons",  description:"5 lessons done." },
};

export function buildQuiz(language) {
  const vocab = VOCAB[language] || VOCAB.spanish;
  const questions = vocab.slice(0, 6).map((item, idx) => {
    const others = vocab.filter(v => v.id !== item.id).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [...others.map(o => o.translation), item.translation].sort(() => Math.random() - 0.5);
    return {
      id: `q-${idx}`,
      type: idx % 3 === 0 ? "match" : (idx % 3 === 1 ? "blank" : "mcq"),
      prompt: idx % 3 === 1 ? `Translate "${item.word}" — ____` : `What does "${item.word}" mean?`,
      answer: item.translation,
      options,
      word: item,
    };
  });
  return questions;
}
