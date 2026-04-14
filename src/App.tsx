import React, { useEffect, useRef, useState } from 'react';
import {
  Battery,
  Bird,
  BookOpen,
  Bug,
  Cat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Eraser,
  Flame,
  FlaskConical,
  Globe,
  HelpCircle,
  Info,
  Leaf,
  Lightbulb,
  Mail,
  Mic,
  Microscope,
  Moon,
  Music,
  PenTool,
  PlayCircle,
  Send,
  Snowflake,
  Star,
  Sun,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';

const penStyle = { strokeWidth: 1.2, filter: 'drop-shadow(1px 1px 0px rgba(0,0,0,0.1))' };
const penClass = 'text-blue-800/50';

const doodlePatterns = [
  {
    regex: /(microscope|cells|सूक्ष्म|خلیوں)/i,
    icon: <Microscope size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(star|तारे|ستاروں)/i,
    icon: <Star size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(paper plane|कागज का हवाई जहाज|کاغذی جہاز)/i,
    icon: <Send size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(butterfly|तितली|تتلی)/i,
    icon: <Bug size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(bird|पक्षी|پرندوں)/i,
    icon: <Bird size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(earth|planet|पृथ्वी|زمین|سیارے)/i,
    icon: <Globe size={50} className={penClass} style={penStyle} />,
  },
  {
    regex: /(chemistry|रसायन|کیمسٹری)/i,
    icon: <FlaskConical size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(lamp|bulb|बल्ब|بلب)/i,
    icon: <Lightbulb size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(battery|बैटरियों|بیٹری)/i,
    icon: <Battery size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(ice|बर्फ|برف)/i,
    icon: <Snowflake size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(heat|ऊष्मा|गरम|حرارت|گرم)/i,
    icon: <Flame size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(water|rain|जल|पानी|پانی|بارش)/i,
    icon: <Droplet size={35} className={penClass} style={penStyle} />,
  },
  {
    regex: /(leaf|पत्ती|پتی|plants|पौधों|پودوں)/i,
    icon: <Leaf size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(clock|time|watch|समय|घड़ी|وقت|گھڑی)/i,
    icon: <Clock size={45} className={penClass} style={penStyle} />,
  },
  {
    regex: /(moon|eclipse|चंद्रमा|ग्रहण|چاند|گرہن)/i,
    icon: <Moon size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(sun|सूर्य|सूरज|سورج)/i,
    icon: <Sun size={50} className={penClass} style={penStyle} />,
  },
  {
    regex: /(question|ask|प्रश्न|सवाल)/i,
    icon: <HelpCircle size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(envelope|लिफाफे|لفافے)/i,
    icon: <Mail size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(dance|song|नृत्य|गीत|رقص|گانے)/i,
    icon: <Music size={40} className={penClass} style={penStyle} />,
  },
  {
    regex: /(cat|बिल्ली|بلی)/i,
    icon: <Cat size={45} className={penClass} style={penStyle} />,
  },
];

const chapterData = {
  en: {
    title: 'The Ever-Evolving World of Science',
    direction: 'ltr',
    content: [
      {
        id: 'p1',
        text: "We hope you enjoyed your adventures with Curiosity in Grade 6, and are now ready to continue our journey into the wonderful world of science. This again, is not just a textbook with facts — it is an invitation to question, to perform experiments, and to explore, as we try to understand the beautiful world we live in. The world of science covers everything — small and large, near and far. We may be looking at tiny cells inside a leaf, or the movement of the sun and the stars. We may be testing out the materials around us at home, or discussing how water flows underground. As you go through the chapters in this book, you will start new adventures that challenge your thinking, expand your knowledge, and help you become an explorer, making small discoveries for yourself.",
        explanation:
          "Welcome back! This book isn't just about memorizing facts. It's like a toolkit for exploring everything around you, from tiny things you need a microscope to see, to the giant stars in the sky.",
      },
      {
        id: 'p2',
        text: 'Before we dive into our exciting journey, take a moment to observe something special about this book. Look at the page numbers — they follow the playful flight of a butterfly and the soaring of a paper plane! Just as a butterfly flutters freely and a paper plane flies into the sky, learning takes flight when curiosity leads the way. Did you know that something as simple as a paper plane inspired real scientific explorations of flight? From early inventors studying bird wings to modern engineers designing aircraft, the dream of flying started with simple observations and experiments. So, as you turn each page, let your imagination take flight — exploring new ideas, discovering wonders, and reaching for the skies!',
        explanation:
          'Notice the fun page numbers! Just like a paper plane flies freely, your mind can fly to new ideas when you stay curious and ask questions.',
      },
      {
        id: 'p3',
        text: "Exploration, of course, isn’t just about discovering new facts or learning about different things in nature. Science, as we said in Grade 6, is a process, so it is about a way of thinking that welcomes curiosity, asks questions, and is open to the unknown. In Grade 7, we will try to ask deeper questions: How do things work? Why do events happen the way they do? And what can we learn from the patterns that we see in nature?",
        explanation:
          "Science is a way of thinking. This year, we are going to act like detectives and ask big questions like 'Why does this happen?' and 'How does this work?'",
      },
      {
        id: 'p4',
        text: 'To do this, we have to step out of this book, step out of the classroom perhaps, and experience the world through activities and experiments. These are experiences that we hope will not just be interesting or exciting but also serve as stepping stones to a deeper understanding of the environment we live in and of our place on this planet. We believe that this will also help you to see science as an ongoing process of discovery. And not just about discovery alone, but also about responsibility. As young science explorers, you will soon see how human activities are linked to what happens in the natural world and are connected to the society we live in. You will, we hope, also see the role that science can play in addressing environmental challenges and help in creating a more sustainable world.',
        explanation:
          'We are going to learn by doing experiments outside the book! This will help us understand how to take care of our planet.',
      },
      {
        id: 'p5',
        text: 'But let’s get back into this book for now. You will read about topics in different fields of science, from physics and chemistry to biology and earth sciences. While they might appear as different chapters, just as we had said in Grade 6, they are all interconnected. Scientific ideas in one area often inspire discoveries in another, or at least allow us to ask questions in another area. So, let’s take a quick journey through our book for this year. We will start by looking at the properties of materials around us, mostly the things we experience but perhaps never ask questions about — why are some fruits sour? What happens when we wash a haldi stain on our school uniform?',
        explanation:
          "We'll study physics, chemistry, biology, and earth science. Even though they seem different, they are all connected like pieces of a puzzle.",
      },
      {
        id: 'p6',
        text: 'We then move on and play with some electric batteries, lamps and wires to try to find other kinds of properties of materials. What kind of materials do we need to make a lamp glow? This will lead us to classifying materials based on their properties — and we will enter the world of metals and non-metals.',
        explanation:
          'We will test materials to see what makes a bulb light up, and learn the difference between metals and non-metals.',
      },
      {
        id: 'p7',
        text: 'We know from our experience that a torch battery runs out eventually, and can’t be used again. We’ll explore what kind of changes happen around us. Some changes can be reversed and others cannot be reversed.',
        explanation:
          'We will explore changes around us. Some things can be changed back to how they were, and some things change forever.',
      },
      {
        id: 'p8',
        text: 'Batteries run out, ice melts into water, fruits ripen, rocks break into pebbles… what kind of changes are these? Some of these happen, or happen faster, when things are heated. We will look at how heat flows — whether it is the melting of an ice cube in a glass, or the melting of a glacier. Water is, of course, everywhere, and with the heat from the Sun, it evaporates from the seas and falls as rain, perhaps trickling down into the ground, somewhere far away.',
        explanation:
          "We'll study how heat changes things, like turning ice into water, and how the water cycle works.",
      },
      {
        id: 'p9',
        text: 'However, it isn’t just changes in materials around us that we see, or the hidden changes in water that we do not see. As we are growing, our bodies are changing as well. Especially around the middle-school years, our bodies are changing rapidly! Why? Not just us humans, there are life processes that are essential to all animals for their survival. To grow, we have to eat and breathe, blood has to circulate the nutrients from the food all over the body and so on. But why animals alone? Don’t plants also need food to grow? How do they get their food? Do they also breathe? How? Over the time that life has evolved on our planet Earth, it has figured out how to do this in a beautiful and carefully balanced way. Ah, but what is time? The clock on the wall or a wrist watch tells us the time and how it passes. We get prepared to go to school in the morning and are ready to sleep at night but have you thought about how we measure time? And how fast does something happen?',
        explanation:
          "We will also learn how our bodies and plants grow and change to stay alive, and even explore what 'time' really means.",
      },
      {
        id: 'p10',
        text: 'Long before the age of electric clocks and digital watches, early humans observed the shadows of objects in the Sun and used the position of the shadows to tell the time. Light and shadows are not just useful for shadow puppets or to tell the time. Naturally, light helps us see and today, we’ve developed a lot of ways to generate light (so we can read a book at night, even when the Sun doesn’t shine). But, more importantly, asking questions about the nature of light has given us a very deep understanding of the universe we live in. While we’ll perhaps learn about it only later, light and shadows are not just limited to things around us at home.',
        explanation:
          'Before smartwatches, people used shadows from the sun to tell time! Light is super important for understanding the universe.',
      },
      {
        id: 'p11',
        text: 'Even the Earth and the Moon can cast shadows, leading to the fascinating phenomena of eclipses. And of course, we have day and night that depend on receiving light from the Sun. To understand all of this, we need to know how the Earth rotates around its axis, how the Moon goes around the Earth, and the Earth around the Sun. And the consequences of these movements on life on our beautiful planet. While all this might have your head spinning, think about it. Isn’t it amazing that we humans can wonder about the wonderful world we live in?',
        explanation:
          'Shadows in space cause eclipses. The Earth spinning and moving around the sun gives us day, night, and our seasons.',
      },
      {
        id: 'p12',
        text: 'In the chapters that follow, you’ll also make simple observations and do fun experiments, and dive into topics that need careful thinking. Each chapter builds on what you already know and encourages you to ask questions, explore, do hands-on experiments, and think like a scientist! As you will find out, even those experiments that seem to confirm what we think will happen, might lead to some additional questions that might need more experiments and more questions.',
        explanation: 'Get ready to experiment, ask lots of questions, and think like a real scientist!',
      },
      {
        id: 'p13',
        text: '1.1 Happy Exploring!\nActivity 1.1: Question the Answer\nIn school or during tests, you’re usually given questions and expected to find the answers. But let’s turn that around! To think like a scientist, it is equally important to ask interesting questions! Great scientists don’t just answer questions — they ask amazing ones! (Remember last year we had said, “To be a wise person, you must be a whys person”.)',
        explanation:
          "Usually you answer questions, but scientists love to ASK them. Being wise means asking 'Why?'",
      },
      {
        id: 'p14',
        text: 'Look at the answers below. Your task is to come up with a curious, creative, and fun question or situations that could lead to these answers. There are never any wrong questions, so let your imagination run wild! Since such exercises might not be very familiar, here is an example to help you! Suppose the answer was ‘just make it half!’ — what all could this be a response to? Well, it could range from “How do we ensure getting equal shares of cake?” to “My essay is too long”, or “I can’t fit this in the envelope” or even “I cannot dance to such a long song”… all very different! So, let’s see what kind of creative questions you can ask!',
        explanation:
          "Be creative! I'll give you the answer, and your job is to invent a funny or interesting question that matches it.",
      },
      {
        id: 'p15',
        text: "Answer: Because the cat’s teeth were crooked.\nQuestion: ________________________________________________?\n\nAnswer: Just add some milk.\nQuestion: ________________________________________________?\n\nAnswer: Don’t panic, I have my towel.\nQuestion: ________________________________________________?\n\nAnswer: 42\nQuestion: ________________________________________________?",
        explanation:
          'Try filling in these blanks with the most creative, silly, or scientific questions you can imagine!',
      },
    ],
  },
  hi: {
    title: 'विज्ञान का निरंतर बढ़ता संसार',
    direction: 'ltr',
    content: [
      {
        id: 'p1',
        text: 'हम आशा करते हैं कि आपने कक्षा 6 की पाठ्यपुस्तक जिज्ञासा के साथ अपने रोमांचक अनुभवों का बहुत आनंद लिया होगा और अब आप विज्ञान के इस अनूठे संसार की अपनी यात्रा को आगे बढ़ाने के लिए तैयार होंगे। यह केवल तथ्यों से भरी एक पाठ्यपुस्तक नहीं है। यह पुस्तक हमारे सुंदर संसार को समझने, उससे जुड़े प्रश्न पूछने, प्रयोग करने और खोज करने के लिए प्रेरित करती है। विज्ञान के संसार में सब कुछ समाहित है—चाहे वह छोटा हो या बड़ा, पास हो या दूर। या फिर हम किसी पत्ती के अंदर सूक्ष्म कोशिकाओं को देख रहे हों या सूर्य और तारों की गति को समझ रहे हों। अपने घर के आस-पास के पदार्थों का परीक्षण कर रहे हों या चर्चा कर रहे हों कि भूमि के नीचे जल किस प्रकार बहता है। आप जैसे-जैसे इस पाठ्यपुस्तक के अध्यायों को पढ़ेंगे वैसे-वैसे आपको नये रोमांचक अनुभव मिलेंगे जो आपकी सोच को चुनौती देंगे, आपका ज्ञान बढ़ाएँगे और आपको एक अन्वेषक बनने की दिशा में सहायता करेंगे जिससे आप छोटी-छोटी नई खोजें अपने आप कर सकेंगे।',
        explanation:
          'वापसी पर स्वागत है! यह किताब सिर्फ रटने के लिए नहीं है। यह आपको अपने आस-पास की दुनिया को समझने, सवाल पूछने और नए प्रयोग करने का एक मजेदार तरीका है।',
      },
      {
        id: 'p2',
        text: 'इससे पहले कि हम अपनी यह रोमांचकारी यात्रा आरंभ करें, आइए हम इस पुस्तक की एक विशेषता पर ध्यान देते हैं। पुस्तक के पृष्ठों के अंकों को देखिए—वे एक तितली की चंचल उड़ान और कागज के हवाई जहाज के उड़ने को दर्शाते हैं! जिस प्रकार एक तितली खुलकर उड़ती है और एक कागज का हवाई जहाज आकाश की ओर उड़ता है, उसी प्रकार जब जिज्ञासा बढ़ती है तब सीखने की यात्रा को भी उड़ान मिलती है। क्या आप जानते हैं कि वैज्ञानिकों को वास्तविक वायुयान बनाने की प्रेरणा कागज के एक हवाई जहाज जैसी साधारण वस्तु से मिली? सोचिए कि हमारा उड़ान भरने का सपना कैसे साकार हुआ? इस कार्य हेतु आरंभिक शोधकर्ताओं द्वारा पक्षियों के पंखों के अध्ययन से लेकर आधुनिक अभियंताओं द्वारा सरल प्रेक्षणों एवं प्रयोगों से विमान की अभिकल्पना हुई। अतः आप जैसे ही प्रत्येक पृष्ठ को पलटें, अपनी कल्पनाओं को उड़ान भरने दें—जिससे आपको नए विचार मिलें, आप नई खोज करें और आकाश को छू लें!',
        explanation:
          'पन्नों के नंबर देखें! जैसे कागज़ का जहाज़ आज़ादी से उड़ता है, वैसे ही जब आप सवाल पूछते हैं, तो आपका दिमाग नई-नई चीज़ें सीखता है और ऊँची उड़ान भरता है।',
      },
      {
        id: 'p3',
        text: 'जैसा कि हमने कक्षा 6 में पढ़ा था कि विज्ञान एक प्रक्रिया है। खोज करना केवल नए तथ्यों को ढूँढ़ना अथवा प्रकृति की विभिन्न वस्तुओं को जानना मात्र नहीं होता है। अतः यह एक प्रकार की सोचने की विधि है जिसमें जिज्ञासा और प्रश्न पूछने को प्रोत्साहित किया जाता है और अज्ञात को जानने का प्रयास किया जाता है। अब कक्षा 7 में हम और गूढ़ प्रश्न पूछने का प्रयास करेंगे जैसे कि यह संसार कैसे चलता है? हमारे आस-पास जो घटनाएँ होती हैं, वे ऐसे ही क्यों होती हैं? और प्रकृति में हम जो प्रतिरूप देखते हैं, उनसे हम क्या सीख सकते हैं?',
        explanation:
          "विज्ञान सोचने का एक तरीका है। इस साल हम जासूसों की तरह सोचेंगे और बड़े सवाल पूछेंगे जैसे 'यह कैसे काम करता है?'",
      },
      {
        id: 'p4',
        text: 'यह सब करने के लिए हमें इस पुस्तक से बाहर निकलना होगा, संभवतः कक्षा से भी बाहर निकलना होगा और विभिन्न क्रियाकलापों एवं प्रयोगों के माध्यम से संसार का अनुभव करना होगा। हम आशा करते हैं कि आपके ये अनुभव न केवल रोचक और रोमांचक होंगे अपितु इस ग्रह पर हमारे स्थान को और जिस वातावरण में हम रह रहे हैं उसे गहराई से समझने में सहायक सिद्ध होंगे। हमें विश्वास है कि इससे आपको विज्ञान को एक निरंतर खोज की प्रक्रिया के रूप में देखने में सहायता मिलेगी और उत्तरदायित्वों को समझने में भी सहायता प्राप्त होगी। एक युवा जिज्ञासु वैज्ञानिक के रूप में आप शीघ्र ही देख पाएँगे कि मानवीय गतिविधियाँ प्रकृति में होने वाली प्रक्रियाओं से किस प्रकार संबंधित हैं और जिस समाज में हम रहते हैं उससे ये किस प्रकार जुड़े हुए हैं। हमें आशा है कि आप यह भी सीख पाएँगे कि विज्ञान किस प्रकार पर्यावरण-संबंधी चुनौतियों को हल करके एक उपयुक्त संसार बनाने में भूमिका निभाता है।',
        explanation: 'हम किताब से बाहर निकलकर प्रयोगों से सीखेंगे! इससे हमें अपनी पृथ्वी की देखभाल करना भी समझ आएगा।',
      },
      {
        id: 'p5',
        text: 'आइए, अब पुनः इस पुस्तक पर वापस आते हैं। इस पुस्तक में आप—भौतिक विज्ञान और रसायन विज्ञान से लेकर जीव विज्ञान तथा भू-विज्ञान तक विज्ञान के विभिन्न क्षेत्रों के विभिन्न विषयों को पढ़ेंगे। हमें ऐसा लग सकता है कि ये भिन्न-भिन्न अध्यायों में प्रस्तुत किए जा रहे हैं परंतु जैसा कि हमने कक्षा 6 में भी कहा था ये सभी परस्पर जुड़े हुए हैं। किसी एक क्षेत्र के वैज्ञानिक-विचार प्रायः अन्य क्षेत्रों में भी खोज को प्रोत्साहित करते हैं। कम से कम दूसरे क्षेत्र में प्रश्न पूछने की अनुमति तो देते ही हैं। अतः आइए, इस वर्ष की अपनी पाठ्यपुस्तक की यात्रा का शुभारंभ करते हैं। हम अपने आस-पास के पदार्थों के गुणधर्मों को देखने से आरंभ करेंगे। हम अधिकांशतः उन वस्तुओं के विषय में जानेंगे जिनका हम अनुभव तो करते हैं परंतु शायद ही उन पर प्रश्न पूछते हैं, जैसे—कुछ फल खट्टे क्यों होते हैं? जब हम अपने विद्यालय के गणवेश (वर्दी) पर लगे हल्दी के दाग धोते हैं तो क्या होता है?',
        explanation:
          'हम भौतिकी, रसायन विज्ञान, जीव विज्ञान और भू-विज्ञान पढ़ेंगे। ये सब आपस में एक पहेली की तरह जुड़े हुए हैं।',
      },
      {
        id: 'p6',
        text: 'फिर हम आगे बढ़ेंगे और कुछ विद्युत बैटरियों, तारों और बल्बों के साथ प्रयोग करते हुए पदार्थों के कुछ अन्य प्रकार के गुणधर्मों को जानने का प्रयास करेंगे। बल्ब को प्रकाशित करने के लिए हमें किस प्रकार के पदार्थों की आवश्यकता होती है? इससे हमें पदार्थों का उनके गुणधर्मों के आधार पर वर्गीकरण करने में सहायता मिलेगी और हम धातुओं एवं अधातुओं के संसार में प्रवेश करेंगे।',
        explanation:
          'हम प्रयोग करके देखेंगे कि बल्ब कैसे जलता है, और धातुओं तथा अधातुओं के बीच का अंतर समझेंगे।',
      },
      {
        id: 'p7',
        text: 'हम अपने अनुभवों से जानते हैं कि टॉर्च की बैटरी अंततः समाप्त हो जाती है और पुनः उपयोग में नहीं लाई जा सकती। आगे हम यह जानने का प्रयत्न करेंगे कि हमारे आस-पास किस प्रकार के परिवर्तन होते रहते हैं। कुछ परिवर्तन अस्थायी होते हैं जबकि कुछ स्थायी होते हैं।',
        explanation:
          'हम अपने आस-पास के बदलावों को देखेंगे। कुछ चीजें वापस पहले जैसी हो सकती हैं, और कुछ हमेशा के लिए बदल जाती हैं।',
      },
      {
        id: 'p8',
        text: 'हम देखते हैं कि बैटरियाँ समाप्त हो जाती हैं, बर्फ पिघलकर जल बन जाती है, फल पक जाते हैं, चट्टानें टूटकर पत्थरों में परिवर्तित हो जाती हैं आदि-आदि। ये सभी किस प्रकार के परिवर्तन हैं? इनमें से कुछ परिवर्तन या पदार्थों को गरम करने पर ही होते हैं या गरम करने पर तीव्र गति से होते हैं। इसके साथ हम देखेंगे कि ऊष्मा किस प्रकार प्रवाहित होती है—चाहे वह गिलास में रखे एक बर्फ के टुकड़े का पिघलना हो अथवा किसी ग्लेशियर का पिघलना। जल सर्वत्र व्याप्त होता है और सूर्य से आ रही गरमी के कारण यह समुद्रों से वाष्पित होकर वर्षा के रूप में नीचे गिरता है और भूमि में रिसता है।',
        explanation:
          'हम जानेंगे कि गर्मी चीजों को कैसे बदलती है, जैसे बर्फ का पानी बनना, और बारिश का चक्र कैसे काम करता है।',
      },
      {
        id: 'p9',
        text: 'ये परिवर्तन हमारे आस-पास के केवल उन्हीं पदार्थों में नहीं होते हैं जिन्हें हम देख पाते हैं अपितु ये परिवर्तन जल आदि में भी होते हैं जिन्हें हम स्पष्ट रूप से देख नहीं पाते हैं। जैसे-जैसे हम बड़े होते हैं, हमारे शरीर में भी परिवर्तन होते हैं। विशेषकर विद्यालय के मध्य स्तर की आयु में शरीर में तीव्रता से परिवर्तन होते हैं! ऐसा क्यों? जीवन के लिए मनुष्यों में ही नहीं अपितु जंतुओं में भी जैविक प्रक्रम आवश्यक होते हैं। शारीरिक वृद्धि के लिए हमें श्वसन और भोजन की आवश्यकता होती है। भोजन से पोषक तत्त्व रक्त द्वारा पूरे शरीर में जाते हैं और इस प्रकार अन्य प्रक्रम भी होते हैं। परंतु ऐसा केवल जंतुओं में ही क्यों होता है? क्या पौधों को वृद्धि के लिए भोजन की आवश्यकता नहीं होती है? वे अपना भोजन कैसे प्राप्त करते हैं? क्या वे भी साँस लेते हैं? कैसे? जैसे-जैसे हमारी पृथ्वी पर जीवन का विकास हुआ, हमारे इस ग्रह ने इसे सुंदर और सावधानीपूर्वक संतुलित करना सीख लिया है। अच्छा, समय क्या होता है? दीवार पर टँगी घड़ी अथवा कलाई पर बँधी घड़ी हमें समय बताती है और यह कैसे बीतता है यह भी। हम सुबह विद्यालय जाने के लिए तैयार होते हैं और रात को सोने की तैयारी करते हैं परंतु क्या आपने कभी सोचा है कि हम समय को कैसे मापते हैं? और कोई क्रियाएँ कितनी तीव्रता से होती हैं?',
        explanation:
          "हम सीखेंगे कि हमारे शरीर और पौधे कैसे बढ़ते हैं, और 'समय' का असली मतलब क्या है।",
      },
      {
        id: 'p10',
        text: 'विद्युत से चलने वाली घड़ियों और डिजिटल घड़ियों के युग से बहुत पहले, प्रारंभ में मनुष्य सूर्य के कारण बनने वाली वस्तुओं की परछाई को देखते थे और परछाई की स्थिति देखकर समय बताते थे। प्रकाश और परछाइयाँ केवल छाया-पुतली अथवा समय बताने के लिए ही उपयोगी नहीं हैं अपितु प्रकाश हमें देखने में भी सहायता करता है। वर्तमान में हमने प्रकाश उत्पन्न करने की अनेक विधियाँ विकसित कर ली हैं (जिससे हम रात में सूर्य के प्रकाश के बिना भी किसी पुस्तक को पढ़ सकते हैं)। इससे भी अधिक महत्त्वपूर्ण यह है कि प्रकाश की प्रकृति के विषय में प्रश्न पूछने से हमें उस ब्रह्मांड की एक गहरी समझ प्राप्त हुई है, जिसमें हम रहते हैं। प्रकाश और परछाइयाँ केवल घर में हमारे आस-पास की वस्तुओं तक ही सीमित नहीं हैं, यद्यपि इसके विषय में हम बाद में पढ़ेंगे।',
        explanation:
          'स्मार्टवॉच से बहुत पहले, लोग समय देखने के लिए धूप और परछाई का इस्तेमाल करते थे! ब्रह्मांड को समझने के लिए प्रकाश बहुत ज़रूरी है।',
      },
      {
        id: 'p11',
        text: 'पृथ्वी और चंद्रमा की भी परछाइयाँ बनती हैं जिससे ग्रहण जैसी रोचक परिघटनाएँ होती रहती हैं। दिन और रात होते हैं जो सूर्य से प्राप्त प्रकाश से निर्धारित होते हैं। इन सभी को समझने के लिए हमें यह जानना होगा कि पृथ्वी अपने अक्ष पर किस प्रकार घूमती है, चंद्रमा किस प्रकार पृथ्वी के चारों ओर घूमता है और पृथ्वी किस प्रकार सूर्य के चारों ओर चक्कर लगाती है तथा इन सभी का प्रभाव हमारे जीवन पर किस प्रकार पड़ता है? इन सबसे आपका सिर अवश्य चकरा गया होगा फिर भी आप इनके विषय में विचार कीजिए। क्या यह आश्चर्यजनक नहीं है कि जिस अद्भुत संसार में हम रहते हैं, उससे हम अचंभित भी हो सकते हैं?',
        explanation:
          'अंतरिक्ष में परछाइयों के कारण ग्रहण होते हैं। पृथ्वी के घूमने से दिन, रात और मौसम बदलते हैं।',
      },
      {
        id: 'p12',
        text: 'इसके बाद के अध्यायों में आप सामान्य अवलोकन करेंगे, कुछ रोचक प्रयोग करेंगे और उन विषयों पर गहनता से विचार भी करेंगे जिन पर सावधानीपूर्वक विचार करने की आवश्यकता है। प्रत्येक अध्याय आपके पहले से ज्ञात ज्ञान पर आधारित है और ये आपको प्रश्न पूछने, खोज करने, व्यावहारिक प्रयोग करने और एक वैज्ञानिक की तरह सोचने के लिए प्रोत्साहित करते हैं! आप पाएँगे कि जो प्रयोग हमारे विचार से होने वाली घटना की पुष्टि करते प्रतीत होते हैं, वे भी कुछ अतिरिक्त प्रश्नों को जन्म दे सकते हैं और उनके लिए अधिक प्रयोगों और अधिक प्रश्नों की आवश्यकता हो सकती है।',
        explanation: 'प्रयोग करने के लिए तैयार हो जाइए, खूब सारे सवाल पूछिए और एक असली वैज्ञानिक की तरह सोचिए!',
      },
      {
        id: 'p13',
        text: '1.1 आनंददायक अन्वेषण!\nक्रियाकलाप 1.1—उत्तरों के प्रश्न बनाइए\nविद्यालय में अथवा परीक्षाओं में आपको प्रायः प्रश्न दिए जाते हैं और आपसे उनके उत्तर देने की अपेक्षा रखी जाती है। आइए, हम इस प्रक्रिया को उलट देते हैं। वैज्ञानिकों की तरह सोचने के लिए रोचक प्रश्न पूछना भी महत्त्वपूर्ण है। महान वैज्ञानिक केवल प्रश्नों के उत्तर ही नहीं देते हैं अपितु वे अद्भुत प्रश्न भी पूछते हैं! आपको याद होगा कि गत वर्ष हमने कहा था—“बुद्धिमान होने के लिए आपको प्रश्न पूछने वाला बनना भी आवश्यक है।”',
        explanation:
          "आमतौर पर आप सवालों के जवाब देते हैं, लेकिन वैज्ञानिकों को सवाल पूछना पसंद है। समझदार होने का मतलब है 'क्यों?' पूछना।",
      },
      {
        id: 'p14',
        text: 'नीचे लिखे गए उत्तरों को देखिए। आपका कार्य ऐसे प्रश्नों का अथवा परिस्थितियों का निर्माण करना है जो अत्यंत जिज्ञासु, रचनात्मक एवं रोचक हों तथा आपको प्रदत्त उत्तरों की ओर ले जा सकें। कोई भी प्रश्न कभी गलत नहीं होता है, अतः अपनी कल्पनाओं को उड़ान भरने दीजिए! इस तरह के अभ्यास से आप बहुत अधिक परिचित नहीं हैं। अतः आपकी सहायता के लिए यहाँ एक उदाहरण भी दिया गया है! मान लीजिए कि आपका उत्तर था—“इसे ठीक आधा कर दो।” यह किस प्रश्न का उत्तर हो सकता है? इसके लिए अनेक उत्तर हो सकते हैं। जैसे—“कैसे सुनिश्चित करेंगे कि हमें तरबूज का बराबर भाग प्राप्त हो?” या “मेरा निबंध विस्तृत है, मैं इसे लिफाफे में नहीं रख सकती” अथवा “मैं इतने लंबे गीत पर नृत्य नहीं कर सकती….” ये सभी परिस्थितियाँ एक दूसरे से बहुत भिन्न हैं! तो आइए, देखते हैं आप किस प्रकार के रचनात्मक प्रश्न पूछ सकते हैं!',
        explanation:
          'रचनात्मक बनिए! मैं आपको जवाब दूँगा, और आपका काम उस जवाब के लिए एक मज़ेदार या रोचक सवाल बनाना है।',
      },
      {
        id: 'p15',
        text: 'प्रश्न—______________________________________________?\nउत्तर—बस थोड़ा दूध डालें।\n\nप्रश्न—______________________________________________?\nउत्तर—क्योंकि बिल्ली के दाँत टेढ़े थे।\n\nप्रश्न—______________________________________________?\nउत्तर—घबराइए मत, मेरे पास तौलिया है।\n\nप्रश्न—______________________________________________?\nउत्तर—42\n\n(कृपया अधिक रोचक प्रश्न पूछिए किंतु पूर्वानुमानित प्रश्न न पूछें जैसे “32+10 कितना होता है?” अथवा “जीवन, ब्रह्मांड इत्यादि का क्या मर्म है?”)',
        explanation:
          'इन खाली जगहों में अपनी कल्पना से सबसे मज़ेदार और रचनात्मक सवाल भरने की कोशिश करें!',
      },
    ],
  },
  ur: {
    title: 'سائنس کی ہر لمحہ بدلتی دنیا',
    direction: 'rtl',
    content: [
      {
        id: 'p1',
        text: 'ہمیں امید ہے کہ آپ نے گریڈ 6 میں ’تجسّس‘ کے ذریعے اپنی سیر و سیاحت میں لطف اُٹھایا ہوگا اور اب آپ سائنس کی حیرت انگیز دنیا میں اپنا سفر جاری رکھنے کے لیے تیار ہیں۔ ایک بار پھر بتا دیں کہ یہ صرف حقائق پر مبنی درسی کتاب نہیں ہے۔ یہ سوال کرنے، تجربات انجام دینے اور اس خوب صورت دنیا کو سمجھنے کی کوشش کے ہمراہ تلاش و جستجو کا پیغام ہے۔ سائنس کی دنیا ہر چیز کا احاطہ کرتی ہے، چاہے چھوٹی ہو یا بڑی، قریب ہو یا دور۔ ہم کسی پتی کے اندر مختصر خلیوں کو غور سے دیکھ رہے ہوں یا سورج اور ستاروں کی حرکت کا مشاہدہ کر رہے ہوں۔ ہم گھر میں اپنے گرد و نواح کی اشیا کی جانچ کر رہے ہوں یا اس پر تبادلۂ خیال کر رہے ہوں کہ زیرِ زمین پانی کیسے بہتا ہے۔ آپ جوں جوں اس کتاب کے ابواب پڑھتے جائیں گے تو آپ ایسی نئی سیریں شروع کریں گے جو آپ کی سوچ کو آزمائش میں ڈالیں گی، آپ کے علم میں اضافہ کریں گی اور آپ کو اپنے سے چھوٹی چھوٹی دریافتیں کرنے کے قابل بنا سکتی ہیں۔',
        explanation:
          'خوش آمدید! یہ کتاب صرف حقائق کو یاد کرنے کے بارے میں نہیں ہے۔ یہ اپنے ارد گرد کی ہر چیز کو دریافت کرنے کا ایک ٹول ہے۔',
      },
      {
        id: 'p2',
        text: 'اس سے پہلے کہ ہم اپنے دل چسپ سفر میں ڈوب جائیں، ایک لمحے کے لیے اس کتاب کی ایک خصوصیت پر غور کریں۔ اس کے صفحات کے اعداد دیکھیے۔ ان میں تتلی کی مزے دار اُڑان اور کاغذی جہاز کے اُڑنے کو دکھایا گیا ہے۔ جس طرح تتلی آزادی سے پروں کو پھڑپھڑاتی ہے اور کاغذی جہاز آسمان میں اُڑتا ہے، جب تجسّس بڑھتا رہتا ہے تو آموزش اُڑان بھرتی ہے۔ کیا آپ جانتے تھے کہ کاغذی جہاز جیسی معمولی سی چیز سے اُڑان کی حقیقی سائنسی دریافتوں کی تحریک ملی؟ پرندوں کے پروں کا مطالعہ کرنے والے ابتدائی ایجادات کاروں سے ہوائی جہاز بنانے والے جدید انجینئروں تک، اُڑنے کے خواب کی ابتدا معمولی مشاہدات اور تجربوں سے ہوئی۔ بہرحال، آپ ہر صفحہ پلٹتے جائیں، اپنے تخیل کو اُڑان بھرنے دیں۔ نئے خیالوں کی تلاش و جستجو کریں، حیرت انگیز باتوں کی دریافت کریں اور آسمان کو چھوئیں۔',
        explanation:
          'صفحہ نمبروں پر غور کریں! جس طرح ایک کاغذی ہوائی جہاز آزادی سے اڑتا ہے، جب آپ متجسس رہتے ہیں اور سوالات پوچھتے ہیں تو آپ کا دماغ نئی اُڑان بھرتا ہے۔',
      },
      {
        id: 'p3',
        text: 'تلاش و جستجو کا تعلق بے شک فطرت میں مختلف اشیا کے بارے میں نئے حقائق کی دریافت یا انہیں جاننے سے نہیں ہے۔ جیسا کہ ہم نے گریڈ 6 میں بتایا، سائنس تجسّس کا خیر مقدم کرتی ہے، سوالات پوچھتی ہے اور نہ جانے والے پر اپنے راز کھولتی ہے۔ گریڈ 7 میں ہم زیادہ گہرے سوالات پوچھنے کی کوشش کریں گے۔ مثلاً چیزیں کیسے کام کرتی ہیں؟ واقعات اس طرح کیوں رونما ہوتے ہیں، جس طرح وہ ہوتے نظر آتے ہیں؟ اور ہم ان نمونوں سے کیا سیکھتے ہیں جو ہمیں فطرت میں نظر آتے ہیں۔',
        explanation:
          "سائنس سوچنے کا ایک طریقہ ہے۔ اس سال، ہم جاسوسوں کی طرح کام کریں گے اور بڑے سوالات پوچھیں گے جیسے 'یہ کیسے کام کرتا ہے؟'",
      },
      {
        id: 'p4',
        text: 'ایسا کرنے کے لیے ہمیں اس کتاب سے اور شاید کمرۂ جماعت سے باہر قدم رکھ کر سرگرمیوں اور تجربات کے ذریعے دنیا کو محسوس کرنا ہوگا۔ یہ وہ تجربات ہیں جو ہمیں امید ہے دل چسپ اور پُرجوش تو ہوں گے ہی، ساتھ ہی وہ اپنے ماحول کو زیادہ گہرائی سے سمجھ پیدا کرنے اور اس سیارے پر اپنی حیثیت کو جاننے کی سمت میں ایک اہم قدم ثابت ہوں گے۔ ہم سمجھتے ہیں کہ اس سے سائنس کو دریافت کے مسلسل عمل کے طور پر سمجھنے میں بھی مدد ملے گی اور صرف دریافت کے بارے میں ہی نہیں بلکہ ذمہ داری سے متعلق بھی۔ سائنس کے کم عمر تحقیق کار کے طور پر آپ جلد ہی دیکھیں گے کہ کس طرح انسانی سرگرمیوں کا تعلق فطری دنیا کے واقعات سے قائم ہوتا ہے اور انہیں ہم کس طرح اپنے معاشرے سے جوڑتے ہیں۔ ہمیں امید ہے کہ آپ اُس کردار کو بھی دیکھیں جو سائنس، ماحولیاتی مسائل کو حل کرنے اور زیادہ پائیدار دنیا کی تخلیق میں ادا کر سکتی ہے۔',
        explanation: 'ہم کتاب سے باہر نکل کر تجربات کے ذریعے سیکھیں گے! اس سے ہمیں اپنی زمین کی دیکھ بھال کرنا بھی سمجھ آئے گا۔',
      },
      {
        id: 'p5',
        text: 'لیکن آئیے، ابھی ہم اس کتاب کی طرف واپس چلیں۔ آپ فزکس اور کیمسٹری سے لے کر حیاتیات اور ارضی سائنسز تک سائنس کے مختلف میدانوں کے موضوعات کے بارے میں پڑھیں گے۔ اس کے باوجود کہ یہ شاید مختلف ابواب لگیں، بالکل اُسی طرح جیسے ہم نے گریڈ 6 میں کہا، وہ سب باہم مربوط ہیں۔ ایک میدانِ کار کے سائنسی خیالات اکثر دوسرے میدانِ کار میں دریافتوں کو تحریک دیتے ہیں۔ تو آئیے! اس سال اپنی کتاب کا سفر شروع کریں۔ ہم اپنے اردگرد موجود اشیا کی خصوصیات کے مشاہدے سے آغاز کریں گے۔ یعنی زیادہ تر اُن چیزوں کا مشاہدہ جو ہمارے تجربے میں آتی ہیں۔ جیسے بعض پھل کھٹے کیوں ہوتے ہیں؟ جب ہم اپنی اسکول کی یونیفارم سے ہلدی کا داغ دھوتے ہیں تو کیا ہوتا ہے؟',
        explanation:
          'ہم فزکس، کیمسٹری، بیالوجی اور ارتھ سائنس پڑھیں گے۔ یہ سب آپس میں ایک پہیلی کی طرح جڑے ہوئے ہیں۔',
      },
      {
        id: 'p6',
        text: 'پھر ہم آگے بڑھتے ہوئے اشیا کے دیگر اوصاف کو جاننے کی کوشش کرنے کے لیے کچھ بجلی کی بیٹریوں، بلبوں اور تاروں سے کھیلتے ہیں۔ کسی بلب کو روشن کرنے کے لیے ہمیں کس طرح کی اشیا کی ضرورت ہے؟ اس سے ہم اوصاف کی بنیاد پر اشیا کی زمرہ بندی کے بارے میں جانیں گے اور ہم دھاتوں اور غیر دھاتوں کی دنیا میں داخل ہوں گے۔',
        explanation:
          'ہم تجربہ کر کے دیکھیں گے کہ بلب کیسے جلتا ہے، اور دھاتوں اور غیر دھاتوں کے درمیان فرق سمجھیں گے۔',
      },
      {
        id: 'p7',
        text: 'اپنے تجربات سے ہم جانتے ہیں کہ ٹارچ کی بیٹری آخرکار کام کرنا بند کر دیتی ہے اور اسے دوبارہ استعمال نہیں کیا جا سکتا۔ ہم اس کی بھی معلوم کریں گے کہ ہمارے اردگرد کس طرح کی تبدیلیاں واقع ہو رہی ہیں۔ کچھ تبدیلیوں کو پلٹا جا سکتا ہے اور کچھ کو پلٹا نہیں جا سکتا۔',
        explanation:
          'ہم اپنے ارد گرد کی تبدیلیوں کو دیکھیں گے۔ کچھ چیزیں واپس پہلے جیسی ہو سکتی ہیں اور کچھ ہمیشہ کے لیے بدل جاتی ہیں۔',
      },
      {
        id: 'p8',
        text: 'بیٹریاں کام کرنا بند کر دیتی ہیں، برف پگھل کر پانی بن جاتا ہے، پھل پکتے ہیں، چٹانیں کنکروں کی شکل میں ٹوٹتی ہیں۔ یہ کس طرح کی تبدیلیاں ہیں؟ ان میں سے بعض تبدیلیاں چیزوں کو گرم کیے جانے پر واقع ہوتی ہیں یا زیادہ تیزی سے واقع ہوتی ہیں۔ ہم اس کا مشاہدہ کریں گے کہ حرارت کا بہاؤ کیسے ہوتا ہے۔ وہ چاہے کسی گلاس میں آئس کیوب کا پگھلنا ہو یا گلیشیئر کا۔ پانی بے شک ہر جگہ ہوتا ہے اور سورج کی حرارت سمندروں سے اس کی تبخیر کرتی ہے اور وہ شاید کہیں دور زمین پر قطروں کی شکل میں بکھر کر بارش کی شکل میں گر جاتا ہے۔',
        explanation:
          'ہم جانیں گے کہ حرارت چیزوں کو کیسے بدلتی ہے، جیسے برف کا پانی بننا، اور بارش کا چکر کیسے کام کرتا ہے۔',
      },
      {
        id: 'p9',
        text: 'تاہم یہ صرف ہمارے آس پاس کی چیزوں میں ہونے والی تبدیلیاں نہیں ہیں جو ہمیں نظر آتی ہیں یا پانی میں ہونے والی پوشیدہ تبدیلیاں جو ہمیں نظر نہیں آتیں۔ جوں جوں ہم بڑے ہوتے ہیں، ہمارے جسم میں بھی تبدیلیاں ہوتی رہتی ہیں۔ خصوصاً مڈل اسکول کے برسوں میں ہمارے جسم میں تیزی سے تبدیلی آتی ہے۔ اس کی وجہ کیا ہے؟ صرف انسانوں میں ہی نہیں، زندگی میں ہونے والی تبدیلیاں تمام حیوانات کی بقا کے لیے بھی ضروری ہیں۔ اپنی نشوونما کے لیے ہمیں کھانے اور سانس لینے کی ضرورت ہوتی ہے۔ خون غذا سے غذائی اجزا لے کر پورے جسم میں پہنچاتا ہے، لیکن ایسا جانوروں میں ہی کیوں ہوتا ہے؟ وہ اپنی غذا کیسے حاصل کرتے ہیں؟ کیا وہ بھی سانس لیتے ہیں؟ کیسے؟ اس مدت کے دوران جس میں ہمارے سیارۂ زمین پر زندگی کا ارتقا ہوا، اس کا پتہ چلا گیا ہے کہ اسے خوب صورت اور احتیاط سے متوازن انداز میں کیسے انجام دیا جائے۔ آہ، لیکن وقت کیا ہوتا ہے؟ دیوار پر لگی یا کلائی پر بندھی گھڑی ہمیں وقت تو بتاتی ہے اور وہ کیسے گزرا ہے۔ ہم صبح اسکول جانے کے لیے تیار ہوتے ہیں اور رات کو سونے کے لیے، لیکن کیا آپ نے اس بارے میں سوچا ہے کہ ہم وقت کو کیسے ناپتے ہیں؟ اور کوئی واقعہ کتنی تیزی سے رونما ہوتا ہے؟',
        explanation:
          "ہم سیکھیں گے کہ ہمارا جسم اور پودے کیسے بڑھتے ہیں، اور 'وقت' کا اصلی مطلب کیا ہے۔",
      },
      {
        id: 'p10',
        text: 'بجلی کی گھڑیوں اور ڈیجیٹل گھڑیوں سے بہت پہلے ابتدائی انسان سورج کی روشنی میں اشیا کی پرچھائیوں کا مشاہدہ کرتے اور وقت بتانے کے لیے پرچھائیوں کی حالتوں سے کام لیتے تھے۔ روشنی اور پرچھائیاں کٹھ پتلیوں یا وقت بتانے کے لیے ہی مفید نہیں ہوتیں۔ فطری طور پر روشنی دیکھنے میں ہماری مدد کرتی ہے اور آج ہم نے روشنی پیدا کرنے کے بہت سے طریقے وضع کر لیے ہیں۔ تاکہ ہم کوئی کتاب رات کے وقت پڑھ سکیں، جب سورج نہ بھی نکلا ہو۔ لیکن زیادہ اہم بات یہ ہے کہ روشنی کی نوعیت کے بارے میں سوال پوچھنے سے اُس کائنات کی فہم جس میں ہم رہتے ہیں، زیادہ گہری ہو گئی ہے۔ اگرچہ ہم اس کے بارے میں آگے چل کر ہی جانیں گے۔ روشنی اور پرچھائیاں گھر پر ہمارے اردگرد کی اشیا تک ہی محدود نہیں ہیں۔',
        explanation:
          'اسمارٹ واچ سے بہت پہلے، لوگ وقت دیکھنے کے لیے دھوپ اور پرچھائی کا استعمال کرتے تھے! کائنات کو سمجھنے کے لیے روشنی بہت ضروری ہے۔',
      },
      {
        id: 'p11',
        text: 'زمین اور چاند بھی اپنا سایہ ڈال سکتے ہیں جس کے نتیجے میں چاند گرہن اور سورج گرہن کے دل کش واقعات رونما ہوتے ہیں اور یقیناً ہم دن اور رات بھی ہوتے ہوئے دیکھتے ہیں جن کا انحصار سورج سے حاصل ہونے والی روشنی پر ہے۔ یہ تمام باتیں سمجھنے کے لیے ہمیں یہ جاننے کی ضرورت ہے کہ زمین اپنے محور پر کیسے گھومتی ہے، چاند زمین کے گرد کیسے چکر لگاتا ہے اور زمین سورج کے چاروں طرف کیسے گردش کرتی ہے، اور ان حرکات کا ہمارے خوب صورت سیارے کی زندگی پر کیا اثر پڑتا ہے۔ اگرچہ ان باتوں کو سن کر آپ کا سر چکرا جائے گا، اس کے بارے میں سوچیے۔ کیا یہ حیرت کی بات نہیں کہ ہم انسان ایسی حیران کن دنیا پر تعجب کر سکتے ہیں؟',
        explanation:
          'خلا میں پرچھائیوں کی وجہ سے گرہن ہوتے ہیں۔ زمین کے گھومنے سے دن، رات اور موسم بدلتے ہیں۔',
      },
      {
        id: 'p12',
        text: 'آگے کے ابواب میں آپ آسان مشاہدات کریں گے، تجربات انجام دیں گے اور اُن موضوعات پر پوری گہرائی سے سوچیں گے جو احتیاط سے غور و فکر کا تقاضا کرتے ہیں۔ ہر باب آپ کے گزشتہ علم میں اضافہ کرتا ہے اور سوالات پوچھنے، تلاش و جستجو، براہِ راست تجربے کرنے اور ایک سائنس دان کی طرح سوچنے کی ترغیب دیتا ہے۔ جیسا کہ آپ دیکھیں گے کہ وہ تجربات بھی جو اس کی تصدیق کریں گے کہ آگے رونما ہونے والا واقعہ آپ کے سوچنے کے مطابق ہی ہے، شاید آپ کو بعض اضافی سوالات کی طرف لے جائیں جن کے لیے مزید تجربات اور سوالات کی ضرورت ہو۔',
        explanation: 'تجربہ کرنے کے لیے تیار ہو جائیں، خوب سارے سوالات پوچھیں اور ایک اصلی سائنسدان کی طرح سوچیں!',
      },
      {
        id: 'p13',
        text: '1.1 پُر لطف تلاش و جستجو!\nسرگرمی 1.1: جواب پر سوال کریں\nاسکول میں یا جانچوں کے دوران، آپ کو عموماً سوالات دیے جاتے ہیں اور آپ سے اُن کے جوابات تلاش کرنے کی توقع کی جاتی ہے۔ لیکن آئیے! اس عمل کو پلٹ دیں۔ ایک سائنس دان کی طرح سوچنے کے لیے دل چسپ سوالات پوچھنا بھی یکساں طور پر ضروری ہے۔ بڑے سائنس دان سوالوں کے صرف جواب ہی نہیں دیتے بلکہ وہ حیرت میں ڈالنے والے سوالات بھی پوچھتے ہیں۔ یاد رکھیں کہ پچھلے سال ہم نے کہا تھا، ’’عقل مند شخص ہونے کے لیے آپ کو لازماً سوال پوچھنے والا شخص ہونا چاہیے۔‘‘',
        explanation:
          "عام طور پر آپ سوالوں کے جواب دیتے ہیں، لیکن سائنسدانوں کو سوال پوچھنا پسند ہے۔ سمجھدار ہونے کا مطلب ہے 'کیوں؟' پوچھنا۔",
      },
      {
        id: 'p14',
        text: 'مندرجہ ذیل جوابات پر نظر ڈالیں۔ آپ کا کام پُر تجسّس، تخلیقی اور تفریحی سوال یا صورتِ حال لے کر آنا ہے جو آپ کو ان جوابات تک پہنچا سکے۔ سوالات کبھی بھی غلط نہیں ہوتے، اس لیے اپنے تخیل کو بے لگام چھوڑ دیں! چونکہ آپ اس طرح کی مشقوں سے بہت مانوس نہیں ہیں، ہاں آپ کی مدد کے لیے ایک مثال دی جا رہی ہے۔ فرض کریں کہ جواب تھا ’اسے بس آدھا کر دیں‘۔ یہ فقرہ کس بات کا جواب ہو سکتا ہے؟ ’یہ ہم کس طرح یقینی بنائیں کہ کیک کا مساوی حصہ ملے‘، ’میرا مضمون بہت لمبا ہے‘، تک کچھ بھی ہو سکتا ہے یا یہ کہ ’میں اسے لفافے میں اچھی طرح نہیں رکھ سکتا‘ یا یہ بھی کہ ’میں اپنے لمبے گانے پر رقص نہیں کر سکتی/سکتا‘، یہ ایک دوسرے سے بہت مختلف ہیں۔ تو آئیے! دیکھیں کہ آپ کس طرح کے تخلیقی سوالات پوچھ سکتے ہیں؟',
        explanation:
          'تخلیقی بنیں! میں آپ کو جواب دوں گا، اور آپ کا کام اس جواب کے لیے ایک مزیدار یا دلچسپ سوال بنانا ہے۔',
      },
      {
        id: 'p15',
        text: 'سوال: ________________________________________________؟\nجواب: بس تھوڑا سا دودھ ملائیے۔\n\nسوال: ________________________________________________؟\nجواب: کیونکہ بلی کے دانت ٹیڑھے تھے۔\n\nسوال: ________________________________________________؟\nجواب: گھبرائیے مت، میرا تولیہ میرے پاس ہے۔\n\nسوال: ________________________________________________؟\nجواب: 42\n\n(براہِ کرم ’32+10 کتنا ہوتا ہے؟‘ یہاں تک کہ ’زندگی، کائنات اور ہر چیز کا کیا جواب ہے؟‘ جیسے زیادہ دل چسپ اور غیر واضح سوالات پوچھیں۔)',
        explanation:
          'ان खाली جگہوں میں اپنی تخیل سے سب سے مزیدار اور تخلیقی سوالات بھرنے کی کوشش کریں!',
      },
    ],
  },
} as const;

type LangKey = keyof typeof chapterData;
type Direction = (typeof chapterData)[LangKey]['direction'];
type ChapterBlock = (typeof chapterData)[LangKey]['content'][number];

export default function App() {
  const [lang, setLang] = useState<LangKey>('en');
  const [currentPage, setCurrentPage] = useState(0);
  const [explanationMode, setExplanationMode] = useState(false);
  const [drawingMode, setDrawingMode] = useState(false);
  const [penColor, setPenColor] = useState('#1e40af');
  const [drawings, setDrawings] = useState<Record<string, string | null>>({});
  const [activeExplanation, setActiveExplanation] = useState<ChapterBlock | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [activeModal, setActiveModal] = useState<'video' | 'audio' | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const isDictatingRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const paragraphsPerPage = 3;
  const currentData = chapterData[lang];
  const totalPages = Math.ceil(currentData.content.length / paragraphsPerPage);
  const pageContent = currentData.content.slice(
    currentPage * paragraphsPerPage,
    (currentPage + 1) * paragraphsPerPage,
  );

  useEffect(() => {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsDictating(false);
    isDictatingRef.current = false;
    setCurrentPage(0);
    setActiveExplanation(null);
  }, [lang]);

  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsDictating(false);
    isDictatingRef.current = false;
    setActiveExplanation(null);
  }, [currentPage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();

      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;

      const dataUrl = drawings[`${lang}-${currentPage}`];
      if (dataUrl) {
        const img = new window.Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = dataUrl;
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const timeoutId = window.setTimeout(resizeCanvas, 50);
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [currentPage, lang, drawingMode, drawings]);

  const getCoordinates = (
    event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in event && event.touches.length > 0) {
      return {
        x: event.touches[0].clientX - rect.left,
        y: event.touches[0].clientY - rect.top,
      };
    }
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const startDrawing = (
    event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (!drawingMode || !canvasRef.current) return;
    const { x, y } = getCoordinates(event);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = penColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !drawingMode || !canvasRef.current) return;
    if ('cancelable' in event && event.cancelable) event.preventDefault();
    const { x, y } = getCoordinates(event);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || !drawingMode || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.closePath();
    setIsDrawing(false);
    setDrawings((prev) => ({
      ...prev,
      [`${lang}-${currentPage}`]: canvasRef.current?.toDataURL() ?? null,
    }));
  };

  const clearDrawing = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawings((prev) => ({ ...prev, [`${lang}-${currentPage}`]: null }));
  };

  const handleTextClick = (block: ChapterBlock) => {
    if (explanationMode && !drawingMode) {
      setActiveExplanation(block);
    }
  };

  const toggleDictation = () => {
    window.speechSynthesis.cancel();
    if (isDictating) {
      setIsDictating(false);
      isDictatingRef.current = false;
      return;
    }

    const paragraphs = pageContent
      .flatMap((contentBlock) => contentBlock.text.split('\n'))
      .filter((text) => text.trim().length > 0);

    if (paragraphs.length === 0) return;

    isDictatingRef.current = true;
    setIsDictating(true);
    let currentParagraphIndex = 0;

    const speakNext = () => {
      if (!isDictatingRef.current || currentParagraphIndex >= paragraphs.length) {
        setIsDictating(false);
        isDictatingRef.current = false;
        return;
      }

      const utterance = new SpeechSynthesisUtterance(paragraphs[currentParagraphIndex]);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;

      const voices = window.speechSynthesis.getVoices();
      let targetVoice: SpeechSynthesisVoice | undefined;

      if (lang === 'en') {
        targetVoice = voices.find(
          (voice) =>
            voice.lang.startsWith('en') &&
            (voice.name.includes('Female') ||
              voice.name.includes('Samantha') ||
              voice.name.includes('Google UK English Female') ||
              voice.name.includes('Google US English')),
        );
        utterance.lang = 'en-US';
      } else if (lang === 'hi') {
        targetVoice = voices.find(
          (voice) => voice.lang.startsWith('hi') && (voice.name.includes('Female') || voice.name.includes('Google हिन्दी')),
        );
        utterance.lang = 'hi-IN';
      } else if (lang === 'ur') {
        targetVoice = voices.find(
          (voice) => voice.lang.startsWith('ur') && (voice.name.includes('Female') || voice.name.includes('Google')),
        );
        if (!targetVoice) {
          targetVoice = voices.find((voice) => voice.lang.startsWith('ar') && voice.name.includes('Female'));
        }
        utterance.lang = 'ur-PK';
      }

      if (targetVoice) {
        utterance.voice = targetVoice;
      }

      utterance.onend = () => {
        if (isDictatingRef.current) {
          currentParagraphIndex += 1;
          speakNext();
        }
      };

      utterance.onerror = (errorEvent) => {
        if (errorEvent.error !== 'canceled' && errorEvent.error !== 'interrupted') {
          setIsDictating(false);
          isDictatingRef.current = false;
        }
      };

      window.setTimeout(() => {
        if (isDictatingRef.current) {
          window.speechSynthesis.speak(utterance);
        }
      }, 50);
    };

    speakNext();
  };

  const nextPage = () => {
    setCurrentPage((page) => (page < totalPages - 1 ? page + 1 : page));
  };

  const prevPage = () => {
    setCurrentPage((page) => (page > 0 ? page - 1 : page));
  };

  const currentDirection: Direction = currentData.direction;

  return (
    <div
      className={`min-h-screen desk-bg font-sans text-slate-800 p-4 md:p-8 flex flex-col items-center overflow-x-hidden ${
        drawingMode ? 'cursor-crosshair' : 'custom-pen-cursor'
      }`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @import url('https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap');

        .desk-bg {
          background-color: #61A4BC;
          background-image: repeating-linear-gradient(
            to right,
            #61A4BC,
            #61A4BC 40px,
            #5b9db5 40px,
            #5b9db5 80px
          );
        }

        .custom-pen-cursor {
          cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%231e3a8a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z'/%3E%3Cpath d='m15 5 4 4'/%3E%3C/svg%3E") 2 22, auto;
        }

        .page-lines {
          background-image: repeating-linear-gradient(transparent, transparent 39px, #cbd5e1 39px, #cbd5e1 40px);
          background-size: 100% 40px;
          background-position: 0 0;
        }

        .notes-font {
          font-family: 'Kalam', cursive;
        }

        @keyframes bounce-short {
          0% { transform: translateY(20px) rotate(-2deg); opacity: 0; }
          100% { transform: translateY(0) rotate(-2deg); opacity: 1; }
        }

        .animate-bounce-short {
          animation: bounce-short 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }

        @keyframes subtle-wobble {
          0% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
          100% { transform: rotate(-2deg); }
        }

        .animate-doodle {
          animation: subtle-wobble 4s ease-in-out infinite;
        }
      `,
        }}
      />

      <header className="max-w-5xl w-full bg-white/90 backdrop-blur-sm rounded-md p-4 shadow-md border-b-4 border-slate-300 mb-10 flex flex-col md:flex-row justify-between items-center gap-4 shrink-0 transform -rotate-1 z-30">
        <div className="flex items-center gap-3">
          <div className="bg-slate-800 text-white p-2 rounded-sm shadow-sm">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 uppercase tracking-widest">
              Grade 7 Science
            </h1>
          </div>
        </div>

        <div className="flex bg-slate-200 p-1 rounded-sm gap-1 shadow-inner">
          <button
            onClick={() => setLang('en')}
            className={`px-4 py-1.5 rounded-sm font-bold transition-all text-sm uppercase tracking-wide ${
              lang === 'en' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-600 hover:bg-white'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLang('hi')}
            className={`px-4 py-1.5 rounded-sm font-bold transition-all text-sm uppercase tracking-wide ${
              lang === 'hi' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-600 hover:bg-white'
            }`}
          >
            हिंदी
          </button>
          <button
            onClick={() => setLang('ur')}
            className={`px-4 py-1.5 rounded-sm font-bold transition-all text-sm uppercase tracking-wide ${
              lang === 'ur' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-600 hover:bg-white'
            }`}
          >
            اردو
          </button>
        </div>
      </header>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow items-start">
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-6 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 z-30 relative">
          <div className="bg-[#fef08a] border border-[#fde047] shadow-lg p-5 rounded-sm transform -rotate-2 min-w-[250px]">
            <h2 className="text-lg font-bold mb-4 text-slate-800 flex items-center gap-2 border-b-2 border-yellow-400 pb-2">
              <PlayCircle className="text-slate-700" size={20} /> Chapter Media
            </h2>
            <button
              onClick={() => setActiveModal('video')}
              className="w-full mb-3 bg-white/50 hover:bg-white border border-yellow-400 text-slate-800 font-bold py-2 px-4 rounded-sm shadow-sm transition-all flex items-center justify-between"
            >
              <span>Watch Video</span>
              <PlayCircle size={18} />
            </button>
            <button
              onClick={() => setActiveModal('audio')}
              className="w-full bg-white/50 hover:bg-white border border-yellow-400 text-slate-800 font-bold py-2 px-4 rounded-sm shadow-sm transition-all flex items-center justify-between"
            >
              <span>Listen</span>
              <Volume2 size={18} />
            </button>
          </div>

          <div className="bg-[#fbcfe8] border border-[#f9a8d4] shadow-lg p-5 rounded-sm transform rotate-1 min-w-[250px]">
            <h2 className="text-lg font-bold mb-4 text-slate-800 flex items-center gap-2 border-b-2 border-pink-400 pb-2">
              <Wand2 className="text-slate-700" size={20} /> Learning Tools
            </h2>

            <div
              className={`mb-3 p-3 rounded-sm border-2 transition-all cursor-pointer ${
                explanationMode ? 'bg-white border-pink-500 shadow-sm' : 'bg-white/50 border-pink-300 hover:bg-white'
              }`}
              onClick={() => {
                setExplanationMode(!explanationMode);
                if (!explanationMode) {
                  setDrawingMode(false);
                }
                setActiveExplanation(null);
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-800 text-sm">Magic Explainer</span>
                <div className={`w-10 h-5 rounded-full p-1 transition-colors ${explanationMode ? 'bg-pink-500' : 'bg-slate-300'}`}>
                  <div
                    className={`w-3 h-3 rounded-full bg-white transition-transform ${
                      explanationMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600">Click text to explain!</p>
            </div>

            <div
              className={`mb-3 p-3 rounded-sm border-2 transition-all cursor-pointer ${
                drawingMode ? 'bg-white border-pink-500 shadow-sm' : 'bg-white/50 border-pink-300 hover:bg-white'
              }`}
              onClick={() => {
                setDrawingMode(!drawingMode);
                if (!drawingMode) {
                  setExplanationMode(false);
                  setActiveExplanation(null);
                }
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-800 text-sm flex items-center gap-1">
                  <PenTool size={14} className={drawingMode ? 'text-pink-500' : 'text-slate-500'} />
                  Doodle Mode
                </span>
                <div className={`w-10 h-5 rounded-full p-1 transition-colors ${drawingMode ? 'bg-pink-500' : 'bg-slate-300'}`}>
                  <div
                    className={`w-3 h-3 rounded-full bg-white transition-transform ${
                      drawingMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600">Draw on the page!</p>

              {drawingMode && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-pink-200" onClick={(event) => event.stopPropagation()}>
                  {['#1e40af', '#ef4444', '#22c55e', '#a855f7', '#f59e0b'].map((color) => (
                    <button
                      key={color}
                      className={`w-6 h-6 rounded-full border-2 ${
                        penColor === color ? 'border-slate-800 scale-110 shadow-sm' : 'border-transparent opacity-80'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setPenColor(color)}
                      title="Select Color"
                    />
                  ))}
                  <button
                    onClick={clearDrawing}
                    className="ml-auto p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                    title="Clear Doodle"
                  >
                    <Eraser size={14} />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={toggleDictation}
              className={`w-full py-2 px-4 rounded-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                isDictating
                  ? 'bg-white border-pink-500 text-pink-600 shadow-sm'
                  : 'bg-white/50 border-pink-300 text-slate-800 hover:bg-white'
              }`}
            >
              <Mic size={18} />
              {isDictating ? 'Stop Dictating' : 'Read Page Aloud'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-9 flex flex-col w-full h-full relative" dir={currentDirection}>
          <div className="relative w-full bg-[#fdfdfd] rounded-b-xl rounded-t-sm shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] mt-4 flex flex-col min-h-[600px] page-lines">
            <div className="absolute -top-4 left-0 w-full flex justify-evenly px-4 z-20 pointer-events-none">
              {Array.from({ length: 24 }).map((_, index) => (
                <div
                  key={index}
                  className="w-4 md:w-5 h-10 border-[3px] md:border-4 border-slate-500/80 rounded-full shadow-md bg-gradient-to-b from-slate-200 to-slate-400"
                />
              ))}
            </div>

            <div className="pt-16 px-8 md:px-16 flex flex-col h-full relative z-10">
              <canvas
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full z-20 ${drawingMode ? 'pointer-events-auto touch-none' : 'pointer-events-none'}`}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b-2 border-red-400 pb-2 mb-6 gap-4 relative z-10">
                <div>
                  {currentPage === 0 ? (
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800 notes-font tracking-wide leading-tight">
                      {currentData.title}
                    </h1>
                  ) : (
                    <h1 className="text-2xl font-bold text-slate-500 notes-font leading-tight">
                      {currentData.title} (Continued...)
                    </h1>
                  )}
                </div>
                <span className="text-slate-500 font-medium notes-font text-lg md:text-xl whitespace-nowrap">
                  Date: __ / __ / 2026
                </span>
              </div>

              <div className="flex-grow space-y-8 pb-12 relative z-10">
                {pageContent.map((block, paragraphIndex) => {
                  const matchedDoodles = doodlePatterns.filter((pattern) => pattern.regex.test(block.text));

                  return (
                    <div key={block.id} className="relative group">
                      {!drawingMode &&
                        matchedDoodles.map((doodle, doodleIndex) => {
                          const isRightSide = (paragraphIndex + doodleIndex) % 2 === 0;
                          const positionClass = isRightSide
                            ? currentDirection === 'rtl'
                              ? '-left-6 md:-left-14'
                              : '-right-6 md:-right-14'
                            : currentDirection === 'rtl'
                              ? '-right-6 md:-right-14'
                              : '-left-6 md:-left-14';

                          return (
                            <div
                              key={doodleIndex}
                              className={`absolute ${positionClass} opacity-80 pointer-events-none animate-doodle mix-blend-multiply`}
                              style={{
                                animationDelay: `${doodleIndex * 0.5}s`,
                                top: `${doodleIndex * 35}px`,
                              }}
                            >
                              {doodle.icon}
                            </div>
                          );
                        })}

                      <p
                        onClick={() => handleTextClick(block)}
                        className={`text-xl lg:text-2xl text-blue-900 notes-font transition-all duration-300 whitespace-pre-wrap relative z-10 ${
                          explanationMode ? 'cursor-help hover:bg-yellow-200/40 rounded-sm px-2 -mx-2' : ''
                        } ${activeExplanation?.id === block.id ? 'bg-yellow-200/80 font-bold px-2 -mx-2 rounded-sm' : ''}`}
                        style={{ lineHeight: '40px' }}
                      >
                        {block.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="mt-6 bg-[#fde68a] rounded-sm p-3 shadow-md border-b-4 border-yellow-500 flex justify-between items-center w-full max-w-lg mx-auto relative z-30"
            dir={currentDirection}
          >
            <button
              onClick={currentDirection === 'rtl' ? nextPage : prevPage}
              disabled={currentDirection === 'rtl' ? currentPage === totalPages - 1 : currentPage === 0}
              className="flex items-center gap-1 px-4 py-2 bg-yellow-100 rounded-sm font-bold text-yellow-800 hover:bg-white disabled:opacity-40 transition-all shadow-sm border border-yellow-300 text-sm uppercase tracking-wide"
            >
              <ChevronLeft size={18} className={currentDirection === 'rtl' ? 'rotate-180' : ''} />
              {currentDirection === 'rtl' ? 'Next' : 'Prev'}
            </button>

            <div className="flex items-center gap-2">
              <div className="h-4 w-px bg-yellow-600 opacity-30" />
              <div className="h-2 w-px bg-yellow-600 opacity-30" />
              <span className="font-bold text-yellow-800 px-2 font-mono">
                {currentPage + 1} / {totalPages}
              </span>
              <div className="h-2 w-px bg-yellow-600 opacity-30" />
              <div className="h-4 w-px bg-yellow-600 opacity-30" />
            </div>

            <button
              onClick={currentDirection === 'rtl' ? prevPage : nextPage}
              disabled={currentDirection === 'rtl' ? currentPage === 0 : currentPage === totalPages - 1}
              className="flex items-center gap-1 px-4 py-2 bg-yellow-100 rounded-sm font-bold text-yellow-800 hover:bg-white disabled:opacity-40 transition-all shadow-sm border border-yellow-300 text-sm uppercase tracking-wide"
            >
              {currentDirection === 'rtl' ? 'Prev' : 'Next'}
              <ChevronRight size={18} className={currentDirection === 'rtl' ? 'rotate-180' : ''} />
            </button>
          </div>
        </div>
      </div>

      {activeExplanation && (
        <div className="fixed bottom-12 right-4 md:right-12 w-[90%] md:w-96 bg-[#fef08a] shadow-2xl p-5 border-2 border-yellow-400 z-50 animate-bounce-short transform -rotate-2">
          <button onClick={() => setActiveExplanation(null)} className="absolute top-2 right-2 text-yellow-700 hover:text-black">
            <X size={20} />
          </button>
          <div className="flex items-center gap-2 mb-2 border-b-2 border-yellow-500 pb-2">
            <Wand2 className="text-yellow-700" size={20} />
            <h3 className="font-bold text-lg text-slate-800 font-mono">Teacher&apos;s Note</h3>
          </div>
          <p className="text-slate-800 leading-relaxed font-medium text-xl notes-font mt-2">
            {activeExplanation.explanation}
          </p>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-white/50 backdrop-blur-sm shadow-sm transform rotate-3" />
        </div>
      )}

      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md w-full max-w-3xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-800 flex justify-between items-center border-b">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                {activeModal === 'video' ? <PlayCircle className="text-yellow-400" /> : <Volume2 className="text-pink-400" />}
                {activeModal === 'video' ? 'Video Player' : 'Audio Player'}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-300 hover:text-white bg-slate-700 rounded-sm p-1 shadow-sm">
                <X size={24} />
              </button>
            </div>
            <div className="p-12 flex flex-col items-center justify-center text-center bg-slate-100 min-h-[400px]">
              <div className="bg-slate-300 p-6 rounded-full mb-6 shadow-inner">
                <Info size={48} className="text-slate-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-4">Content Placeholder</h2>
              <p className="text-slate-600 max-w-md">
                Insert your generated {activeModal} media URL right here to play it for the students directly on their
                virtual desk!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
