/**
 * Customer feedback and achievements - from "CUSTOMER FEEDBACK OR
 * ACHIEVEMENT.pdf", the first verbatim collection of client quotes the site
 * has had. Spans every core department (RPT, PPF, RPL, EV), the Exhibition
 * Centre, and the Incubation Centre.
 */

export type TestimonialCategory =
  | '3D Printing & RPT'
  | 'Testing Labs'
  | 'Prototyping'
  | 'Incubation'
  | 'Exhibition Centre'
  | 'Academic & CSR'
  | 'Machine Shop'
  | 'Partnership'

export interface Testimonial {
  quote: string
  name: string
  role?: string
  company: string
  category: TestimonialCategory
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'You have consistently delivered exceptional services in 3D printing and related technologies. Timely execution and professional support make you a dependable partner.',
    name: 'Deepmani Sahu',
    company: 'Crompton Greaves Consumer Electrical Ltd.',
    category: '3D Printing & RPT',
  },
  {
    quote:
      'I am thoroughly impressed with Auto Cluster’s 3D printing services. They delivered the 3D protos quickly and in good quality, which is fantastic for our prototyping needs.',
    name: 'Vishal Rananaware',
    company: 'Johnson Controls (India) Private Limited',
    category: '3D Printing & RPT',
  },
  {
    quote:
      'I have been associated with Auto Cluster for the past 2 years, and I am very satisfied with their 3D printing service. They give full support if there is any issue after delivery.',
    name: 'Bageshri Mahajan',
    company: 'iScan Solutions',
    category: '3D Printing & RPT',
  },
  {
    quote:
      'Many thanks for providing Rubber Testing and witnessing of our defence supplies. We always received great support and in-time testing reports with accurate results.',
    name: 'Anant Deshpande',
    role: 'Managing Director',
    company: 'S. D. Chemicals (Rubber Company)',
    category: 'Testing Labs',
  },
  {
    quote:
      'Special thanks to the Polymer testing team: we were able to complete Process Validation in EPS & EPP foam moulding, mainly tensile and shear testing of our products.',
    name: 'Deepak B. Bhalerao',
    company: 'K.K. Nag Private Limited',
    category: 'Testing Labs',
  },
  {
    quote:
      'Sincere appreciation to the entire team for the smooth and efficient completion of our DSC testing. Professionalism and commitment played a vital role in the project’s success.',
    name: 'Ashish Pawar',
    company: 'Emerson, Appleton Group',
    category: 'Testing Labs',
  },
  {
    quote:
      'Our association is almost half a decade old. Auto Cluster has been solid support in all our developmental work, always ahead of times in equipping with the latest technologies.',
    name: 'Muralidhar',
    company: 'SRG Technologies',
    category: 'Partnership',
  },
  {
    quote: 'The machine shop provides great service with quick support and helpful technical solutions. Their team is responsive, efficient, and always ready to assist.',
    name: 'Mr. Golande',
    company: 'Go EV Electric',
    category: 'Machine Shop',
  },
  {
    quote:
      'We have engaged with Auto Cluster’s facilities for numerous years, and their advanced equipment and technical expertise have considerably enhanced our testing operations.',
    name: 'Sandeep Borde',
    company: 'Dyna K Automotive Stamping Pvt. Ltd.',
    category: 'Testing Labs',
  },
  {
    quote:
      'Partnering with Auto Cluster has proven invaluable: state-of-the-art facilities for prototype development and testing, equipped with cutting-edge technology that empowers innovation.',
    name: 'Jitendra Badhe',
    company: 'Sandeep Technologies Pvt. Ltd.',
    category: 'Prototyping',
  },
  {
    quote: 'The Auto Cluster team delivered an outstanding and value-driven prototype service, meeting our expectations efficiently and professionally.',
    name: 'Mahindra Two-Wheeler',
    company: 'Mahindra Two-Wheeler',
    category: 'Prototyping',
  },
  {
    quote: 'The team provided a high-quality prototype within a remarkably short lead time, showcasing their efficiency and technical expertise.',
    name: 'Aminish Technologies',
    company: 'Aminish Technologies',
    category: 'Prototyping',
  },
  {
    quote: 'The support we received was excellent. They are reliable solution providers who assisted us effectively in our critical development.',
    name: 'Mascotek Scientific Pvt. Ltd.',
    company: 'Mascotek Scientific Pvt. Ltd.',
    category: 'Partnership',
  },
  {
    quote:
      'Auto Cluster has been instrumental in supporting several of our key initiatives and academic endeavours, from nominating UDAAN competition judges to MBA student placements and internships.',
    name: 'Dr. Abhay Kulkarni',
    role: 'Director, IICMR; Secretary, CMF College of Physiotherapy',
    company: 'IICMR',
    category: 'Academic & CSR',
  },
  {
    quote:
      'We recently joined the incubation program. This collaboration will play a crucial role in accelerating our modular EV mechanization solution and strengthening our growth journey.',
    name: 'Jaydip B. Shelke',
    company: 'Inthink Technologies',
    category: 'Incubation',
  },
  {
    quote: 'Truly grateful to Auto Cluster for believing in my idea and selecting me for incubation. The jury round was filled with learning, encouragement and inspiration.',
    name: 'Jaykumar Vishnu Choudhary',
    company: 'RADARSNIPERS (OPC) Pvt. Ltd.',
    category: 'Incubation',
  },
  {
    quote:
      'The incubation centre provides not only space but a panel of mentors from diverse backgrounds: webinars and in-person guidance help founders from company formation through fund-raising.',
    name: 'Sathish Pathak',
    company: 'Samiep Technology Innovations Pvt. Ltd.',
    category: 'Incubation',
  },
  {
    quote: 'Tooling Expo Pune: the Exhibition Hall space is quite large, and being located in the centre of the city, the response from visitors is pretty good.',
    name: 'NTTF Alumni Association',
    company: 'Pune Chapter',
    category: 'Exhibition Centre',
  },
  {
    quote: 'Metal Forming & Fastener Expo: our first time exhibiting here, and we got an abundance of response from visitors.',
    name: 'Future Market Event',
    company: 'Future Market Event',
    category: 'Exhibition Centre',
  },
  {
    quote: 'Electronics For You Expo: staff is pretty co-operative, complaints are resolved on time, and the premises were cleaned and maintained very well.',
    name: 'EFY Enterprises Pvt. Ltd.',
    company: 'EFY Enterprises Pvt. Ltd.',
    category: 'Exhibition Centre',
  },
  {
    quote: 'For the past several years we have worked with you on various testing requirements. Your professionalism and expertise have made our collaboration a success.',
    name: 'Sunil Rane',
    company: 'Jotun India Private Limited, Pune',
    category: 'Testing Labs',
  },
  {
    quote: 'We have been associated with you for many years on various testing requirements. We are happy to report that your support has been outstanding.',
    name: 'Shekhar Shetty',
    company: 'Chemische Global Pvt. Ltd.',
    category: 'Testing Labs',
  },
  {
    quote: 'Excellent team and good support for timely testing of polymer parts. We are looking forward to availing your services again.',
    name: 'Viresh Katkar',
    company: 'Belrise Industries Ltd., Pune',
    category: 'Testing Labs',
  },
  {
    quote: 'Delivery schedule, workmanship and print quality are excellent. They have a "never say no" approach, with a sound technical background instrumental in one of our critical projects.',
    name: 'Daualt Shelke',
    role: 'Technical Lead – Mechanical, Fire Detection Products',
    company: 'Johnson Controls, India',
    category: '3D Printing & RPT',
  },
  {
    quote: 'When I visited the RPT Dept I was amazed to see the huge machines and the setup. My order was executed on time with a quality finish.',
    name: 'Sandeep Modi',
    role: 'Founder & CEO',
    company: 'Woobly',
    category: '3D Printing & RPT',
  },
  {
    quote:
      'The RPT team has excellent skilled members capable of designing and developing complex parts down to the minute level, agile enough to work extended hours to meet challenging timelines.',
    name: 'Vishal Soni',
    role: 'CEO',
    company: 'Ielektron',
    category: '3D Printing & RPT',
  },
  {
    quote: 'Prototypes delivered within a remarkably quick turnaround, with excellent part quality that greatly contributed to our global project review and design finalisation.',
    name: 'Manoj Chopde',
    role: 'Mechanical Architect',
    company: 'Philips India Ltd.',
    category: 'Prototyping',
  },
  {
    quote: 'The facilities are based on the latest advanced technologies, highly beneficial for the Mechanical Engineering domain: a wonderful experience for our students.',
    name: 'Dr. Manisha Lande',
    company: 'Vidya Pratishthan’s Kamalnayan Bajaj Institute of Engineering & Technology, Baramati',
    category: 'Academic & CSR',
  },
  {
    quote:
      'Sessions on 3D printing, NC/CNC programming, and innovation/startups were highly informative and well-structured, providing practical exposure for our students.',
    name: 'Dr Shikalgar Niyaj D',
    role: 'Head of Department',
    company: 'Dr D. Y. Patil Institute of Technology, Pimpri',
    category: 'Academic & CSR',
  },
  {
    quote: 'The Incubation Centre’s structured support, from mentorship and technical guidance to funding access and networking, creates a fertile ground for startups to thrive.',
    name: 'V. Ashwin Kumar',
    company: 'Digitso Futurewise LLP',
    category: 'Incubation',
  },
]
