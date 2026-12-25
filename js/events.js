/* What HFMG has done. Edit this file to add an event, a number or photos.
   Photos: put the files in img/events/ and list them, for example
   photos: [{ src: 'img/events/obele-1.jpg', alt: 'Boys holding their notebooks' }]
   The first photo is the big one. The rest go in the strip under the story.
   Use pictures of boys only when a parent, guardian or the school has agreed. */
window.HFMG_IMPACT = {
  year: 2026,
  // "n" draws that many pairs of glasses. "show" is what people read.
  reach: [
    { key: 'boys', n: 180, show: '180+', text: 'boys mentored at Build Him Early' },
    { key: 'men', n: 100, show: '100+', text: 'people screened at Man Enough to Check' },
    { key: 'circle', n: 50, show: '50', text: 'boys and men at the March Bros\u2019 Circle' }
  ],
  volunteers: 62,
  events: [
    {
      key: 'circle', name: 'Bros\u2019 Circle, March edition', date: '2026-03-07', place: 'Online, on Zoom',
      story: [
        'A virtual session on LinkedIn and personal branding. Coach Praise, a career consultant and LinkedIn strategist, showed the guys how to build a strong profile and a name people remember.',
        'Michael Adekunle, Director of the HFMG Opportunity Hub, hosted. Bros\u2019 Circle holds every month.'
      ],
      facts: [['Who came', '50 boys and men']],
      art: { type: 'call', title: 'The Visibility Blueprint', sub: 'Mastering LinkedIn and building a powerful personal brand' },
      photos: []
    },
    {
      key: 'boys', name: 'Build Him Early', date: '2026-05-22', place: 'Obele Community High School, Lagos',
      story: [
        'For the International Day of the Boy Child, our volunteers went into the school and mentored the boys on growth and leadership, education and career, personal hygiene, sexual health awareness, and respect for girls and women.',
        'Every boy went home with a Build Him Early notebook and an HFMG booklet, after biscuits and drinks.'
      ],
      facts: [['Who came', '180+ boys'], ['Volunteers', 'About 12'], ['Host school', 'Obele Community High School']],
      art: { type: 'book', title: 'Your dreams are valid.', sub: 'The message of the day' },
      credit: 'Photos by Richard Adeoti',
      photos: [
        { src: 'img/events/obele-talk.webp', alt: 'An HFMG volunteer with a microphone talks to boys in green uniforms, seen from behind' },
        { src: 'img/events/obele-books.webp', alt: 'Build Him Early notebooks and HFMG booklets' },
        { src: 'img/events/obele-volunteers.webp', alt: 'Twelve HFMG volunteers standing together in the classroom' },
        { src: 'img/events/obele-treats.webp', alt: 'Notebooks and booklets on packs of drinks and cartons of biscuits' }
      ]
    },
    {
      key: 'men', name: 'Man Enough to Check', date: '2026-11-14', place: 'Fadeyi, Lagos',
      story: [
        'We led a health walk through the streets of Fadeyi to talk about men\u2019s health and prostate cancer, then opened a free screening festival. People also got a meal and souvenirs.',
        'About a dozen people found out they had raised blood pressure, and were counselled or referred for follow-up.'
      ],
      facts: [['Screened', 'Over 100 people'], ['Volunteers', '50']],
      art: { type: 'tests', title: 'Free checks on the day', list: ['PSA', 'Blood pressure', 'Blood sugar', 'BMI', 'Hepatitis', 'Malaria', 'Full blood count'] },
      photos: [
        { src: 'img/events/fadeyi-placards.webp', alt: 'Two volunteers hold placards: Healthy men get checked, and A check up today, a future tomorrow' },
        { src: 'img/events/fadeyi-team.webp', alt: 'Eleven volunteers in Man Enough to Check, BLASTS and Wevo shirts on a street in Fadeyi' },
        { src: 'img/events/fadeyi-check.webp', alt: 'Gloved hands prepare a man\u2019s hand for a blood test' },
        { src: 'img/events/fadeyi-table.webp', alt: 'Four smiling volunteers at a screening table' },
        { src: 'img/events/fadeyi-wevo.webp', alt: 'Three Wevo volunteers hold health placards' },
        { src: 'img/events/fadeyi-sugar.webp', alt: 'A hand holds a blood sugar meter' }
      ]
    }
  ],
  partners: [
    ['Vital\u00e9 Health', 'Food and souvenirs'],
    ['KB Klub', 'PSA test kits and supplies'],
    ['White Cell Foundation', 'Full blood count testing'],
    ['AMSUL', 'Volunteers'],
    ['Wevo', 'Volunteers']
  ]
};
