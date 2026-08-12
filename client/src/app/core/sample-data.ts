import { CvData, CvDirection, newId } from './models';

export function sampleData(dir: CvDirection): CvData {
  return dir === 'rtl' ? sampleAr() : sampleEn();
}

function sampleAr(): CvData {
  return {
    personal: {
      fullName: 'أحمد محمد عبدالرحمن',
      jobTitle: 'مطور ويب Full-Stack',
      email: 'ahmed.mohamed@example.com',
      phone: '+20 100 123 4567',
      location: 'القاهرة، مصر',
      website: 'ahmed-dev.com',
      linkedin: 'linkedin.com/in/ahmed-mohamed',
      github: 'github.com/ahmed-dev',
      photo: '',
      summary:
        'مطور ويب بخبرة 5 سنوات في بناء تطبيقات ويب متكاملة باستخدام Angular و Node.js. شغوف بكتابة كود نظيف وقابل للصيانة، وقدت فرق تطوير صغيرة وسلّمت أكثر من 15 مشروعًا ناجحًا لعملاء في مصر والخليج.',
    },
    experience: [
      {
        id: newId(),
        jobTitle: 'مطور برمجيات أول',
        company: 'شركة تك سوليوشنز',
        location: 'القاهرة',
        start: '2022-03',
        end: '',
        current: true,
        description:
          'قيادة فريق من 4 مطورين لبناء منصة تجارة إلكترونية تخدم +50 ألف مستخدم شهريًا\nتحسين سرعة تحميل الصفحات بنسبة 40% عن طريق تحسين الاستعلامات والتخزين المؤقت\nبناء نظام دفع إلكتروني متكامل مع بوابات الدفع المحلية',
      },
      {
        id: newId(),
        jobTitle: 'مطور ويب',
        company: 'ستارت أب هَب',
        location: 'الجيزة',
        start: '2020-01',
        end: '2022-02',
        current: false,
        description:
          'تطوير واجهات مستخدم تفاعلية باستخدام Angular لأكثر من 8 مشاريع\nبناء REST APIs باستخدام Node.js و Express مع قواعد بيانات SQL',
      },
    ],
    education: [
      {
        id: newId(),
        degree: 'بكالوريوس حاسبات ومعلومات',
        school: 'جامعة القاهرة',
        location: 'القاهرة',
        start: '2015-09',
        end: '2019-06',
        description: 'تقدير عام: جيد جدًا مع مرتبة الشرف',
      },
    ],
    skills: [
      { id: newId(), name: 'JavaScript / TypeScript', level: 5 },
      { id: newId(), name: 'Angular', level: 5 },
      { id: newId(), name: 'Node.js / Express', level: 4 },
      { id: newId(), name: 'SQL / MongoDB', level: 4 },
      { id: newId(), name: 'Git / CI-CD', level: 4 },
      { id: newId(), name: 'Docker', level: 3 },
    ],
    languages: [
      { id: newId(), name: 'العربية', level: 'اللغة الأم' },
      { id: newId(), name: 'الإنجليزية', level: 'بطلاقة' },
    ],
    certifications: [
      {
        id: newId(),
        name: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: '2023-08',
      },
    ],
    projects: [
      {
        id: newId(),
        name: 'منصة إدارة مطاعم',
        link: 'github.com/ahmed-dev/restaurant-app',
        description: 'نظام متكامل لإدارة الطلبات والمخزون لسلسلة مطاعم، مبني بـ Angular و Node.js',
      },
    ],
  };
}

function sampleEn(): CvData {
  return {
    personal: {
      fullName: 'Ahmed Mohamed Abdelrahman',
      jobTitle: 'Full-Stack Web Developer',
      email: 'ahmed.mohamed@example.com',
      phone: '+20 100 123 4567',
      location: 'Cairo, Egypt',
      website: 'ahmed-dev.com',
      linkedin: 'linkedin.com/in/ahmed-mohamed',
      github: 'github.com/ahmed-dev',
      photo: '',
      summary:
        'Full-stack developer with 5 years of experience building web applications with Angular and Node.js. Passionate about clean, maintainable code. Led small dev teams and delivered 15+ successful projects for clients across Egypt and the Gulf.',
    },
    experience: [
      {
        id: newId(),
        jobTitle: 'Senior Software Developer',
        company: 'Tech Solutions Co.',
        location: 'Cairo',
        start: '2022-03',
        end: '',
        current: true,
        description:
          'Lead a team of 4 developers building an e-commerce platform serving 50k+ monthly users\nImproved page load speed by 40% through query optimization and caching\nBuilt a payment system integrated with local payment gateways',
      },
      {
        id: newId(),
        jobTitle: 'Web Developer',
        company: 'Startup Hub',
        location: 'Giza',
        start: '2020-01',
        end: '2022-02',
        current: false,
        description:
          'Developed interactive UIs with Angular for 8+ projects\nBuilt REST APIs with Node.js and Express backed by SQL databases',
      },
    ],
    education: [
      {
        id: newId(),
        degree: 'B.Sc. Computer Science',
        school: 'Cairo University',
        location: 'Cairo',
        start: '2015-09',
        end: '2019-06',
        description: 'Graduated with honors (Very Good)',
      },
    ],
    skills: [
      { id: newId(), name: 'JavaScript / TypeScript', level: 5 },
      { id: newId(), name: 'Angular', level: 5 },
      { id: newId(), name: 'Node.js / Express', level: 4 },
      { id: newId(), name: 'SQL / MongoDB', level: 4 },
      { id: newId(), name: 'Git / CI-CD', level: 4 },
      { id: newId(), name: 'Docker', level: 3 },
    ],
    languages: [
      { id: newId(), name: 'Arabic', level: 'Native' },
      { id: newId(), name: 'English', level: 'Fluent' },
    ],
    certifications: [
      {
        id: newId(),
        name: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: '2023-08',
      },
    ],
    projects: [
      {
        id: newId(),
        name: 'Restaurant Management Platform',
        link: 'github.com/ahmed-dev/restaurant-app',
        description:
          'Full order & inventory management system for a restaurant chain, built with Angular and Node.js',
      },
    ],
  };
}
