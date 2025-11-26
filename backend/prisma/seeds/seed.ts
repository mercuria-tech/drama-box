import { PrismaClient } from '../../src/generated/prisma';

const prisma = new PrismaClient();

const seriesData = [
  {
    title: {
      fa: 'عشق و انتقام',
      tr: 'Aşk ve İntikam',
      ar: 'حب وانتقام',
      en: 'Love and Revenge',
    },
    description: {
      fa: 'داستان عاشقانه ای پر از پیچیدگی و انتقام',
      tr: 'Karmaşık ve intikam dolu bir aşk hikayesi',
      ar: 'قصة حب مليئة بالتعقيد والانتقام',
      en: 'A love story full of complexity and revenge',
    },
    genre: 'Romance',
    productionCountry: 'IR',
    totalEpisodes: 20,
    isFeatured: true,
  },
  {
    title: {
      fa: 'شب های تهران',
      tr: 'Tahran Geceleri',
      ar: 'ليالي طهران',
      en: 'Tehran Nights',
    },
    description: {
      fa: 'ماجراجویی در شب های پایتخت',
      tr: 'Başkentin gecelerinde macera',
      ar: 'مغامرة في ليالي العاصمة',
      en: 'Adventure in the capital nights',
    },
    genre: 'Drama',
    productionCountry: 'IR',
    totalEpisodes: 15,
    isFeatured: true,
  },
  {
    title: {
      fa: 'راز خانواده',
      tr: 'Aile Sırrı',
      ar: 'سر العائلة',
      en: 'Family Secret',
    },
    description: {
      fa: 'رازهای پنهان یک خانواده ثروتمند',
      tr: 'Zengin bir ailenin gizli sırları',
      ar: 'أسرار عائلة ثرية مخفية',
      en: 'Hidden secrets of a wealthy family',
    },
    genre: 'Thriller',
    productionCountry: 'TR',
    totalEpisodes: 25,
    isFeatured: false,
  },
  {
    title: {
      fa: 'عروس استانبول',
      tr: 'İstanbul Gelin',
      ar: 'عروس إسطنبول',
      en: 'Istanbul Bride',
    },
    description: {
      fa: 'داستان عاشقانه در شهر زیبای استانبول',
      tr: 'Güzel İstanbul şehrinde bir aşk hikayesi',
      ar: 'قصة حب في مدينة إسطنبول الجميلة',
      en: 'A love story in beautiful Istanbul',
    },
    genre: 'Romance',
    productionCountry: 'TR',
    totalEpisodes: 18,
    isFeatured: true,
  },
  {
    title: {
      fa: 'أميرة القصر',
      tr: 'Saray Prensesi',
      ar: 'أميرة القصر',
      en: 'Palace Princess',
    },
    description: {
      fa: 'قصة أميرة في قصر قديم',
      tr: 'Eski bir sarayda bir prenses hikayesi',
      ar: 'قصة أميرة في قصر قديم',
      en: 'A princess story in an old palace',
    },
    genre: 'Historical',
    productionCountry: 'SA',
    totalEpisodes: 30,
    isFeatured: true,
  },
  {
    title: {
      fa: 'حب في القاهرة',
      tr: 'Kahire\'de Aşk',
      ar: 'حب في القاهرة',
      en: 'Love in Cairo',
    },
    description: {
      fa: 'رومانس در شهر تاریخی قاهره',
      tr: 'Tarihi Kahire şehrinde romantizm',
      ar: 'رومانسية في مدينة القاهرة التاريخية',
      en: 'Romance in historic Cairo',
    },
    genre: 'Romance',
    productionCountry: 'EG',
    totalEpisodes: 22,
    isFeatured: false,
  },
  {
    title: {
      fa: 'انتقام',
      tr: 'İntikam',
      ar: 'انتقام',
      en: 'Revenge',
    },
    description: {
      fa: 'داستان انتقام و عدالت',
      tr: 'İntikam ve adalet hikayesi',
      ar: 'قصة انتقام وعدالة',
      en: 'A story of revenge and justice',
    },
    genre: 'Action',
    productionCountry: 'IR',
    totalEpisodes: 16,
    isFeatured: false,
  },
  {
    title: {
      fa: 'عشق ممنوع',
      tr: 'Yasak Aşk',
      ar: 'حب محظور',
      en: 'Forbidden Love',
    },
    description: {
      fa: 'عشقی که نباید اتفاق بیفتد',
      tr: 'Olmaması gereken bir aşk',
      ar: 'حب لا يجب أن يحدث',
      en: 'A love that should not happen',
    },
    genre: 'Romance',
    productionCountry: 'TR',
    totalEpisodes: 20,
    isFeatured: true,
  },
  {
    title: {
      fa: 'شاهزاده و گدا',
      tr: 'Prens ve Dilenci',
      ar: 'الأمير والمتسول',
      en: 'Prince and Beggar',
    },
    description: {
      fa: 'تبادل هویت بین شاهزاده و گدا',
      tr: 'Prens ve dilenci arasında kimlik değişimi',
      ar: 'تبادل الهوية بين الأمير والمتسول',
      en: 'Identity swap between prince and beggar',
    },
    genre: 'Comedy',
    productionCountry: 'AE',
    totalEpisodes: 12,
    isFeatured: false,
  },
  {
    title: {
      fa: 'رازهای پنهان',
      tr: 'Gizli Sırlar',
      ar: 'أسرار مخفية',
      en: 'Hidden Secrets',
    },
    description: {
      fa: 'کشف رازهای خانوادگی',
      tr: 'Aile sırlarının keşfi',
      ar: 'اكتشاف الأسرار العائلية',
      en: 'Discovery of family secrets',
    },
    genre: 'Mystery',
    productionCountry: 'IR',
    totalEpisodes: 24,
    isFeatured: true,
  },
  {
    title: {
      fa: 'عشق در زمان جنگ',
      tr: 'Savaş Zamanında Aşk',
      ar: 'حب في زمن الحرب',
      en: 'Love in War Time',
    },
    description: {
      fa: 'داستان عاشقانه در دوران جنگ',
      tr: 'Savaş zamanında bir aşk hikayesi',
      ar: 'قصة حب في زمن الحرب',
      en: 'A love story during war time',
    },
    genre: 'Drama',
    productionCountry: 'TR',
    totalEpisodes: 28,
    isFeatured: false,
  },
  {
    title: {
      fa: 'ملکه زیبایی',
      tr: 'Güzellik Kraliçesi',
      ar: 'ملكة الجمال',
      en: 'Beauty Queen',
    },
    description: {
      fa: 'سفر یک دختر به سوی تاج ملکه زیبایی',
      tr: 'Bir kızın güzellik kraliçesi tacına yolculuğu',
      ar: 'رحلة فتاة نحو تاج ملكة الجمال',
      en: 'A girl\'s journey to the beauty queen crown',
    },
    genre: 'Drama',
    productionCountry: 'SA',
    totalEpisodes: 14,
    isFeatured: false,
  },
  {
    title: {
      fa: 'دختر نابغه',
      tr: 'Dahi Kız',
      ar: 'الفتاة العبقرية',
      en: 'Genius Girl',
    },
    description: {
      fa: 'داستان دختری با استعداد فوق العاده',
      tr: 'Olağanüstü yetenekli bir kızın hikayesi',
      ar: 'قصة فتاة بموهبة استثنائية',
      en: 'Story of an extraordinarily talented girl',
    },
    genre: 'Drama',
    productionCountry: 'EG',
    totalEpisodes: 19,
    isFeatured: true,
  },
  {
    title: {
      fa: 'عشق و ثروت',
      tr: 'Aşk ve Servet',
      ar: 'حب وثروة',
      en: 'Love and Wealth',
    },
    description: {
      fa: 'انتخاب بین عشق و پول',
      tr: 'Aşk ve para arasında seçim',
      ar: 'الاختيار بين الحب والمال',
      en: 'Choice between love and money',
    },
    genre: 'Romance',
    productionCountry: 'IR',
    totalEpisodes: 17,
    isFeatured: false,
  },
  {
    title: {
      fa: 'شبکه دروغ',
      tr: 'Yalan Ağı',
      ar: 'شبكة الكذب',
      en: 'Web of Lies',
    },
    description: {
      fa: 'شبکه پیچیده از دروغ و فریب',
      tr: 'Yalan ve aldatmaca karmaşık ağı',
      ar: 'شبكة معقدة من الأكاذيب والخداع',
      en: 'Complex web of lies and deception',
    },
    genre: 'Thriller',
    productionCountry: 'TR',
    totalEpisodes: 21,
    isFeatured: true,
  },
  {
    title: {
      fa: 'امپراتور عشق',
      tr: 'Aşk İmparatoru',
      ar: 'إمبراطور الحب',
      en: 'Emperor of Love',
    },
    description: {
      fa: 'قدرت عشق برتر از همه',
      tr: 'Aşkın gücü her şeyden üstün',
      ar: 'قوة الحب فوق كل شيء',
      en: 'Power of love above all',
    },
    genre: 'Romance',
    productionCountry: 'SA',
    totalEpisodes: 26,
    isFeatured: false,
  },
  {
    title: {
      fa: 'راه فرار',
      tr: 'Kaçış Yolu',
      ar: 'طريق الهروب',
      en: 'Escape Route',
    },
    description: {
      fa: 'جستجوی راه فرار از مشکلات',
      tr: 'Sorunlardan kaçış yolu arayışı',
      ar: 'البحث عن طريق للهروب من المشاكل',
      en: 'Search for escape route from problems',
    },
    genre: 'Action',
    productionCountry: 'AE',
    totalEpisodes: 13,
    isFeatured: false,
  },
  {
    title: {
      fa: 'قلب شکسته',
      tr: 'Kırık Kalp',
      ar: 'قلب مكسور',
      en: 'Broken Heart',
    },
    description: {
      fa: 'سفر التیام قلب شکسته',
      tr: 'Kırık bir kalbin iyileşme yolculuğu',
      ar: 'رحلة شفاء القلب المكسور',
      en: 'Journey of healing a broken heart',
    },
    genre: 'Drama',
    productionCountry: 'EG',
    totalEpisodes: 23,
    isFeatured: true,
  },
  {
    title: {
      fa: 'طلسم عشق',
      tr: 'Aşk Büyüsü',
      ar: 'سحر الحب',
      en: 'Love Spell',
    },
    description: {
      fa: 'طلسمی که همه چیز را تغییر می‌دهد',
      tr: 'Her şeyi değiştiren bir büyü',
      ar: 'تعويذة تغير كل شيء',
      en: 'A spell that changes everything',
    },
    genre: 'Fantasy',
    productionCountry: 'IR',
    totalEpisodes: 16,
    isFeatured: false,
  },
  {
    title: {
      fa: 'پادشاه و ملکه',
      tr: 'Kral ve Kraliçe',
      ar: 'الملك والملكة',
      en: 'King and Queen',
    },
    description: {
      fa: 'داستان قدرت و عشق در دربار',
      tr: 'Sarayda güç ve aşk hikayesi',
      ar: 'قصة القوة والحب في البلاط',
      en: 'Story of power and love in the court',
    },
    genre: 'Historical',
    productionCountry: 'SA',
    totalEpisodes: 32,
    isFeatured: true,
  },
];

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.watchHistory.deleteMany();
  await prisma.unlockedEpisode.deleteMany();
  await prisma.userFavorite.deleteMany();
  await prisma.episodeTranslation.deleteMany();
  await prisma.episode.deleteMany();
  await prisma.seriesTranslation.deleteMany();
  await prisma.series.deleteMany();

  // Create series with translations and episodes
  for (const seriesInfo of seriesData) {
    const series = await prisma.series.create({
      data: {
        thumbnailUrl: `https://example.com/thumbnails/${seriesInfo.title.en.toLowerCase().replace(/\s+/g, '-')}.jpg`,
        productionCountry: seriesInfo.productionCountry,
        totalEpisodes: seriesInfo.totalEpisodes,
        isFeatured: seriesInfo.isFeatured,
        views: Math.floor(Math.random() * 10000),
        translations: {
          create: [
            {
              language: 'fa',
              title: seriesInfo.title.fa,
              description: seriesInfo.description.fa,
              genre: seriesInfo.genre,
            },
            {
              language: 'tr',
              title: seriesInfo.title.tr,
              description: seriesInfo.description.tr,
              genre: seriesInfo.genre,
            },
            {
              language: 'ar',
              title: seriesInfo.title.ar,
              description: seriesInfo.description.ar,
              genre: seriesInfo.genre,
            },
            {
              language: 'en',
              title: seriesInfo.title.en,
              description: seriesInfo.description.en,
              genre: seriesInfo.genre,
            },
          ],
        },
        episodes: {
          create: Array.from({ length: seriesInfo.totalEpisodes }, (_, i) => ({
            episodeNumber: i + 1,
            videoUrl: `https://example.com/videos/${seriesInfo.title.en.toLowerCase().replace(/\s+/g, '-')}-ep${i + 1}.mp4`,
            durationSecs: 600 + Math.floor(Math.random() * 300), // 10-15 minutes
            coinCost: i === 0 ? 0 : 30, // First episode free
            isFree: i === 0,
            views: Math.floor(Math.random() * 5000),
            translations: {
              create: [
                {
                  language: 'fa',
                  title: `قسمت ${i + 1}`,
                },
                {
                  language: 'tr',
                  title: `Bölüm ${i + 1}`,
                },
                {
                  language: 'ar',
                  title: `الحلقة ${i + 1}`,
                },
                {
                  language: 'en',
                  title: `Episode ${i + 1}`,
                },
              ],
            },
          })),
        },
      },
    });

    console.log(`✅ Created series: ${seriesInfo.title.en} (${seriesInfo.totalEpisodes} episodes)`);
  }

  console.log(`\n✨ Seed completed! Created ${seriesData.length} series with ${seriesData.reduce((sum, s) => sum + s.totalEpisodes, 0)} episodes total.`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

