// Content for the New design (?view=redesign) only. The original design keeps
// reading src/data/site.js, so nothing here changes it.

export const rdContact = {
  phones: [
    { display: '+91 99000 05594', href: 'tel:+919900005594' },
    { display: '+91 99003 35594', href: 'tel:+919900335594' },
  ],
  // Placeholder: replace with the confirmed company email before launch.
  email: 'hello@thanvibuilders.com',
  location: 'Kanakpura, Karnataka',
  mapUrl: 'https://maps.app.goo.gl/JPgVmQhHNWhh2gnt5?g_st=iw',
};

export const rdMission = [
  'Quality-driven construction.',
  'High standards of safety and workmanship.',
  'Modern practices and technologies.',
  'Lasting, transparent relationships.',
];

// The About film's final frame (the finished THANVI home), shown in the inset
// card in place of the original's V-frame material study.
export const rdFilmEndInset = {
  src: '/images/rd-film-end-900.webp',
  srcSet: '/images/rd-film-end-480.webp 480w, /images/rd-film-end-900.webp 900w, /images/rd-film-end-1344.webp 1344w',
  alt: 'The finished THANVI home at dusk, the closing frame of the construction film',
  label: 'FINAL FRAME / THE FINISHED HOME',
};

export const rdCoreValues = ['Integrity', 'Quality', 'Innovation', 'Commitment', 'Reliability', 'Excellence'];

export const rdServices = [
  {
    number: '01',
    title: 'Residential Construction',
    description:
      'Developing thoughtfully designed residential spaces with a focus on functionality, structural quality and comfortable living.',
    image: 'in-service-residential',
  },
  {
    number: '02',
    title: 'Commercial Construction',
    description:
      'Creating modern commercial spaces designed to support business operations, productivity and long-term value.',
    image: 'in-service-commercial',
  },
  {
    number: '03',
    title: 'Industrial Construction',
    description:
      'Delivering industrial construction solutions with an emphasis on structural performance, operational requirements and safety.',
    image: 'in-service-industrial',
  },
  {
    number: '04',
    title: 'Infrastructure Development',
    description:
      'Contributing to infrastructure development through systematic planning, engineering and construction execution.',
    image: 'in-service-infrastructure',
  },
  {
    number: '05',
    title: 'Turnkey Construction',
    description:
      'Managing construction requirements through an integrated approach, from initial planning to project completion.',
    image: 'in-service-turnkey',
  },
  {
    number: '06',
    title: 'Project Management',
    description:
      'Coordinating resources, timelines, quality and execution to ensure efficient project delivery.',
    image: 'in-service-management',
  },
];

export const rdWhyUs = [
  {
    number: '01',
    title: 'Quality First',
    body: 'Maintaining a strong focus on construction quality and workmanship.',
    image: 'in-why-quality',
    alt: 'Engineer inspecting a reinforcement mesh before the concrete pour',
  },
  {
    number: '02',
    title: 'Professional Execution',
    body: 'Following a structured approach to planning, coordination and execution.',
    image: 'in-why-execution',
    alt: 'Aerial view of an organised construction site with a tower crane',
  },
  {
    number: '03',
    title: 'Modern Approach',
    body: 'Adopting contemporary construction practices and evolving technologies.',
    image: 'in-why-modern',
    alt: 'Engineers reviewing a 3D building model across two screens',
  },
  {
    number: '04',
    title: 'Safety Standards',
    body: 'Prioritising safe working practices throughout project execution.',
    image: 'in-why-safety',
    alt: 'Worker in full protective gear: helmet, face shield, ear defenders and gloves',
  },
  {
    number: '05',
    title: 'Transparent Communication',
    body: 'Building professional relationships through clear communication and accountability.',
    image: 'in-why-communication',
    alt: 'Two site engineers in hard hats sharing a drawing and talking it through',
  },
  {
    number: '06',
    title: 'Long-Term Value',
    body: 'Focusing on durability, functionality and lasting value in every development.',
    image: 'in-why-value',
    alt: 'Finished private villa with a pool near Bengaluru, Karnataka',
  },
];

export const rdProcess = [
  {
    number: '01',
    title: 'Understanding the Vision',
    body: "Understanding the client's requirements, objectives and project expectations.",
    image: 'in-process-vision',
    alt: 'Team meeting around a table to discuss project requirements',
  },
  {
    number: '02',
    title: 'Planning & Design',
    body: 'Developing project plans, design concepts and execution strategies.',
    image: 'in-process-planning',
    alt: 'Architect drafting plans with a pencil and scale',
  },
  {
    number: '03',
    title: 'Construction & Execution',
    body: 'Implementing planned activities with a focus on quality, coordination and safety.',
    image: 'in-process-construction',
    alt: 'Building rising under scaffolding in Ahmedabad',
  },
  {
    number: '04',
    title: 'Quality Assurance',
    body: 'Reviewing workmanship and project standards throughout execution.',
    image: 'in-process-quality',
    alt: 'Surveyor checking levels with a dumpy level',
  },
  {
    number: '05',
    title: 'Project Handover',
    body: 'Working towards a smooth and professional project completion and handover.',
    image: 'in-process-handover',
    alt: 'House keys handed over at the entrance of a finished home',
  },
];

// India photography for the project index cards, keyed by project id. The
// original design keeps its own images for these projects.
export const rdWorkProjects = [
  {
    id: 'atrium-one',
    title: 'Atrium One',
    categoryLabel: 'Commercial',
    code: 'CS—02',
    image: 'in-work-commercial',
    alt: 'Glass-fronted commercial office building against a clear sky',
  },
  {
    id: 'courtyard-villa',
    title: 'The Courtyard Villa',
    categoryLabel: 'Luxury Villas',
    code: 'CS—03',
    image: 'in-work-villa',
    alt: 'Tiled-roof villas around a pool courtyard in Sakleshpur, Karnataka',
  },
  {
    id: 'terraces-at-nine',
    title: 'Terraces at Nine',
    categoryLabel: 'Apartments',
    code: 'CS—04',
    image: 'in-work-apartments',
    alt: 'Apartment towers with stacked terraces at sunset',
  },
  {
    id: 'civic-line',
    title: 'The Civic Line',
    categoryLabel: 'Infrastructure',
    code: 'CS—05',
    image: 'in-work-infrastructure',
    alt: 'Elevated metro line and station seen from above',
  },
];
