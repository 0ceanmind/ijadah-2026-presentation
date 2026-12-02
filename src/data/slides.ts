import type { L } from '../i18n'
import type { Net, Slide } from './types'

export const meta = {
  title: {
    ar: 'عرض الإنجازات والشواهد الداعمة لنظام إجادة 2026',
    en: 'Achievements and Supporting Evidence for the 2026 Ijadah System',
  },
  preparedBy: { ar: 'إعداد: المهندسة هند علي العمراني', en: 'Prepared by: Engineer Hind Ali Al-Omrani' },
  department: {
    ar: 'قسم هندسة الإلكترونيات، الكلية المهنية بشناص',
    en: 'Electronics Engineering Department, Shinas Vocational College',
  },
} satisfies Record<string, L>

export const netNames: Record<Net, L> = {
  1: { ar: 'الهدف الأول', en: 'Goal One' },
  2: { ar: 'الهدف الثاني', en: 'Goal Two' },
  3: { ar: 'الهدف الثالث', en: 'Goal Three' },
  4: { ar: 'الإنجازات الإدارية والإضافية', en: 'Administrative and additional achievements' },
}

export const netShort: Record<Net, L> = {
  1: { ar: 'عرض مشاريع الطلبة', en: 'Student projects exhibition' },
  2: { ar: 'جودة تدريس المقررات', en: 'Teaching quality' },
  3: { ar: 'نظام جرد المخزن', en: 'Store inventory system' },
  4: { ar: 'مهام إدارية وإضافية', en: 'Administrative and additional work' },
}

export const slides: Slide[] = [
  { type: 'cover', id: 'cover' },
  { type: 'map', id: 'board' },

  /* ---------------- Goal 1 (pptx slide 1) ---------------- */
  {
    type: 'goal',
    id: 'goal-1',
    net: 1,
    code: 'U1',
    title: {
      ar: 'الهدف الأول: تنفيذ عرض مشاريع الطلبة خلال العام الأكاديمي المعتمد',
      en: 'Goal One: Delivering the student projects exhibition during the approved academic year',
    },
    classification: {
      ar: 'تصنيف الهدف: هدف يساهم في تحقيق الخطة السنوية.',
      en: 'Goal classification: A goal contributing to the annual plan.',
    },
    items: [
      {
        ar: 'تقديم الدعم الفني والإرشاد للطلبة في اختيار وتطوير أفكار مشاريع التخرج بما يتناسب مع تخصص هندسة الإلكترونيات.',
        en: 'Providing technical support and guidance to students in choosing and developing graduation project ideas that fit the Electronics Engineering specialization.',
      },
      {
        ar: 'مساندة الطلبة في تحديد المكونات والأدوات الإلكترونية اللازمة لتنفيذ مشاريعهم وتسهيل إجراءات طلبها.',
        en: 'Supporting students in identifying the electronic components and tools needed to build their projects, and facilitating the ordering process.',
      },
      {
        ar: 'مرافقة الطلبة في زيارة تعليمية ميدانية إلى مستشفى جامعة السلطان قابوس ، لدعم مشاريعهم وربط المعرفة النظرية بالتطبيقات العملية.',
        en: 'Accompanying students on an educational field visit to Sultan Qaboos University Hospital, to support their projects and link theoretical knowledge to practical applications.',
      },
      {
        ar: 'المشاركة في تقييم مشاريع التخرج للطلبة من الناحيتين الفنية والتطبيقية.',
        en: "Taking part in evaluating students' graduation projects from both the technical and the applied perspective.",
      },
      {
        ar: 'الإسهام في تحقيق إنجاز متميز تمثل في فوز مشروع الطالبات في المعرض الهندسي، من خلال تقديم الدعم والإشراف على المشروع.',
        en: "Contributing to an outstanding achievement: the female students' project winning at the Engineering Exhibition, through support and supervision of the project.",
      },
    ],
    evidence: { 2: 'goal-1-components', 3: 'goal-1-visit', 5: 'goal-1-visit' },
  },

  /* pptx slide 2 */
  {
    type: 'evidence',
    id: 'goal-1-visit',
    net: 1,
    code: 'TP1',
    probes: [
      {
        achievement: 3,
        label: {
          ar: 'شاهد على الإنجاز رقم 3:الزيارة الميدانية',
          en: 'Evidence for achievement no. 3: The field visit',
        },
        text: {
          ar: 'مرافقة الطلبة في زيارة ميدانية إلى مستشفى الجامعة لدراسة آلية عمل عضلات الفك، بهدف دعم مشروع تخرجهم وتعزيز فهمهم للجوانب الطبية والتطبيقية المرتبطة بالمشروع.',
          en: 'Accompanying students on a field visit to the University Hospital to study how the jaw muscles work, to support their graduation project and deepen their understanding of its medical and applied aspects.',
        },
        date: { ar: 'التاريخ :14/6/2026', en: 'Date: 14/6/2026' },
        media: [
          {
            kind: 'video',
            id: 'v-visit',
            file: 'field-visit',
            w: 512,
            h: 910,
            duration: 45.5,
            alt: { ar: 'مقطع مرئي من الزيارة الميدانية لمستشفى الجامعة', en: 'Video from the field visit to the University Hospital' },
          },
        ],
      },
      {
        achievement: 5,
        label: {
          ar: 'شاهد على الإنجاز رقم 5 :الفوز في معرض الإبداع الهندسي.',
          en: 'Evidence for achievement no. 5: Winning at the Engineering Creativity Exhibition.',
        },
        text: {
          ar: 'فوز طلبة تخصص هندسة الإلكترونيات بالمركز الأول وجائزة أفضل فكرة في معرض الإبداع الهندسي، ضمن فعاليات اليوم المفتوح بالكلية المهنية بشناص.',
          en: 'Electronics Engineering students won first place and the Best Idea award at the Engineering Creativity Exhibition, part of the Open Day events at Shinas Vocational College.',
        },
        date: { ar: 'التاريخ : 16/6/2026.', en: 'Date: 16/6/2026.' },
        media: [
          {
            kind: 'image',
            id: 'i-plaques',
            file: 'image2',
            w: 1206,
            h: 1332,
            alt: {
              ar: 'درعا المركز الأول وأفضل فكرة في معرض الإبداع الهندسي',
              en: 'First place and Best Idea plaques from the Engineering Creativity Exhibition',
            },
          },
        ],
      },
      {
        achievement: 5,
        label: {
          ar: 'شاهد على الإنجاز رقم 5 : الفوز في معرض المشاريع الطلابية INNOVOEX 2025..',
          en: 'Evidence for achievement no. 5: Winning at the INNOVOEX 2025 student projects exhibition..',
        },
        text: {
          ar: 'حصول طالبات تخصص هندسة الإلكترونيات على المركز الأول في معرض المشاريع الطلابية (INNOVOEX 2025)، ضمن فئة الذكاء الاصطناعي وإنترنت الأشياء',
          en: 'Female Electronics Engineering students won first place at the student projects exhibition (INNOVOEX 2025), in the Artificial Intelligence and Internet of Things category',
        },
        date: { ar: 'التاريخ:2/12/205', en: 'Date: 2/12/205' },
        media: [
          {
            kind: 'image',
            id: 'i-innovoex',
            file: 'image3',
            w: 1206,
            h: 1567,
            alt: {
              ar: 'إعلان الكلية بتهنئة الطالبات الفائزات في معرض INNOVOEX 2025',
              en: "The college's announcement congratulating the winning students at INNOVOEX 2025",
            },
          },
        ],
      },
    ],
  },

  /* pptx slide 3 */
  {
    type: 'evidence',
    id: 'goal-1-components',
    net: 1,
    code: 'TP2',
    probes: [
      {
        achievement: 2,
        label: {
          ar: 'شاهد على الإنجاز رقم2 : مساندة الطلبة في اختيار المكونات الإلكترونية المناسبة لمشاريعهم وتسهيل إجراءات طلبها.',
          en: 'Evidence for achievement no. 2: Supporting students in choosing suitable electronic components for their projects and facilitating the ordering process.',
        },
        text: {
          ar: 'تقديم الدعم الفني واللوجستي للطلبة من خلال تحديد المكونات الإلكترونية المناسبة لمشاريعهم، والبحث عنها وطلبها من المتاجر الإلكترونية، بما يسهم في توفير الوقت والجهد وتسهيل تنفيذ المشاريع الطلابية.',
          en: 'Providing technical and logistical support to students by identifying suitable electronic components for their projects, sourcing them and ordering them from online stores, saving time and effort and making student projects easier to carry out.',
        },
        media: [
          {
            kind: 'image',
            id: 'i-order-1',
            file: 'image4',
            w: 1206,
            h: 1703,
            alt: { ar: 'طلب مكونات إلكترونية لمشاريع الطلبة (1)', en: 'Electronic components order for student projects (1)' },
          },
          {
            kind: 'image',
            id: 'i-order-2',
            file: 'image5',
            w: 1206,
            h: 1957,
            alt: { ar: 'طلب مكونات إلكترونية لمشاريع الطلبة (2)', en: 'Electronic components order for student projects (2)' },
          },
        ],
      },
    ],
  },

  /* ---------------- Goal 2 (pptx slide 4) ---------------- */
  {
    type: 'goal',
    id: 'goal-2',
    net: 2,
    code: 'U2',
    title: {
      ar: 'الهدف الثاني: تحسين جودة تدريس مقررات الإلكترونيات الأساسية وأساسيات الإلكترونيات الرقمية والكمبيوتر الشخصي',
      en: 'Goal Two: Improving the quality of teaching the Basic Electronics, Fundamentals of Digital Electronics and Personal Computer courses',
    },
    classification: {
      ar: 'تصنيف الهدف: هدف يساهم في تحقيق المهام والاختصاصات الوظيفية.',
      en: 'Goal classification: A goal contributing to fulfilling job duties and responsibilities.',
    },
    items: [
      {
        ar: 'تنفيذ الخطة الدراسية للمقررات المسندة وفق الخطة الأكاديمية المعتمدة، بما يسهم في تحقيق مخرجات التعلم المستهدفة.',
        en: 'Delivering the study plan for the assigned courses according to the approved academic plan, contributing to the targeted learning outcomes.',
      },
      {
        ar: 'تطوير البيئة التدريبية داخل الورشة بما يعزز جودة التدريب العملي ويرفع كفاءة العملية التعليمية.',
        en: 'Developing the training environment in the workshop to strengthen the quality of practical training and raise the efficiency of the learning process.',
      },
      {
        ar: 'تدريب الموظفة بألاجر اليومي( حور المزروعي ) ونقل المعرفة والخبرات الفنية إليها بما يدعم تطوير كفاءتها المهنية.',
        en: 'Training the daily-wage employee (Hour Al Mazrouei) and transferring technical knowledge and expertise to her, supporting the development of her professional competence.',
      },
      {
        ar: 'المساهمة في إعداد وتنظيم جداول الاختبارات العملية للمهندسين داخل الورش بما يضمن حسن سير العملية التدريبية.',
        en: "Contributing to preparing and organising the engineers' practical exam schedules in the workshops, ensuring the training process runs smoothly.",
      },
      {
        ar: 'تنفيذ أنشطة تعريفية بتخصص هندسة الإلكترونيات لطلبة البرنامج التأسيسي، بهدف تعزيز وعيهم بطبيعة التخصص ومجالاته التطبيقية.',
        en: 'Running introductory activities about the Electronics Engineering specialization for Foundation Program students, to raise their awareness of the field and its applications.',
      },
      {
        ar: 'المساهمة في خدمة المجتمع من خلال الأنشطة والمبادرات التعليمية والتدريبية المرتبطة بمجال التخصص.',
        en: 'Contributing to community service through educational and training activities and initiatives related to the specialization.',
      },
    ],
    evidence: { 1: 'goal-2-materials', 2: 'goal-2-logisim', 4: 'goal-2-exams', 5: 'goal-2-orientation', 6: 'goal-2-community' },
  },

  /* pptx slide 5 */
  {
    type: 'evidence',
    id: 'goal-2-materials',
    net: 2,
    code: 'TP3',
    heading: {
      ar: 'شواهد على الإنجاز رقم 1 : إعداد وتطوير المحتوى التدريبي والملخصات التعليمية للمقررات التخصصية وفق خطة تنفيذ المقرر (Delivery Plan).',
      en: 'Evidence for achievement no. 1: Preparing and developing training content and learning summaries for specialised courses according to the course Delivery Plan.',
    },
    probes: [
      {
        achievement: 1,
        label: { ar: 'الملخصات التعليمية', en: 'Learning summaries' },
        text: {
          ar: 'إعداد وتطوير ملخصات تعليمية للمقررات التخصصية، بهدف تبسيط المحتوى العلمي وتسهيل عملية الشرح للمدربين والفهم والمراجعة للطلبة، بما يسهم في رفع جودة العملية التدريبية وتحسين مخرجات التعلم.',
          en: 'Preparing and developing learning summaries for specialised courses, to simplify the scientific content, make explanation easier for trainers and understanding and revision easier for students, raising the quality of training and improving learning outcomes.',
        },
        media: [
          {
            kind: 'material',
            id: 'm-jfet',
            material: 'jfet',
            title: { ar: 'ملخص ترانزستور تأثير المجال JFET', en: 'JFET summary sheet' },
            subtitle: { ar: 'مستند Word أعيد بناؤه تفاعليا', en: 'Word document, rebuilt as an interactive sheet' },
          },
        ],
      },
      {
        achievement: 1,
        label: { ar: 'المحتوى التدريبي والعروض التقديمية', en: 'Training content and presentations' },
        text: {
          ar: 'إعداد وتطوير المحتوى التدريبي والعروض التقديمية للمقررات التخصصية من الصفر، نظرًا لعدم توفر مواد تعليمية جاهزة، وذلك بالاستناد إلى خطة تنفيذ المقرر (Delivery Plan) ومراعاة الأدوات والمكونات الإلكترونية المتوفرة في مخزن القسم',
          en: 'Preparing and developing training content and presentations for specialised courses from scratch, since no ready-made teaching materials were available, based on the course Delivery Plan and taking into account the tools and electronic components available in the department store',
        },
        media: [
          {
            kind: 'material',
            id: 'm-memory',
            material: 'memory',
            title: { ar: 'عرض ذاكرة الحاسوب', en: 'Computer Memory deck' },
            subtitle: { ar: 'عرض PowerPoint أعيد بناؤه تفاعليا', en: 'PowerPoint deck, rebuilt as an interactive presentation' },
          },
        ],
      },
    ],
  },

  /* pptx slide 6 */
  {
    type: 'evidence',
    id: 'goal-2-logisim',
    net: 2,
    code: 'TP4',
    probes: [
      {
        achievement: 2,
        label: {
          ar: 'الإنجاز رقم (2): تطوير البيئة التدريبية داخل الورشة بما يعزز جودة التدريب العملي ويرفع كفاءة العملية التعليمية.',
          en: 'Achievement no. (2): Developing the training environment in the workshop to strengthen the quality of practical training and raise the efficiency of the learning process.',
        },
        text: {
          ar: 'البحث عن برامج ومنصات إلكترونية متخصصة في محاكاة الدوائر الإلكترونية والمنطقية، ومشاركتها مع زملاء القسم للاستفادة منها في تصميم الدوائر واختبارها دون الحاجة إلى التوصيل الفعلي للمكونات الإلكترونية، بما يسهم في تطوير أساليب التدريب العملي وتعزيز جاهزية القسم لاستمرارية التدريب في حال التحول إلى التعليم عن بُعد، ومن أمثلة هذه البرامج منصة (Logisim).',
          en: 'Searching for software and online platforms specialised in simulating electronic and logic circuits, and sharing them with department colleagues so circuits can be designed and tested without physically wiring the components. This develops practical training methods and keeps the department ready to continue training if it moves to distance learning. One example is the Logisim platform.',
        },
        link: { href: 'https://logisim.app/', text: 'Logisim.app: Use classic Logisim directly in your browser.' },
        media: [
          {
            kind: 'image',
            id: 'i-logisim-mail',
            file: 'image8',
            w: 521,
            h: 345,
            alt: { ar: 'بريد مشاركة منصة Logisim مع زملاء القسم', en: 'Email sharing the Logisim platform with department colleagues' },
          },
          {
            kind: 'material',
            id: 'm-logisim',
            material: 'logisim',
            title: { ar: 'محاكاة الدائرة المنطقية', en: 'Logic circuit simulation' },
            subtitle: { ar: 'الدائرة خطوة بخطوة مع منصة Logisim الحية', en: 'The circuit step by step, with live Logisim' },
          },
        ],
      },
    ],
  },

  /* pptx slide 7 */
  {
    type: 'evidence',
    id: 'goal-2-exams',
    net: 2,
    code: 'TP5',
    probes: [
      {
        achievement: 4,
        label: {
          ar: 'شاهد على الإنجاز رقم (4): إعداد وتنظيم جداول الاختبارات العملية داخل الورشة.',
          en: 'Evidence for achievement no. (4): Preparing and organising practical exam schedules in the workshop.',
        },
        text: {
          ar: 'المساهمة في إعداد وتنظيم جداول الاختبارات العملية للمقررات التخصصية ومشاركتها مع زملاء القسم، بما يضمن حسن سير الاختبارات وتنظيم استخدام الورشة وتنسيق العمل بين المدربين.',
          en: 'Contributing to preparing and organising practical exam schedules for specialised courses and sharing them with department colleagues, ensuring exams run smoothly, organising workshop use and coordinating work between trainers.',
        },
        media: [
          {
            kind: 'image',
            id: 'i-exam-mail',
            file: 'image10',
            w: 565,
            h: 206,
            alt: { ar: 'بريد مشاركة جدول الاختبار العملي', en: 'Email sharing the practical exam timetable' },
          },
          {
            kind: 'image',
            id: 'i-exam-table',
            file: 'image11',
            w: 413,
            h: 526,
            alt: { ar: 'جدول الاختبار العملي لمقرر الدوائر الرقمية', en: 'Practical exam timetable for the digital circuits course' },
          },
        ],
      },
    ],
  },

  /* pptx slide 8 */
  {
    type: 'evidence',
    id: 'goal-2-orientation',
    net: 2,
    code: 'TP6',
    probes: [
      {
        achievement: 5,
        label: {
          ar: 'شاهد على الإنجاز رقم (5): تنفيذ الأنشطة التعريفية بتخصص هندسة الإلكترونيات.',
          en: 'Evidence for achievement no. (5): Running introductory activities about the Electronics Engineering specialization.',
        },
        text: {
          ar: 'المشاركة في استقبال الطلبة الجدد ضمن فعاليات الأسبوع التعريفي، وتعريفهم بتخصص هندسة الإلكترونيات ومجالاته التطبيقية، والأجهزة والمعدات المستخدمة داخل الورشة، بهدف تعزيز وعيهم بطبيعة التخصص وتهيئتهم للبيئة التدريبية.',
          en: 'Taking part in welcoming new students during Orientation Week, introducing them to the Electronics Engineering specialization and its applications, and to the devices and equipment used in the workshop, to raise their awareness of the field and prepare them for the training environment.',
        },
        media: [
          {
            kind: 'image',
            id: 'i-orientation',
            file: 'image12',
            w: 1206,
            h: 1920,
            alt: { ar: 'منشور الكلية عن الأسبوع التعريفي في ورشة الإلكترونيات', en: "The college's post about Orientation Week in the electronics workshop" },
          },
        ],
      },
    ],
  },

  /* pptx slide 9 */
  {
    type: 'evidence',
    id: 'goal-2-community',
    net: 2,
    code: 'TP7',
    probes: [
      {
        achievement: 6,
        label: {
          ar: 'شاهد على الإنجاز رقم (6): المساهمة في خدمة المجتمع المحلي من خلال الأنشطة والبرامج التدريبية.',
          en: 'Evidence for achievement no. (6): Contributing to serving the local community through training activities and programmes.',
        },
        text: {
          ar: 'إعداد وتقديم ورشة تدريبية بعنوان «أساسيات الإلكترونيات» ضمن برامج خدمة المجتمع المحلي، بهدف تزويد المشاركين بالمعارف والمهارات الأساسية في مجال الإلكترونيات، وتعريفهم بالمكونات الإلكترونية وآلية استخدامها عمليًا، بما يسهم في نشر المعرفة التقنية وتعزيز دور الكلية في خدمة المجتمع.',
          en: 'Preparing and delivering a training workshop titled "Basics of Electronics" as part of the local community service programmes, to give participants foundational knowledge and skills in electronics and introduce them to electronic components and how to use them in practice, spreading technical knowledge and strengthening the college\'s role in serving the community.',
        },
        media: [
          {
            kind: 'video',
            id: 'v-community',
            file: 'community-workshop',
            w: 512,
            h: 910,
            duration: 43.9,
            alt: { ar: 'مقطع مرئي من ورشة أساسيات الإلكترونيات', en: 'Video from the Basics of Electronics workshop' },
          },
          {
            kind: 'image',
            id: 'i-community',
            file: 'image13',
            w: 1206,
            h: 2063,
            alt: { ar: 'منشور الكلية عن ورشة أساسيات الإلكترونيات', en: "The college's post about the Basics of Electronics workshop" },
          },
        ],
      },
    ],
  },

  /* ---------------- Goal 3 (pptx slide 10) ---------------- */
  {
    type: 'goal',
    id: 'goal-3',
    net: 3,
    code: 'U3',
    title: {
      ar: 'الهدف الثالث: تطوير وتطبيق نظام منظم لجرد مخزن قسم هندسة الإلكترونيات',
      en: 'Goal Three: Developing and applying an organised inventory system for the Electronics Engineering department store',
    },
    classification: {
      ar: 'تصنيف الهدف: هدف يساهم في تطوير وتحسين العمل.',
      en: 'Goal classification: A goal contributing to developing and improving work.',
    },
    items: [
      {
        ar: 'تنفيذ أعمال الجرد الدوري لمخزن قسم هندسة الإلكترونيات في نهاية كل فصل دراسي، بما يعزز دقة متابعة الأجهزة والأدوات والمكونات الإلكترونية.',
        en: 'Carrying out a periodic inventory of the Electronics Engineering department store at the end of each semester, improving the accuracy of tracking devices, tools and electronic components.',
      },
      {
        ar: 'إعداد تصور تطويري لإعادة تنظيم الورشة واستثمار المساحات المتاحة بما يتناسب مع احتياجات العملية التدريبية.',
        en: 'Preparing a development concept for reorganising the workshop and making use of the available space to suit the needs of the training process.',
      },
      {
        ar: 'إعادة تنظيم وترتيب الورشة بما يسهم في رفع جاهزيتها وتحسين كفاءة استخدام المرافق والأدوات التدريبية.',
        en: 'Reorganising and arranging the workshop, raising its readiness and improving the efficient use of training facilities and tools.',
      },
      {
        ar: 'تصميم وإعداد بطاقات تعريفية للأدوات والمعدات داخل المخزن لتسهيل الوصول إليها وتعزيز استدامة تنظيمها.',
        en: 'Designing and preparing identification cards for the tools and equipment in the store, making them easier to find and keeping them organised over time.',
      },
      {
        ar: 'المساهمة في حصر وإعداد قوائم الأدوات والأجهزة والمعدات اللازمة لتحويل مختبر الفيزياء إلى ورشة تدريبية متخصصة في هندسة الإلكترونيات، بما يتوافق مع متطلبات العملية التدريبية ويسهم في رفع جاهزية الورشة وتحقيق الاستفادة المثلى من الموارد المتاحة.',
        en: 'Contributing to surveying and listing the tools, devices and equipment needed to convert the physics laboratory into a training workshop specialised in electronics engineering, in line with training requirements, raising the workshop\'s readiness and making the best use of available resources.',
      },
      {
        ar: 'الإشراف على أعمال نقل الأدوات والمعدات وتنظيم مختبر الفيزياء بما يسهم في رفع جاهزيته للاستخدام.',
        en: 'Supervising the transfer of tools and equipment and organising the physics laboratory, raising its readiness for use.',
      },
      {
        ar: 'مساندة رئيس القسم في تنظيم وتوزيع مستلزمات الأمن والسلامة المهنية على الطلبة، بما يعزز الالتزام بمتطلبات السلامة داخل الورش التدريبية.',
        en: 'Supporting the head of department in organising and distributing occupational health and safety supplies to students, strengthening compliance with safety requirements in the training workshops.',
      },
    ],
    evidence: { 2: 'goal-3-before', 3: 'goal-3-proposal' },
  },

  /* pptx slide 11 */
  {
    type: 'evidence',
    id: 'goal-3-proposal',
    net: 3,
    code: 'TP8',
    probes: [
      {
        achievement: 3,
        label: {
          ar: 'شواهد على الإنجاز رقم (3): إعداد ورفع تصور مقترح لتنظيم وتوسعة ورشة الإلكترونيات.',
          en: 'Evidence for achievement no. (3): Preparing and submitting a proposed concept for organising and expanding the electronics workshop.',
        },
        text: {
          ar: 'إعداد تصور مقترح لتطوير وإعادة تنظيم ورشة الإلكترونيات بالتعاون مع مهندسي القسم، يتضمن تخصيص غرفة لمشاريع الطلبة، وتوسعة القاعة التدريبية، وإعادة توزيع الأجهزة والطاولات والخزائن، ورفعه إلى رئيس القسم عبر البريد الإلكتروني الرسمي لدراسته واعتماده، بما يسهم في الاستغلال الأمثل للمساحات المتاحة وتحسين البيئة التدريبية وتوفير بيئة مناسبة لتنفيذ المشاريع الطلابية.',
          en: "Preparing a proposed concept for developing and reorganising the electronics workshop together with the department's engineers. It includes a dedicated room for student projects, an expanded training hall, and a redistribution of devices, tables and cabinets. It was submitted to the head of department by official email for review and approval, to make the best use of the available space, improve the training environment and provide a suitable setting for student projects.",
        },
        media: [
          {
            kind: 'image',
            id: 'i-proposal-mail',
            file: 'image16',
            w: 433,
            h: 208,
            alt: { ar: 'بريد رفع التصور المقترح إلى رئيس القسم', en: 'Email submitting the proposal to the head of department' },
          },
          {
            kind: 'image',
            id: 'i-proposal-text',
            file: 'image15',
            w: 1344,
            h: 480,
            alt: { ar: 'نص التصور المقترح لتنظيم وتوسعة ورشة الإلكترونيات', en: 'Text of the proposal for organising and expanding the electronics workshop' },
          },
        ],
      },
    ],
  },

  /* pptx slide 12 */
  {
    type: 'evidence',
    id: 'goal-3-before',
    net: 3,
    code: 'TP9',
    heading: { ar: 'قبل إعادة التنظيم والتطوير', en: 'Before reorganisation and development' },
    probes: [
      {
        achievement: 2,
        label: {
          ar: 'شواهد على الإنجاز رقم (2): تطوير وإعادة تنظيم البيئة التدريبية داخل ورشة الإلكترونيات.',
          en: 'Evidence for achievement no. (2): Developing and reorganising the training environment in the electronics workshop.',
        },
        text: {
          ar: 'صور توثّق الوضع السابق لورشة الإلكترونيات قبل إعادة تنظيمها وتوزيع الأثاث والمعدات، بهدف توضيح الوضع القائم قبل تنفيذ أعمال التطوير وتحسين استغلال المساحات ورفع كفاءة البيئة التدريبية.',
          en: 'Photos documenting the previous state of the electronics workshop before its furniture and equipment were reorganised, showing the existing situation before development work to improve the use of space and raise the efficiency of the training environment.',
        },
        media: [
          {
            kind: 'image',
            id: 'i-before-1',
            file: 'image17',
            w: 1206,
            h: 2018,
            alt: { ar: 'ورشة الإلكترونيات قبل إعادة التنظيم (1)', en: 'The electronics workshop before reorganisation (1)' },
          },
          {
            kind: 'image',
            id: 'i-before-2',
            file: 'image18',
            w: 1206,
            h: 1615,
            alt: { ar: 'ورشة الإلكترونيات قبل إعادة التنظيم (2)', en: 'The electronics workshop before reorganisation (2)' },
          },
          {
            kind: 'video',
            id: 'v-before',
            file: 'workshop-before',
            w: 512,
            h: 910,
            duration: 5.9,
            alt: { ar: 'جولة مصورة في الورشة قبل إعادة التنظيم', en: 'A short walk through the workshop before reorganisation' },
          },
        ],
      },
    ],
  },

  /* ---------------- Administrative (pptx slide 13) ---------------- */
  {
    type: 'goal',
    id: 'admin',
    net: 4,
    code: 'U4',
    title: { ar: 'الإنجازات الإدارية والإضافية', en: 'Administrative and additional achievements' },
    items: [
      {
        ar: 'تمثيل رئيس القسم في الاجتماعات الإدارية والأكاديمية خلال فترة عدم تواجده بالكلية، بما يضمن استمرارية التنسيق ومتابعة أعمال القسم.',
        en: 'Representing the head of department in administrative and academic meetings during his absence from the college, ensuring continued coordination and follow-up of department work.',
      },
      {
        ar: 'القيام بالمهام الإدارية والتنظيمية المسندة من رئيس القسم خلال فترة عدم تواجده، بما يسهم في ضمان استمرارية العمل وتحقيق متطلبات القسم.',
        en: 'Carrying out the administrative and organisational tasks assigned by the head of department during his absence, ensuring work continues and department requirements are met.',
      },
      {
        ar: 'المشاركة في إجراء المقابلات الشخصية للمرشحين للعمل بنظام الأجر اليومي، والمساهمة في تقييم مدى ملاءمتهم لمتطلبات العمل.',
        en: 'Taking part in interviewing candidates for daily-wage work, and helping assess how well they suit the job requirements.',
      },
    ],
    evidence: {},
  },

  { type: 'closing', id: 'closing' },
]

export const slideIndex = (id: string) => slides.findIndex((s) => s.id === id)

/** Number of presenter steps inside a slide (step 0 is the resting state). */
export function stepCount(s: Slide): number {
  switch (s.type) {
    case 'cover':
      return 1
    case 'map':
      return 5
    case 'goal':
      return s.items.length + 1
    case 'evidence':
      return s.probes.length === 1 ? 1 + Math.min(s.probes[0].media.length, 3) : s.probes.length + 1
    case 'closing':
      return 2
  }
}
