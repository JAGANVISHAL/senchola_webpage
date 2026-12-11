import { VIDEO_ASSETS } from '../config/mediaConfig';

export const HERO_DATA = {
  heading: 'Software Engineering, Consulting & Outsourcing',
  description:
    'Improve your business’ efficiency, accuracy, and overall performance with custom computer vision development services. Build software that performs various tasks, including face analysis, detecting real-time gestures, classifying objects, and movement recognition.',
  ctaText: 'Contact Us',
  ctaHref: '#consultation',
  videoUrl: VIDEO_ASSETS.heroBanner.url,
  fallbackPoster: '/media/2024/06/futuristic-business-scene-with-ultra-modern-ambiance-1-scaled.jpg',
};

export const CLIENT_LOGOS = [
  { name: 'Bass Biz Services Pvt Ltd', src: '/media/2024/05/bazzbiss-logo.png', url: null },
  { name: 'Calimere Technologies', src: '/media/2024/05/calimere-logo.png', url: 'https://thecalimere.com/' },
  { name: 'Chakra Curtains', src: '/media/2024/05/chakra-curtains.png', url: 'https://chakracurtains.com/' },
  { name: 'ONEOMICS', src: '/media/2024/05/ONEOMICS-logo.png', url: 'https://oneomics.in/' },
  { name: 'Reserve Bank of India', src: '/media/2024/05/rbi-logo.png', url: 'https://www.rbi.org.in/' },
  { name: 'Vel Bio Med', src: '/media/2024/05/vel-bio-med.png', url: 'https://velbiomed.com/' },
  { name: 'Tamil Nadu Government', src: '/media/2024/05/tn-goverment-logo.png', url: 'https://www.tn.gov.in/' },
  { name: 'Chakkra Pest Management', src: '/media/2024/05/chakra-pest-management.png', url: null },
  { name: 'Digi Plus', src: '/media/2024/05/digi_plus.png', url: 'https://digiplusagency.com/' },
  { name: "Dr. Reddy's", src: '/media/2024/05/Dr.reddys.png', url: 'https://www.drreddys.com/' },
  { name: 'KL Altrai', src: '/media/2024/05/kl-altrai.png', url: null },
  { name: 'Rose Garden Hotel & Resorts', src: '/media/2024/05/rose-gardens-logo.png', url: null },
  { name: 'Studio Moguls', src: '/media/2024/05/studio-moguls-logo.png', url: 'https://studiomoguls.com/' },
  { name: 'Uniq Garlanz', src: '/media/2024/05/uniq-garlanz.png', url: null },
  { name: 'Winway Computers', src: '/media/2024/05/winway-computers.png', url: 'https://www.winwaycomputers.com/' },
  { name: '90° Coffee', src: '/media/2024/05/90-degree-coffe.png', url: 'https://90degreecoffee.in/' },
];

export const ENGINEERING_SERVICES = [
  {
    id: 'software-product-engineering',
    title: 'Software Product Engineering',
    icon: '/media/2024/03/service_icon1-1-1.svg',
    description:
      'Crafting bespoke software solutions with cutting-edge technology and best practices, we empower businesses to realize their digital aspirations and foster growth.',
    bullets: [
      { label: 'MVP Development', path: '/page/mvp-development', icon: '/media/2024/04/MVP-Development.png' },
      { label: 'Digital Transformation', path: '/page/digital-transformation', icon: '/media/2024/04/Digital-Transformation.png' },
      { label: 'SaaS Development', path: '/page/saas-development', icon: '/media/2024/04/SaaS-Development.png' },
      { label: 'Application Modernization', path: '/page/application-modernization', icon: '/media/2024/04/Application-Modernization.png' },
      { label: 'Product UI/UX Design', path: '/page/product-ui-ux-design', icon: '/media/2024/04/Product-UI_UX-Design.png' },
      { label: 'Analytics & DevOps', path: '/page/analytics-devops', icon: '/media/2024/04/Analytics-DevOps.png' },
    ],
    knowMorePath: '/page/software-product-development',
  },
  {
    id: 'dedicated-software-teams',
    title: 'Dedicated Software Teams',
    icon: '/media/2024/03/service_icon2.svg',
    description:
      'Expand your development capabilities swiftly with our pool of skilled professionals. We integrate seamlessly into your workflow for efficient collaboration and expedited project completion.',
    bullets: [
      { label: 'Staff Augmentation', path: '/page/staff-augmentation', icon: '/media/2024/04/Staff-Augmentation.png' },
      { label: 'Hire Developers', path: '/page/hire-software-developers', icon: '/media/2024/04/Hire-Software-Developers.png' },
      { label: 'Offshore Software Development', path: '/page/offshore-software-development', icon: '/media/2024/04/Offshore-Software-Development.png' },
      { label: 'Nearshore Software Development', path: '/page/nearshore-software-development', icon: '/media/2024/04/Nearshore-Software-Development.png' },
    ],
    knowMorePath: '/page/dedicated-software-teams',
  },
  {
    id: 'application-development',
    title: 'Application Development',
    icon: '/media/2024/03/service_icon3.svg',
    description:
      'Guiding your vision from concept to launch, our team of developers collaborates closely to craft robust, scalable, and intuitive applications tailored to your unique business needs.',
    bullets: [
      { label: 'Web App Development', path: '/page/web-app-development', icon: '/media/2024/03/Web-App-Development.png' },
      { label: 'Backend Development', path: '/page/backend-development', icon: '/media/2024/03/Backend-Development.png' },
      { label: 'Application Maintenance', path: '/page/application-maintenance', icon: '/media/2024/04/Application-Maintenance.png' },
      { label: 'Frontend Development', path: '/page/frontend-development', icon: '/media/2024/03/Frontend-Development.png' },
      { label: 'Mobile App Development', path: '/page/mobile-app-development', icon: '/media/2024/03/Mobile-App-Development.png' },
      { label: 'Application Modernization', path: '/page/application-modernization', icon: '/media/2024/03/Application-Modernization.png' },
    ],
    knowMorePath: '/page/application-development',
  },
  {
    id: 'qa-testing',
    title: 'QA & Testing',
    icon: '/media/2024/03/service_icon4-2.svg',
    description:
      'Employing comprehensive methodologies, our QA and testing services ensure the utmost quality, reliability, and performance of your software applications through meticulous planning, execution, and automation.',
    bullets: [
      { label: 'QA Consulting', path: '/page/qa-consulting', icon: '/media/2024/04/QA-Consulting.png' },
      { label: 'Application Testing', path: '/page/application-testing', icon: '/media/2024/04/Application-Testing.png' },
      { label: 'Mobile App Testing', path: '/page/mobile-app-testing', icon: '/media/2024/04/Mobile-App-Testing.png' },
      { label: 'Web App Testing', path: '/page/web-app-testing', icon: '/media/2024/04/Web-App-Testing.png' },
    ],
    knowMorePath: '/page/qa-testing',
  },
  {
    id: 'ecommerce',
    title: 'eCommerce',
    icon: '/media/2024/03/service_icon5-1.svg',
    description:
      'Revolutionize your online presence with our eCommerce solutions. Experience enhanced shopping journeys, personalized interactions, secure transactions, and insightful analytics to boost sales, customer loyalty, and digital growth.',
    bullets: [
      { label: 'eCommerce Consulting', path: '/page/ecommerce-consulting', icon: '/media/2024/04/eCommerce-Consulting.png' },
      { label: 'eCommerce Web Design', path: '/page/ecommerce-web-design-2', icon: '/media/2024/04/eCommerce-Web-Design.png' },
      { label: 'Maintenance & Support', path: '/page/ecommerce-maintenance', icon: '/media/2024/04/eCommerce-Maintenance-Support.png' },
      { label: 'eCommerce Implementation', path: '/page/ecommerce-implementation', icon: '/media/2024/04/eCommerce-Implementation.png' },
    ],
    knowMorePath: '/page/ecommerce',
  },
  {
    id: 'data-engineering',
    title: 'Data Engineering',
    icon: '/media/2024/03/data-science-1.svg',
    description:
      'Transform your data into actionable insights with our advanced data engineering. Leverage informed decision-making, process optimization, and stay competitive in the data-centric business landscape.',
    bullets: [
      { label: 'BI Consulting', path: '/page/bi-consulting', icon: '/media/2024/04/BI-Consulting.png' },
      { label: 'BI Implementation', path: '/page/bi-implementation', icon: '/media/2024/04/BI-Implementation.png' },
      { label: 'Microsoft Power BI', path: '/page/microsoft-power-bi', icon: '/media/2024/04/Microsoft-Power-BI.png' },
      { label: 'Data Science Consulting', path: '/page/data-science-consulting', icon: '/media/2024/04/Data-Science-Consulting.png' },
      { label: 'Data Analytics Consulting', path: '/page/data-analytics-consulting', icon: '/media/2024/04/Data-Analytics-Consulting.png' },
      { label: 'Big Data Solutions', path: '/page/big-data-solutions', icon: '/media/2024/04/Big-Data-Solutions.png' },
    ],
    knowMorePath: '/page/data-engineering',
  },
  {
    id: 'cloud-services',
    title: 'Cloud Services',
    icon: '/media/2024/03/cs-main-icon.svg',
    description:
      'Leverage the cloud to streamline operations, reduce costs, and innovate. Our tailored cloud solutions support your journey, enhancing your existing infrastructure or initiating new cloud-based strategies.',
    bullets: [
      { label: 'DevOps as a Service', path: '/page/devops-as-a-service', icon: '/media/2024/04/DevOps-as-a-Service.png' },
      { label: 'Cloud Strategy & Consulting', path: '/page/cloud-strategy-consulting', icon: '/media/2024/04/Cloud-Strategy-Consulting.png' },
      { label: 'Azure', path: '/page/azure', icon: '/media/2024/03/Cloud-Application-Development.png' },
      { label: 'CI/CD', path: '/page/ci-cd', icon: '/media/2024/04/Analytics-DevOps.png' },
      { label: 'Cloud Migration', path: '/page/cloud-migration', icon: '/media/2024/04/Cloud-Migration.png' },
      { label: 'Containerized Microservices', path: '/page/containerized-microservices', icon: '/media/2024/04/24x7-Managed-Services.png' },
    ],
    knowMorePath: '/page/cloud-services',
  },
  {
    id: 'ai-ml',
    title: 'AI & ML',
    icon: '/media/2024/03/chat-gpt.svg',
    description:
      'Embrace AI & ML to drive innovation and efficiency in your business. Our customized solutions offer advanced insights and automation, enabling streamlined processes, data-driven decisions, and a competitive edge in the evolving tech world.',
    bullets: [
      { label: 'AI Development', path: '/page/ai-development', icon: '/media/2024/04/AI-Development.png' },
      { label: 'AI Chatbot Development', path: '/page/ai-chatbot-development', icon: '/media/2024/04/AI-Chatbot-Development.png' },
      { label: 'ML Development', path: '/page/ml-development', icon: '/media/2024/04/ML-Development.png' },
      { label: 'Custom GPT Solutions', path: '/page/chatgpt-solutions', icon: '/media/2024/04/Custom-GPT-Solutions.png' },
      { label: 'LLM Services', path: '/page/llm-services', icon: '/media/2024/04/LLM-Services.png' },
      { label: 'RPA Services', path: '/page/rpa-services', icon: '/media/2024/04/RPA-Services.png' },
      { label: 'Generative AI Development', path: '/page/generative-ai-development', icon: '/media/2024/04/Generative-AI-Development.png' },
      { label: 'Computer Vision Solutions', path: '/page/computer-vision-solutions', icon: '/media/2024/04/Computer-Vision-Solutions.png' },
    ],
    knowMorePath: '/page/artificial-intelligence',
  },
];

export const SOLUTIONS_WE_DELIVER = [
  {
    title: 'CRM',
    description: 'Enhance customer relationships and drive sales growth efficiently.',
    image: '/media/2024/05/Crm.webp',
    path: '/page/crm',
  },
  {
    title: 'Workforce Management',
    description: 'Streamline workforce operations for increased productivity & efficiency.',
    image: '/media/2024/04/2147656719.jpg',
    path: '/page/workforce-management',
  },
  {
    title: 'Human Resource Management',
    description: 'Optimize HR processes for better employee engagement & management.',
    image: '/media/2024/04/2149300630.jpg',
    path: '/page/human-resource-management',
  },
  {
    title: 'Supply Chain Management',
    description: 'Automate procurement, inventory tracking, and logistics visibility end to end.',
    image: '/media/2024/05/supply-chian-management-1.webp',
    path: '/page/supply-chain-management',
  },
  {
    title: 'Fleet Management',
    description: 'Track routes, vehicle diagnostics, and dispatch schedules in real time.',
    image: '/media/2024/05/fleet-management-1.webp',
    path: '/page/fleet-management',
  },
  {
    title: 'Operations Management',
    description: 'Unify workflows, SLA monitoring, and cross-team operational governance.',
    image: '/media/2024/05/operation-management-1.webp',
    path: '/page/operations-management',
  },
  {
    title: 'Asset Management',
    description: 'Optimize asset utilization for increased ROI and reduced downtime.',
    image: '/media/2024/05/assest-maangement-1.webp',
    path: '/page/asset-management',
  },
  {
    title: 'Content Management System',
    description: 'Simplify content management for enhanced digital presence & engagement.',
    image: '/media/2024/04/content-concept-laptop-screen-scaled.jpg',
    path: '/page/content-management-system',
  },
  {
    title: 'Invoicing / Billing Platform',
    description: 'Streamline billing processes for faster, error-free financial transactions.',
    image: '/media/2024/05/invoice-and-billing-1.webp',
    path: '/contact',
  },
];

export const EXCELLENCE_BENEFITS = [
  'Skilled and experienced team',
  'Advanced tools and technologies',
  'Domain knowledge',
  'Client-centric approach',
  'Quality assurance',
  'Timely delivery',
];

export const AWARDS_AND_CERTIFICATIONS = [
  { id: 'aw-1', alt: 'Clutch Top Software Developers Recognition', src: '/media/2024/03/awhover-01-1.svg' },
  { id: 'aw-8', alt: 'Android Enterprise Recommended Partner', src: '/media/2024/03/awhover-08-1.svg' },
  { id: 'aw-3', alt: 'GoodFirms Top Rated Company', src: '/media/2024/03/awhover-03-1.svg' },
  { id: 'aw-4', alt: 'ISO Quality & Security Certified', src: '/media/2024/03/awhover-04-1.svg' },
  { id: 'aw-5', alt: 'AWS Partner Network Recognition', src: '/media/2024/03/awhover-05-1.svg' },
  { id: 'aw-6', alt: 'Industry Excellence Recognition', src: '/media/2024/03/awhover-06-1.svg' },
  { id: 'aw-7', alt: 'Global Technology Partner Award', src: '/media/2024/03/awhover-07-1.svg' },
];

export const PROJECT_STATS = [
  { value: '125+', label: 'Project executed successfully', subLabel: 'Full time-staff' },
  { value: '10+', label: 'Years of experience in this field', subLabel: '' },
  { value: '900+', label: 'Total satisfied customers', subLabel: '' },
];

export const INDUSTRIES = [
  {
    title: 'Banking & Finance',
    description: 'Secure Software for banking and finance, ensuring trust and stability.',
    image: '/media/2024/05/Banking-1-1.webp',
    path: '/page/banking-finance',
  },
  {
    title: 'Logistics & Transport',
    description: 'Robust & scalable application for logistics and transport business',
    image: '/media/2024/05/Transport.webp',
    path: '/page/logistics-transport',
  },
  {
    title: 'Retail & Ecommerce',
    description: 'Scalable B2B and B2C Solutions to take your business to the next level.',
    image: '/media/2024/05/retail-and-ecommerce-1.webp',
    path: '/page/retail-ecommerce-development',
  },
];

export const AUDIENCE_CARDS = [
  {
    number: '01',
    title: 'Startups',
    description:
      'We help startups navigate their initial challenges such as rapid scaling, budget constraints, and market validation.',
    items: [
      'MVP and SaaS Development for quick market entry at minimal spending.',
      'CTO as a Service to align technology with business goals for success.',
      'Data Analytics & DevOps to get insights from data to drive decision-making.',
      'Technology Consulting to help startups avoid costly tech mistakes for long-term success.',
    ],
    path: '/page/for-startups',
  },
  {
    number: '02',
    title: 'Enterprises',
    description:
      'We help enterprises overcome challenges related to scalability, security, maintenance, and cost-effectiveness.',
    items: [
      'Application Modernization to upgrade and revitalize outdated systems.',
      'Custom Software Development to build scalable and secure solutions.',
      'QA & Testing to ensure the software delivers top-notch performance.',
      'Cloud Application Development for enhanced scalability, security, and cost-effectiveness.',
    ],
    path: '/page/for-enterprises',
  },
  {
    number: '03',
    title: 'Agencies',
    description:
      'We help agencies navigate complex technology landscapes to deliver top-notch software solutions.',
    items: [
      'Software Consulting & Development to provide access to top tech talent.',
      'QA & Testing to ensure the software delivered is of the highest quality.',
      'Staff Augmentation to face fluctuating project demands & scale teams.',
      'White Label services to let agencies enhance their portfolio without overhead of in-house development.',
    ],
    path: '/page/for-agencies',
  },
];

export const HOME_FAQS = [
  {
    question: 'Why should I choose Senchola Technology for software engineering, consulting, and outsourcing?',
    answer:
      'We are a highly experienced and qualified team of professionals with a proven track record of delivering quality software solutions to clients. Key reasons to choose us include 675+ software developers, expertise in different technologies, a strong reputation for quality work, and experience working on complex projects across industry verticals.',
  },
  {
    question: 'Can I test the services of Senchola Technology before committing to long-term engagement?',
    answer:
      'You can test the services of Senchola Technology before committing to long-term engagement. We offer a free trial to clients worldwide so potential customers have a risk-free way to experience our software development services firsthand. Just fill out our consultation form and connect with our team immediately.',
  },
  {
    question: 'How much does outsourcing software development to India cost?',
    answer:
      'The cost of outsourcing software development depends on several factors such as the size and build of the application, features & third-party integrations, APIs, animations, localizations, backend, cross-platform toolsets, and platforms. Share your basic idea and we will provide an ETA and estimated cost.',
  },
  {
    question: 'I own a digital agency. Do you offer white-label software development services?',
    answer:
      'Yes, we provide all types of white-label software development services, including B2B, B2C, and SaaS. We believe in complete transparency and collaboration with our agency partners, and also offer 24/7 support and maintenance services.',
  },
  {
    question: 'Do you work with startups and clients on a budget?',
    answer:
      'Yes, we work with startups. Since our establishment, we have partnered with startups across the globe to build Minimum Viable Products (MVPs) and scale products to new heights, along with initial technology consulting that helps optimize costs and time to market.',
  },
  {
    question: 'I want to outsource software development. What engagement options do you offer?',
    answer:
      'We offer Dedicated Team (PM, Software Engineer, QA Engineer, and specialized roles), Staff Augmentation (extended talent integrated directly into your daily meetings and workflows), and Offshore Development Center (dedicated infrastructure and engineering office in India).',
  },
  {
    question: 'How does the software development outsourcing process work?',
    answer:
      'You define project scope and objectives, we assemble a qualified team of professionals, our engineers collaborate closely with your stakeholders across sprints and QA gates, and upon completion you review, approve, and receive ongoing post-launch technical support.',
  },
  {
    question: 'What are the advantages of outsourcing software development to India over Latin America, the Philippines or Eastern Europe?',
    answer:
      'Outsourcing software development projects to India is highly cost-effective, offers a massive pool of English-speaking engineering talent, provides enterprise-grade infrastructure and technological support, and gives you teams staying current with Java, Spring Boot, React, Cloud, and AI/ML advancements.',
  },
];

// Complete WordPress Technologies Catalog (extracted from WP Mega Menu #34991 & #37479)
export const TECHNOLOGY_GROUPS = [
  {
    heading: 'Programming',
    items: [
      { label: 'Android', path: '/page/android' },
      { label: 'Angular', path: '/page/angular' },
      { label: 'Drupal', path: '/page/drupal' },
      { label: 'Flutter', path: '/page/flutter' },
      { label: 'iOS / iPhone', path: '/page/ios-development' },
      { label: 'Java & Spring Boot', path: '/page/java' },
      { label: 'Laravel', path: '/page/laravel' },
      { label: '.NET MAUI', path: '/page/net-maui' },
      { label: '.NET', path: '/page/net' },
      { label: 'Node.js', path: '/page/node' },
      { label: 'PHP', path: '/page/php' },
      { label: 'Python', path: '/page/python' },
      { label: 'ReactJS', path: '/page/react' },
      { label: 'React Native', path: '/page/react-native' },
      { label: 'WordPress', path: '/page/wordpress' },
      { label: 'Strapi', path: '/page/strapi' },
    ],
  },
  {
    heading: 'Trending Technologies',
    items: [
      { label: 'Internet of Things', path: '/page/internet-of-things' },
      { label: 'Big Data', path: '/page/big-data-solutions' },
      { label: 'Data Science', path: '/page/data-science-consulting' },
      { label: 'Data Analytics', path: '/page/data-analytics-consulting' },
      { label: 'AI & Machine Learning', path: '/page/artificial-intelligence' },
      { label: 'Blockchain', path: '/page/blockchain' },
      { label: 'AR / VR', path: '/page/ar-vr' },
      { label: 'Computer Vision', path: '/page/computer-vision-solutions' },
      { label: 'OTT Platforms', path: '/page/ott-app-development' },
      { label: 'RPA Services', path: '/page/rpa-services' },
      { label: 'Serverless', path: '/page/serverless' },
      { label: 'Chatbot & GPT', path: '/page/ai-chatbot-development' },
    ],
  },
  {
    heading: 'Platforms & Cloud',
    items: [
      { label: 'Microsoft Power BI', path: '/page/microsoft-power-bi' },
      { label: 'Salesforce', path: '/page/salesforce' },
      { label: 'SharePoint', path: '/page/share-point' },
      { label: 'Microsoft Dynamics', path: '/page/microsoft-dynamics' },
      { label: 'Microsoft Power Platforms', path: '/page/microsoft-power-platforms' },
      { label: 'Power Apps', path: '/page/power-apps' },
      { label: 'Microsoft Azure', path: '/page/azure' },
      { label: 'Odoo ERP', path: '/page/odoo' },
      { label: 'Amazon Web Services', path: '/page/amazon-web-services' },
      { label: 'Google Cloud', path: '/page/google-cloud' },
      { label: 'Shopify', path: '/page/shopify-2' },
      { label: 'Magento', path: '/page/magento-2' },
      { label: 'WooCommerce', path: '/page/woocommerce-2' },
    ],
  },
];

export const HEADER_NAV = [
  {
    label: 'Services',
    path: '/services',
    wide: true,
    groups: [
      {
        heading: 'By Team Expertise',
        items: [
          {
            label: 'Software Product Engineering',
            subtitle: 'Innovative, future-proof software solutions',
            path: '/page/software-product-development',
            icon: '/media/2024/04/Digital-Transformation.png',
          },
          {
            label: 'Dedicated Software Teams',
            subtitle: 'Skilled developers, transparent billing',
            path: '/page/dedicated-software-teams',
            icon: '/media/2024/04/Offshore-Software-Development.png',
          },
          {
            label: 'QA & Testing',
            subtitle: 'Comprehensive QA & testing solutions',
            path: '/page/qa-testing',
            icon: '/media/2024/04/Application-Testing.png',
          },
          {
            label: 'Cloud Services & CI/CD',
            subtitle: 'Cloud migration, DevOps & microservices',
            path: '/page/cloud-services',
            icon: '/media/2024/04/Cloud-Migration.png',
          },
          {
            label: 'Application Development',
            subtitle: 'End-to-end web, backend & mobile apps',
            path: '/page/application-development',
            icon: '/media/2024/03/Mobile-App-Development.png',
          },
          {
            label: 'eCommerce Solutions',
            subtitle: 'Next-level solutions for B2B & B2C',
            path: '/page/ecommerce',
            icon: '/media/2024/04/eCommerce-Implementation.png',
          },
          {
            label: 'Data Engineering',
            subtitle: 'Accelerate growth with BI & data science',
            path: '/page/data-engineering',
            icon: '/media/2024/04/Data-Visualization.png',
          },
          {
            label: 'AI & ML Engineering',
            subtitle: 'Drive technological innovation',
            path: '/page/artificial-intelligence',
            icon: '/media/2024/04/AI-Development.png',
          },
        ],
      },
      {
        heading: 'By Client Type',
        items: [
          {
            label: 'For Startups',
            subtitle: 'Custom software for rapid launch',
            path: '/page/for-startups',
            icon: '/media/2024/04/startup.png',
          },
          {
            label: 'For Enterprises',
            subtitle: 'End-to-end modernization & automation',
            path: '/page/for-enterprises',
            icon: '/media/2024/04/enterprises.png',
          },
          {
            label: 'For Agencies',
            subtitle: 'Expand with white-label engineering',
            path: '/page/for-agencies',
            icon: '/media/2024/04/agencies.png',
          },
          {
            label: 'All 100+ Services',
            subtitle: 'Browse complete service directory',
            path: '/services',
            icon: '/media/2024/04/Product-Consulting.png',
          },
        ],
      },
    ],
  },
  {
    label: 'Solutions',
    path: '/solutions',
    groups: [
      {
        heading: 'Enterprise Solutions',
        items: [
          { label: 'CRM Solutions', subtitle: 'Sales & customer lifecycle automation', path: '/page/crm' },
          { label: 'Workforce Management', subtitle: 'Scheduling & productivity analytics', path: '/page/workforce-management' },
          { label: 'Human Resource Management', subtitle: 'Payroll, talent & employee portals', path: '/page/human-resource-management' },
          { label: 'Supply Chain Management', subtitle: 'Inventory, vendor & logistics flows', path: '/page/supply-chain-management' },
          { label: 'Fleet Management', subtitle: 'Real-time dispatch & vehicle tracking', path: '/page/fleet-management' },
          { label: 'Operations Management', subtitle: 'Cross-team SLA governance', path: '/page/operations-management' },
          { label: 'Asset Management', subtitle: 'Lifecycle tracking & ROI optimization', path: '/page/asset-management' },
          { label: 'Content Management System', subtitle: 'Scalable digital publishing platforms', path: '/page/content-management-system' },
        ],
      },
      {
        heading: 'Industry Verticals',
        items: [
          { label: 'Banking & Finance', path: '/page/banking-finance' },
          { label: 'Logistics & Transport', path: '/page/logistics-transport' },
          { label: 'Retail & eCommerce', path: '/page/retail-ecommerce-development' },
          { label: 'Healthcare', path: '/page/healthcare' },
          { label: 'Travel & Tourism', path: '/page/travel-tourism' },
          { label: 'All Solutions & Industries', path: '/solutions' },
        ],
      },
    ],
  },
  {
    label: 'Technologies',
    path: '/technologies',
    wide: true,
    groups: TECHNOLOGY_GROUPS,
  },
  {
    label: 'Company',
    path: '/company',
    groups: [
      {
        heading: 'About & Governance',
        items: [
          { label: 'About Senchola', subtitle: '10+ years of engineering delivery', path: '/company' },
          { label: 'Careers & Openings', subtitle: 'Join our Java, React & AI teams', path: '/career' },
          { label: 'Blog & Case Studies', subtitle: 'Guides and client success stories', path: '/blog' },
          { label: 'Privacy Policy', path: '/privacy-policy' },
          { label: 'Cookie Policy', path: '/cookie-policy' },
          { label: 'Refund & Cancellation Policy', path: '/refund-policy' },
        ],
      },
    ],
  },
  {
    label: 'Contact',
    path: '/contact',
    groups: [],
  },
  {
    label: 'Site View',
    path: '/site-view',
    groups: [],
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: 'Services',
    links: [
      { label: 'Software Product Development', path: '/page/software-product-development' },
      { label: 'Application Development', path: '/page/application-development' },
      { label: 'Dedicated Software Teams', path: '/page/dedicated-software-teams' },
      { label: 'eCommerce', path: '/page/ecommerce' },
      { label: 'QA & Testing', path: '/page/qa-testing' },
      { label: 'Data Engineering', path: '/page/data-engineering' },
      { label: 'Cloud Services', path: '/page/cloud-services' },
      { label: 'Artificial Intelligence', path: '/page/artificial-intelligence' },
    ],
  },
  {
    heading: 'eCommerce',
    links: [
      { label: 'Shopify Development', path: '/page/shopify-2' },
      { label: 'Magento Development', path: '/page/magento-2' },
      { label: 'WordPress Development', path: '/page/wordpress' },
      { label: 'eCommerce Web Design', path: '/page/ecommerce-web-design-2' },
      { label: 'B2C eCommerce', path: '/page/b2c-ecommerce' },
      { label: 'B2B eCommerce', path: '/page/b2b-ecommerce' },
      { label: 'eCommerce Portal', path: '/page/web-portals' },
      { label: 'Supply Chain Automation', path: '/page/supply-chain-automation' },
    ],
  },
  {
    heading: 'Dedicated Software Teams',
    links: [
      { label: 'Offshore Development Center', path: '/page/offshore-development-center' },
      { label: 'Offshore Software Development', path: '/page/offshore-software-development' },
      { label: 'Nearshore Software Development', path: '/page/nearshore-software-development' },
      { label: 'IT Staff Augmentation', path: '/page/staff-augmentation' },
      { label: 'Software Engineers Developers', path: '/page/hire-software-developers' },
    ],
  },
  {
    heading: 'Cloud Services',
    links: [
      { label: 'Cloud Migration', path: '/page/cloud-migration' },
      { label: 'DevOps as a Service', path: '/page/devops-as-a-service' },
      { label: 'Cloud Strategy & Consulting', path: '/page/cloud-strategy-consulting' },
      { label: 'Cloud FinOps Services', path: '/page/cloud-finops-services' },
      { label: '24×7 Managed Service', path: '/page/24x7-managed-service' },
    ],
  },
  {
    heading: 'About & Site View',
    links: [
      { label: 'Site View (All Links)', path: '/site-view' },
      { label: 'About Us', path: '/company' },
      { label: 'Contact', path: '/contact' },
      { label: 'Career', path: '/career' },
      { label: 'Blog & Case Studies', path: '/blog' },
      { label: 'Privacy Policy', path: '/privacy-policy' },
      { label: 'Cookie Policy', path: '/cookie-policy' },
      { label: 'Refund & Cancellation Policy', path: '/refund-policy' },
    ],
  },
];

export const OFFICE_LOCATIONS = [
  {
    city: 'Bangalore',
    streetAddress: 'The Estate, 8th Floor, Dickenson Road',
    postalCode: '560042',
    displayAddress: 'The Estate, 8th Floor, Dickenson Road, Bangalore – 560042',
    mapUrl: null,
  },
  {
    city: 'New Delhi',
    streetAddress: '2/46, DDA Flats, Garhi, East of Kailash',
    postalCode: '110065',
    displayAddress: '2/46, DDA Flats, Garhi, East of Kailash, New Delhi – 110065',
    mapUrl: null,
  },
  {
    city: 'Trichy',
    streetAddress: 'No. 6, 1st Floor, Pattabiraman Salai, Tennur',
    postalCode: null,
    displayAddress: 'No. 6, 1st Floor, Pattabiraman Salai, Tennur, Trichy',
    mapUrl:
      'https://www.google.com/maps/place/Senchola+Technology+Solutions+-+Trichy/@10.8137236,78.6821607,17z/data=!4m6!3m5!1s0x3baaf56a3be77533:0xcdf438805fd4466d!8m2!3d10.8137236!4d78.6821607!16s%2Fg%2F11vr6p6cyj',
    embedUrl:
      'https://www.google.com/maps/embed?origin=mfe&pb=!1m12!1m8!1m3!1d3918.968370436959!2d78.6821607!3d10.8137236!3m2!1i1024!2i768!4f13.1!2m1!1sSenchola+Technology+Solutions+-+Trichy!6i17',
  },
];
