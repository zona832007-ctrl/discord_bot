const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const TOKEN = "process.env.TOKEN";

const points = new Map();
let activeGame = null;
let timeoutId = null;

function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function addPoint(userId) {
  points.set(userId, (points.get(userId) || 0) + 1);
  return points.get(userId);
}

function endGame() {
  activeGame = null;
  if (timeoutId) clearTimeout(timeoutId);
  timeoutId = null;
}

function startTimer(channel, answer, time) {
  timeoutId = setTimeout(() => {
    if (activeGame) {
      channel.send(`⏰ انتهى الوقت! الإجابة كانت: **${answer}**`);
      endGame();
    }
  }, time);
}

function startGame(message, type, answer, text, time = 30000, image = null) {
  if (activeGame) {
    return message.reply("⚠️ استنى اللعبه تخلص ياعلء.");
  }

  activeGame = {
    type,
    answer: normalize(answer),
    originalAnswer: answer
  };

  if (image) {
    const embed = new EmbedBuilder()
      .setTitle(text)
      .setImage(image)
      .setColor(0x8b5cf6)
      .setFooter({ text: `⏰ عندك ${time / 1000} ثانية` });

    message.channel.send({ embeds: [embed] });
  } else {
    message.channel.send(`${text}\n\n⏰ عندك **${time / 1000}** ثانية`);
  }

  startTimer(message.channel, answer, time);
}

const flags = [
  ["مصر","eg"],["السعودية","sa"],["الإمارات","ae"],["قطر","qa"],["الكويت","kw"],
  ["البحرين","bh"],["عمان","om"],["الأردن","jo"],["لبنان","lb"],["العراق","iq"],
  ["فلسطين","ps"],["الجزائر","dz"],["المغرب","ma"],["تونس","tn"],["ليبيا","ly"],
  ["السودان","sd"],["فرنسا","fr"],["ألمانيا","de"],["إيطاليا","it"],["إسبانيا","es"],
  ["البرتغال","pt"],["هولندا","nl"],["بلجيكا","be"],["سويسرا","ch"],["تركيا","tr"],
  ["روسيا","ru"],["الصين","cn"],["اليابان","jp"],["كوريا الجنوبية","kr"],["الهند","in"],
  ["باكستان","pk"],["إندونيسيا","id"],["تايلاند","th"],["فيتنام","vn"],["البرازيل","br"],
  ["الأرجنتين","ar"],["المكسيك","mx"],["كندا","ca"],["الولايات المتحدة","us"],["أستراليا","au"],
  ["النرويج","no"],["السويد","se"],["الدنمارك","dk"],["فنلندا","fi"],["النمسا","at"],
  ["اليونان","gr"],["بولندا","pl"],["أوكرانيا","ua"],["رومانيا","ro"],["كرواتيا","hr"]
].map(([answer, code]) => ({
  answer,
  image: `https://flagcdn.com/w320/${code}.png`
}));

const words = [
  "تفاحة","موز","برتقال","عنب","فراولة","بطيخ","مانجو","ليمون","خوخ","سيارة",
  "قطار","طائرة","سفينة","دراجة","حافلة","مطار","طريق","محطة","حاسوب","هاتف",
  "شاشة","كيبورد","ماوس","سماعة","كاميرا","انترنت","برمجة","روبوت","مدرسة","جامعة",
  "كتاب","قلم","سبورة","طالب","امتحان","مكتبة","بحر","نهر","جبل","صحراء",
  "غابة","جزيرة","سماء","قمر","شمس","نجمة","كرة","ملعب","هدف","لاعب",
  "باب","نافذة","كرسي","طاولة","ثلاجة","تلفاز","مطبخ","غرفة","سرير","وسادة",
  "قهوة","شاي","عصير","ماء","حليب","سكر","ملح","خبز","ارز","بيتزا",
  "اسد","نمر","فيل","زرافة","قرد","ارنب","كلب","قطة","حصان","جمل"
];

const riddles = [
  { q: "شيء كلما أخذت منه كبر؟", a: "الحفرة" },
  { q: "له أسنان ولا يعض؟", a: "المشط" },
  { q: "يكتب ولا يقرأ؟", a: "القلم" },
  { q: "كلما زاد نقص؟", a: "العمر" },
  { q: "بيت بلا أبواب ولا شبابيك؟", a: "البيضة" },
  { q: "له رقبة وليس له رأس؟", a: "الزجاجة" },
  { q: "ينبض بلا قلب؟", a: "الساعة" },
  { q: "إذا لمسته صاح؟", a: "الجرس" },
  { q: "يجري ولا يمشي؟", a: "الماء" },
  { q: "يطير بلا جناحين؟", a: "الوقت" },
  { q: "له عين ولا يرى؟", a: "الإبرة" },
  { q: "كلما زاد الماء عليه مات؟", a: "النار" },
  { q: "له مفاتيح ولا يفتح أبواب؟", a: "البيانو" },
  { q: "يملأ الغرفة ولا يشغل حيز؟", a: "الضوء" },
  { q: "له أربع أرجل ولا يمشي؟", a: "الكرسي" },
  { q: "كلما نظفته أصبح أسود؟", a: "السبورة" }
];

const trueFalse = [
  { q: "مصر تقع في إفريقيا", a: "صح" },
  { q: "الشمس تدور حول الأرض", a: "خطأ" },
  { q: "القمر كوكب", a: "خطأ" },
  { q: "اليابان تقع في آسيا", a: "صح" },
  { q: "الحديد معدن", a: "صح" },
  { q: "القاهرة عاصمة المغرب", a: "خطأ" },
  { q: "الماء يغلي عند 100 درجة غالبًا", a: "صح" },
  { q: "عدد أيام الأسبوع 9 أيام", a: "خطأ" },
  { q: "القط حيوان ثديي", a: "صح" },
  { q: "البرازيل في قارة أوروبا", a: "خطأ" },
  { q: "النحل يصنع العسل", a: "صح" },
  { q: "الصين عاصمتها طوكيو", a: "خطأ" }
];

const capitals = [
  { country: "مصر", capital: "القاهرة" },
  { country: "السعودية", capital: "الرياض" },
  { country: "الإمارات", capital: "أبوظبي" },
  { country: "قطر", capital: "الدوحة" },
  { country: "الكويت", capital: "الكويت" },
  { country: "الأردن", capital: "عمان" },
  { country: "المغرب", capital: "الرباط" },
  { country: "تونس", capital: "تونس" },
  { country: "فرنسا", capital: "باريس" },
  { country: "ألمانيا", capital: "برلين" },
  { country: "إيطاليا", capital: "روما" },
  { country: "إسبانيا", capital: "مدريد" },
  { country: "تركيا", capital: "أنقرة" },
  { country: "اليابان", capital: "طوكيو" },
  { country: "الصين", capital: "بكين" },
  { country: "روسيا", capital: "موسكو" },
  { country: "البرازيل", capital: "برازيليا" },
  { country: "الولايات المتحدة", capital: "واشنطن" },
  { country: "كندا", capital: "أوتاوا" }
];

const emojis = [
  { e: "🍎", a: "تفاحة" }, { e: "🚗", a: "سيارة" },
  { e: "✈️", a: "طائرة" }, { e: "🏫", a: "مدرسة" },
  { e: "⚽", a: "كرة" }, { e: "🐱", a: "قطة" },
  { e: "🐶", a: "كلب" }, { e: "🌙", a: "قمر" },
  { e: "☀️", a: "شمس" }, { e: "📱", a: "هاتف" },
  { e: "💻", a: "حاسوب" }, { e: "📚", a: "كتب" },
  { e: "🚢", a: "سفينة" }, { e: "🐴", a: "حصان" },
  { e: "🍕", a: "بيتزا" }, { e: "☕", a: "قهوة" }
];

const whoAmI = [
  { clue: "أنا مؤسس شركة مايكروسوفت", answer: "بيل جيتس" },
  { clue: "أنا مخترع المصباح الكهربائي", answer: "توماس اديسون" },
  { clue: "أنا نبي ابتلعه الحوت", answer: "يونس" },
  { clue: "أنا أسرع حيوان بري", answer: "الفهد" },
  { clue: "أنا الكوكب الأحمر", answer: "المريخ" },
  { clue: "أنا مؤسس فيسبوك", answer: "مارك زوكربيرج" },
  { clue: "أنا عاصمة فرنسا", answer: "باريس" },
  { clue: "أنا أكبر محيط في العالم", answer: "المحيط الهادئ" }
];

const arrangeWords = [
  "سيارة","حاسوب","مدرسة","برمجة","هاتف","طائرة",
  "قطار","مكتبة","تفاحة","مطار","ديسكورد","كرة",
  "مصر","قلم","كتاب","بحر","شمس","قمر"
];

const questions = [
  { q: "ما هي عاصمة اليابان؟", a: "طوكيو" },
  { q: "كم عدد قارات العالم؟", a: "7" },
  { q: "ما هو أكبر كوكب في المجموعة الشمسية؟", a: "المشتري" },
  { q: "من هو خاتم الأنبياء؟", a: "محمد" },
  { q: "ما العنصر الذي يرمز له بـ O ؟", a: "الاكسجين" },
  { q: "كم عدد أيام الأسبوع؟", a: "7" },
  { q: "ما هو أسرع حيوان بري؟", a: "الفهد" },
  { q: "ما عاصمة مصر؟", a: "القاهرة" },
  { q: "ما الحيوان المعروف بملك الغابة؟", a: "الأسد" }
];

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const content = message.content.trim();
  const clean = normalize(content);

  if (content === "!اوامر") {
    const embed = new EmbedBuilder()
      .setTitle("🎮 أوامر البوت")
      .setColor(0x8b5cf6)
      .setDescription(`
🌍 **الألعاب**
\`!علم\` ➜ تخمين العلم
\`!خمن\` ➜ تخمين كلمة
\`!رياضيات\` ➜ سؤال حسابي
\`!صح\` ➜ صح أو خطأ
\`!لغز\` ➜ لغز عشوائي
\`!عاصمة\` ➜ خمن العاصمة
\`!ايموجي\` ➜ خمن الإيموجي
\`!من_انا\` ➜ لعبة من أنا
\`!رتب\` ➜ رتب الحروف
\`!سؤال\` ➜ سؤال ثقافي
\`!عملة\` ➜ كتابة أو صورة
\`!نرد\` ➜ رمي نرد
\`!حظ\` ➜ نسبة حظك

🏆 **النقاط**
\`!نقاطي\` ➜ عرض نقاطك
\`!ترتيب\` ➜ أفضل اللاعبين
`)
      .setFooter({ text: "استمتع بالألعاب 🎉" });

    return message.channel.send({ embeds: [embed] });
  }

  if (content === "!علم") {
    const r = flags[Math.floor(Math.random() * flags.length)];
    return startGame(message, "flag", r.answer, "🌍 خمن اسم الدولة من العلم", 30000, r.image);
  }

  if (content === "!خمن") {
    const word = words[Math.floor(Math.random() * words.length)];
    const hint = word[0] + " ـ ".repeat(word.length - 1);
    return startGame(message, "word", word, `🧩 خمن الكلمة:\n**${hint}**`, 30000);
  }

  if (content === "!رياضيات") {
    let num1 = Math.floor(Math.random() * 90) + 10;
    let num2 = Math.floor(Math.random() * 20) + 1;
    const sign = ["+", "-", "*", "/"][Math.floor(Math.random() * 4)];

    let answer;
    if (sign === "+") answer = num1 + num2;
    if (sign === "-") answer = num1 - num2;
    if (sign === "*") answer = num1 * num2;
    if (sign === "/") {
      answer = Math.floor(Math.random() * 12) + 2;
      num2 = Math.floor(Math.random() * 10) + 2;
      num1 = answer * num2;
    }

    return startGame(message, "math", String(answer), `🧠 حل المسألة:\n**${num1} ${sign} ${num2} = ؟**`, 20000);
  }

  if (content === "!صح") {
    const r = trueFalse[Math.floor(Math.random() * trueFalse.length)];
    return startGame(message, "truefalse", r.a, `❓ صح أم خطأ:\n**${r.q}**`, 15000);
  }

  if (content === "!لغز") {
    const r = riddles[Math.floor(Math.random() * riddles.length)];
    return startGame(message, "riddle", r.a, `🕵️ لغز:\n**${r.q}**`, 30000);
  }

  if (content === "!عاصمة") {
    const r = capitals[Math.floor(Math.random() * capitals.length)];
    return startGame(message, "capital", r.capital, `🏙️ ما عاصمة دولة **${r.country}**؟`, 30000);
  }

  if (content === "!ايموجي") {
    const r = emojis[Math.floor(Math.random() * emojis.length)];
    return startGame(message, "emoji", r.a, `😄 خمن معنى الإيموجي:\n**${r.e}**`, 20000);
  }

  if (content === "!من_انا") {
    const r = whoAmI[Math.floor(Math.random() * whoAmI.length)];
    return startGame(message, "whoami", r.answer, `🧠 من أنا؟\n\n${r.clue}`, 30000);
  }

  if (content === "!رتب") {
    const word = arrangeWords[Math.floor(Math.random() * arrangeWords.length)];
    const shuffled = word.split("").sort(() => Math.random() - 0.5).join("");
    return startGame(message, "arrange", word, `🔤 رتب الحروف التالية:\n\n**${shuffled}**`, 30000);
  }

  if (content === "!سؤال") {
    const r = questions[Math.floor(Math.random() * questions.length)];
    return startGame(message, "question", r.a, `❓ سؤال ثقافي:\n\n${r.q}`, 30000);
  }

  if (content === "!عملة") {
    return message.reply(`🪙 النتيجة: **${Math.random() < 0.5 ? "كتابة" : "صورة"}**`);
  }

  if (content === "!نرد") {
    return message.reply(`🎲 النتيجة: **${Math.floor(Math.random() * 6) + 1}**`);
  }

  if (content === "!حظ") {
    return message.reply(`🍀 نسبة حظك اليوم: **${Math.floor(Math.random() * 101)}%**`);
  }

  if (content === "!نقاطي") {
    return message.reply(`🏆 نقاطك الحالية: **${points.get(message.author.id) || 0}**`);
  }

  if (content === "!ترتيب") {
    if (points.size === 0) return message.reply("لسه مفيش نقاط.");

    const top = [...points.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map((e, i) => `${i + 1}. <@${e[0]}> — **${e[1]}** نقطة`)
      .join("\n");

    return message.channel.send(`👑 **ترتيب اللاعبين:**\n\n${top}`);
  }

  if (activeGame && clean === activeGame.answer) {
    const newPoints = addPoint(message.author.id);
    const answer = activeGame.originalAnswer;

    endGame();

    return message.reply(
      `✅ إجابة صحيحة يا ${message.author}!\nالإجابة: **${answer}**\n🏆 نقاطك الآن: **${newPoints}**`
    );
  }
});

client.login(process.env.TOKEN);
