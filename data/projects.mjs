/**
 * Centralized catalog of Andrew Ryder's independent applications, open-source
 * utilities, developer libraries, and Home Assistant integrations.
 *
 * Every factual claim, version requirement, distribution mechanism, and license
 * reflects verified repository documentation and live applications.
 */

export const FEATURED_INDEPENDENT_APP_IDS = ['nh-kids-events', 'granite-state-catholic', 'nh-fuel-watch'];
export const FEATURED_TOOL_IDS = ['bond-scanner', 'poaindex', 'sunsethue-macos'];

export const FEATURED_PROJECT_IDS = [
  ...FEATURED_INDEPENDENT_APP_IDS,
  ...FEATURED_TOOL_IDS,
];

export const PROJECT_DETAIL_IDS = [
  'granite-state-catholic',
  'nh-kids-events',
  'muni-monitor',
  'nh-fuel-watch',
  'poaindex',
  'esoteric-vernacular',
  'bond-scanner',
  'sunsethue-macos',
  'netwatcher-unifi',
  'docknet',
  'cyberpower-ups',
];

export const CASE_STUDY_IDS = PROJECT_DETAIL_IDS;

export const PROJECTS_BY_ID = {
  'granite-state-catholic': {
    id: 'granite-state-catholic',
    blurb: "Search events and Mass times from parish bulletins across New Hampshire in one calendar.",
    keywords: "church religion faith NH",
    homeSummary: "I built a calendar that pulls events from parish bulletins across New Hampshire.",
    previewText: "Granite State Catholic brings events from parish bulletins into one searchable calendar and directory for New Hampshire.",
    name: 'Granite State Catholic',
    tag: 'Community & civic · Private source',
    cardType: 'Web application',
    directoryMeta: 'Web application',
    category: 'community-civic',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'public-web',
    publicUrl: 'https://granite-state-catholic.pages.dev/',
    publicUrlLabel: 'Visit application',
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/granite-state-catholic/',
    status: 'Active',
    cardVisual: {
      src: '/assets/images/projects/granite-state-catholic.jpg',
      width: 1024,
      height: 640,
      alt: 'Granite State Catholic web application showing event search filters and upcoming New Hampshire parish listings',
    },
    headline: 'Discover parish events across New Hampshire.',
    summary:
      'A searchable calendar and parish directory bringing together events from local church bulletins.',
    directorySummary:
      'Brings weekly parish events, community activities, and special Masses from dozens of individual church bulletins into a searchable calendar, directory, and parish map.',
    detailedDescription:
      'Granite State Catholic is a public directory, event calendar, and parish map that brings published New Hampshire parish bulletin events together in one searchable site.',
    caseStudy: {
      subtitle: 'Discover parish events across New Hampshire.',
      screenshot: {
        src: '/assets/images/projects/granite-state-catholic.jpg',
        width: 1024,
        height: 640,
        alt: 'Granite State Catholic web application showing event search filters and upcoming New Hampshire parish listings',
        caption: 'Granite State Catholic searchable event filters and upcoming parish listings.',
      },
      problem:
        'Catholic parishes across New Hampshire publish recurring and seasonal events — Masses, adoration, parish meals, classes, fundraisers, and community outreach — inside separate weekly PDF bulletins. Anyone trying to see what is happening across nearby parishes had to check each bulletin one by one.',
      whatIBuilt:
        'Granite State Catholic is a public directory, event calendar, and parish map that brings published parish bulletin events together in one searchable site.',
      whatItDoes: [
        'Collects weekly parish bulletins from parishes across New Hampshire into a unified directory.',
        'Supports filtering by keyword, town, event category, and special Mass or feast classification.',
        'Provides calendar views and a parish map linking each event back to its host parish.',
      ],
      howItWorks:
        'The public site uses server-side rendering on Cloudflare Pages backed by Cloudflare D1 for structured event storage. On the backend, a scheduled ingestion pipeline fetches parish bulletins and processes them through deterministic parsing, Gemini-assisted structured extraction, and validation rules.',
      engineeringDecisions:
        'AI extraction handles varied weekly bulletin layouts without brittle per-parish templates, while deterministic normalization and validation rules check dates, categories, and parish associations before anything is published. Every listing preserves its link to the host parish so visitors can confirm times directly.',
      availability:
        'Publicly accessible web application, free to use with no account required. Source code is private. Event details are extracted from published bulletins; visitors should confirm times with the host parish before attending.',
    },
  },

  'nh-kids-events': {
    id: 'nh-kids-events',
    blurb: "Find a library story time, museum program, or weekend activity near you by entering a town or ZIP code.",
    keywords: "children family events activities NH",
    homeSummary: "Families can find library story times, museum programs, and town activities in one search.",
    previewText: "Families can search by town or ZIP code for nearby activities. A dedicated website is in the works.",
    name: 'NH Kids Events',
    tag: 'Community & civic · Private source',
    cardType: 'Community web application',
    directoryMeta: 'Community web application',
    category: 'community-civic',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'pending-domain',
    publicUrl: null,
    publicUrlLabel: 'Visit website',
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/nh-kids-events/',
    status: 'Dedicated website planned',
    cardVisual: {
      src: '/assets/images/projects/nh-kids-events.jpg',
      width: 1024,
      height: 640,
      alt: 'NH Kids Events web interface for finding local library and community activities by New Hampshire location or ZIP code',
    },
    cardNote: 'Dedicated website planned.',
    headline: 'Find things to do with your kids.',
    summary:
      'Discover children’s activities and family events from libraries, museums, recreation departments, and community organizations across New Hampshire.',
    directorySummary:
      'Collects children’s programs and family activities from New Hampshire libraries, town recreation departments, museums, farms, and community organizations into one calendar organized by age group, activity type, and registration requirements.',
    detailedDescription:
      'Libraries, recreation departments, museums, farms, and community organizations offer activities for children and families throughout New Hampshire. NH Kids Events brings those scattered listings into a single calendar designed for families.',
    caseStudy: {
      subtitle: 'Find things to do with your kids across New Hampshire.',
      screenshot: {
        src: '/assets/images/projects/nh-kids-events.jpg',
        width: 1024,
        height: 640,
        alt: 'NH Kids Events web interface for finding local library and community activities by New Hampshire location or ZIP code',
        caption: 'NH Kids Events location lookup and activity discovery interface.',
      },
      problem:
        'Finding children’s and family activities across New Hampshire often means visiting dozens of individual library calendars, municipal recreation pages, museum schedules, and community websites that each publish events in different formats.',
      whatIBuilt:
        'NH Kids Events is a modular event collection pipeline and server-side rendered community calendar built with TypeScript on Cloudflare Workers, Cloudflare D1, and Cloudflare Pages.',
      whatItDoes: [
        'Runs scheduled daily source acquisition across configured local calendars using conditional HTTP requests (`ETag` and `If-Modified-Since`) and content hashing.',
        'Parses listings through reusable source adapters for iCalendar (RFC 5545 with 60-day recurrence expansion), RSS/Atom feeds, WordPress The Events Calendar APIs, common library calendar platforms (Assabet, LibraryCalendar, EngagedPatrons, widget JSON, Wix Events), PDF/image flyers, and HTML pages (checking `schema.org/Event` JSON-LD before falling back to Gemini-assisted extraction).',
        'Classifies new or changed events with Google’s Gemini Decisions API to determine kids/family relevance, age group (`0–2`, `3–5`, `6–8`, `9–12`, `13–17`, or `All Ages & Family`), activity category, registration vs. drop-in status, cancellation hints, and extraction quality.',
        'Routes confident matches directly to the live calendar, holds borderline items in a review queue, supports visitor issue reports and source suggestions, and uses an automatic circuit breaker so sources with repeated failures are flagged for inspection.',
        'Provides a searchable calendar with age, activity, and location filters, an organization directory, per-event `.ics` calendar downloads, and an RSS feed (`/feed.xml`).',
      ],
      howItWorks:
        'Organized as a TypeScript monorepo running across modular Cloudflare Workers (acquisition, adapter parsing/extraction, and orchestration/classification), Cloudflare D1 for structured source and event storage, and a Cloudflare Pages SSR application with Zero Trust–protected administrative review routes.',
      engineeringDecisions:
        'A core engineering priority is skipping unchanged source material so the pipeline avoids unnecessary repeated AI processing. Volatile HTML boilerplate (`<script>`, `<style>`, `<nav>`, `<footer>`, and comments) is stripped before computing a SHA-256 hash so unchanged pages short-circuit before parsing. At the event layer, normalized deduplication keys (`dedup_key`) paired with `content_hash` skip events already stored unchanged in D1, and a per-run recurring-series cache avoids re-classifying identical recurring event instances.',
      availability:
        'Dedicated website planned. NH Kids Events aggregates publicly published event listings and is not exhaustive; schedules change for weather, holidays, and full registration, so readers should always confirm details with the original organizer before attending.',
    },
  },

  'muni-monitor': {
    id: 'muni-monitor',
    blurb: "Follow town meetings with agendas, recordings, and AI-assisted summaries. I run this privately for select New Hampshire towns.",
    keywords: "local government civic minutes NH",
    name: 'Muni Monitor',
    tag: 'Community & civic · Private application',
    cardType: 'Private civic automation',
    directoryMeta: 'Private application',
    category: 'community-civic',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'private-application',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/muni-monitor/',
    status: 'Active for select NH municipalities',
    cardVisual: {
      src: '/assets/images/projects/muni-monitor-architecture.svg',
      width: 640,
      height: 400,
      alt: 'Muni Monitor workflow from municipal sources through AI-assisted summaries to town updates',
      isDiagram: true,
    },
    cardNote: 'Private application. No public website.',
    headline: 'Making local government easier to follow.',
    summary:
      'Automatically collects municipal agendas, recordings, and official minutes, generates AI-assisted summaries, and publishes community updates.',
    directorySummary:
      'Monitors configured New Hampshire municipalities across the public meeting lifecycle—from upcoming agendas and broadcast recordings to official published minutes—generating structured AI-assisted summaries and isolated town-specific updates. Private application with a full technical case study.',
    detailedDescription:
      'Following local government often requires searching municipal websites, reading lengthy documents, and watching meeting recordings across different broadcasting platforms. Muni Monitor automates collection, summarization, and town-specific publishing across the public meeting lifecycle.',
    caseStudy: {
      subtitle: 'Making local government easier to follow.',
      diagram: 'muni-monitor-architecture',
      problem: 'Following local government often means searching municipal websites, reading lengthy documents, and watching hours of meeting recordings. Important information is publicly available, but it isn’t always easy to find or keep up with.',
      whatIBuilt: 'Muni Monitor automatically collects municipal agendas, meeting recordings, and official minutes. It uses AI-assisted processing to summarize meetings and publish updates through town-specific community channels. The system handles multiple municipalities through shared infrastructure, while keeping their records, configurations, and publishing destinations separate.',
      whatItDoes: [],
      howItWorks: 'Built with TypeScript, Cloudflare Workers, D1, Workflows and Containers, with AI-assisted document and audio processing.',
      engineeringDecisions: 'Automated collection uses reusable integrations for different municipal websites and broadcasting platforms. Meeting lifecycle tracking updates records as agendas, recordings, and official minutes become available. AI-assisted document and audio processing helps turn lengthy source material into more accessible summaries.',
      result: 'An automated system that makes municipal information easier to follow without requiring someone to manually monitor each source.',
      availability: 'An independent private application with no public-facing website. Its summaries supplement, rather than replace, official municipal records.',
    },
  },

  'nh-fuel-watch': {
    id: 'nh-fuel-watch',
    blurb: "Compare heating oil and propane prices from suppliers that deliver to your town, then see how those prices have changed.",
    keywords: "heating fuel oil gas NH",
    homeSummary: "Compare heating oil and propane prices from suppliers that deliver to your town.",
    previewText: "Find suppliers serving your town, compare posted heating oil and propane prices, and see how prices have changed over time.",
    name: 'NH Fuel Watch',
    tag: 'Community & civic · Private source',
    cardType: 'Web application',
    directoryMeta: 'Web application',
    category: 'community-civic',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'public-web',
    publicUrl: 'https://nhfuelwatch.com/',
    publicUrlLabel: 'Visit application',
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/nh-fuel-watch/',
    status: 'Active',
    cardVisual: {
      src: '/assets/images/projects/nh-fuel-watch.jpg',
      width: 1024,
      height: 640,
      alt: 'NH Fuel Watch web application showing New Hampshire heating oil and propane price comparisons and provider tables',
    },
    headline: 'Compare local heating fuel prices.',
    summary:
      'Find suppliers serving your town, compare publicly posted heating oil and propane prices, and explore historical trends.',
    directorySummary:
      'Tracks publicly posted #2 heating oil and propane cash prices across New Hampshire. Look up providers by town, view historical price trends, and check the source link and observation date for every listing.',
    detailedDescription:
      'NH Fuel Watch is an independent public information site for comparing publicly posted New Hampshire heating oil and propane rates, service areas, and historical price movements.',
    caseStudy: {
      subtitle: 'Compare heating fuel prices across New Hampshire.',
      screenshot: {
        src: '/assets/images/projects/nh-fuel-watch.jpg',
        width: 1024,
        height: 640,
        alt: 'NH Fuel Watch web application showing New Hampshire heating oil and propane price comparisons and provider tables',
        caption: 'NH Fuel Watch statewide heating oil and propane price comparison view.',
      },
      problem:
        'Heating oil and propane prices vary widely between New Hampshire fuel dealers and move quickly during winter. Posted cash rates and minimum-gallon conditions are spread across dozens of company websites, making it tedious to see who serves a town or how current prices compare with prior seasons.',
      whatIBuilt:
        'NH Fuel Watch is an independent public information site for comparing publicly posted New Hampshire heating oil and propane rates, service areas, and historical price movements.',
      whatItDoes: [
        'Tracks publicly posted #2 heating oil and propane cash prices where dealers publish them online.',
        'Helps residents look up fuel providers with documented municipal service coverage for their town.',
        'Charts historical price trends across seasons and links every observation back to its source URL and check time.',
      ],
      howItWorks:
        'Full-stack TypeScript application built with React Router SSR and deployed on Cloudflare Workers with Cloudflare D1 serverless SQLite. Scheduled collection pipelines gather published dealer pages and verify parser behavior against saved fixtures.',
      engineeringDecisions:
        'Prices are stored as immutable integers in mills ($0.001 per gallon) so historical averages and comparisons never suffer from floating-point rounding drift. Recording the source URL, delivery conditions, and observation timestamp on every row keeps the data traceable back to the dealer.',
      availability:
        'Publicly accessible web application, free to use. Source code is private. NH Fuel Watch is an informational reference, not a broker or marketplace; posted cash rates may differ from a supplier’s final delivered price.',
    },
  },

  poaindex: {
    id: 'poaindex',
    blurb: "Enter your ZIP code to see which grass varieties performed well in field trials under conditions like yours.",
    keywords: "lawn grass seeds research agriculture",
    homeSummary: "Which grass seed grows well where you live? Enter a ZIP code to compare varieties using decades of field trials.",
    storySlug: "how-i-built-poaindex",
    name: 'PoaIndex',
    tag: 'Research & information · Private source',
    cardType: 'Research web application',
    directoryMeta: 'Research web application',
    category: 'research-information',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'public-web',
    publicUrl: 'https://www.poaindex.com/',
    publicUrlLabel: 'Visit application',
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: '/blog/how-i-built-poaindex/',
    articleLabel: 'Read engineering notes',
    detailPagePath: '/projects/poaindex/',
    status: 'Active',
    cardVisual: {
      src: '/assets/images/projects/poaindex.jpg',
      width: 1024,
      height: 640,
      alt: 'PoaIndex web application showing ranked turfgrass cultivar research results and NTEP trial evidence for a New Hampshire ZIP code',
    },
    headline: 'Find grass varieties backed by research.',
    summary:
      'Explore historical turfgrass trials and compare cultivars using published research relevant to your location.',
    directorySummary:
      'Turn decades of published National Turfgrass Evaluation Program (NTEP) trials into searchable, ZIP-relevant cultivar comparisons within each grass species.',
    detailedDescription:
      'PoaIndex is a free, no-account web application that lets homeowners and groundskeepers explore historical NTEP trial performance by ZIP code, growing conditions, and grass species.',
    caseStudy: {
      subtitle: 'Find grass varieties backed by regional research.',
      screenshot: {
        src: '/assets/images/projects/poaindex.jpg',
        width: 1024,
        height: 640,
        alt: 'PoaIndex web application showing ranked turfgrass cultivar research results and NTEP trial evidence for a New Hampshire ZIP code',
        caption: 'PoaIndex regional turfgrass cultivar comparison and NTEP evidence results.',
      },
      problem:
        'The National Turfgrass Evaluation Program (NTEP) publishes decades of university turfgrass trial results, but the data is scattered across plain-text tables, HTML files, and PDFs with changing cultivar codes and inconsistent layouts. Comparing how varieties performed near a specific ZIP code meant sorting through dozens of separate reports.',
      whatIBuilt:
        'PoaIndex is a free, no-account web application that lets homeowners and groundskeepers explore historical NTEP trial performance by ZIP code, growing conditions, and grass species.',
      whatItDoes: [
        'Matches a USPS ZIP code to turf zones and nearby NTEP trial locations across cool-season and warm-season species.',
        'Compares cultivars within the same species using historical trial quality records and side-by-side comparisons.',
        'Surfaces observed retail seed and sod producer listings alongside cultivars as optional context.',
      ],
      howItWorks:
        'An offline Node.js and TypeScript ingestion pipeline parses, audits, and normalizes historical NTEP reports and AOSCA cultivar identity records, archiving raw sources in Cloudflare R2. Production serves read-only snapshots from Cloudflare D1 behind Cloudflare Workers and a statically prerendered plus interactive Vite and React frontend.',
      engineeringDecisions:
        'Rankings weight local trial evidence, regional multi-year support, recency, and statistical confidence strictly within each species. Retail and sod availability are attached strictly post-scoring so whether a seed store stocks a variety never alters its research score.',
      availability:
        'Publicly accessible web application, free to use with no account required. Source code is private. Trial rankings reflect historical published research and do not guarantee individual lawn results or constitute purchase recommendations.',
    },
  },

  'esoteric-vernacular': {
    id: 'esoteric-vernacular',
    blurb: "Read a daily Scripture passage alongside a nature photograph and an AI-generated reflection. The site publishes automatically each day.",
    keywords: "faith church Christian devotionals bible",
    name: 'Esoteric Vernacular',
    tag: 'Publishing & creative · Private source',
    cardType: 'Automated publishing · Web',
    directoryMeta: 'Automated publishing web application',
    category: 'publishing-creative',
    projectType: 'independent-application',
    sourceAvailability: 'private',
    license: null,
    publicAvailability: 'public-web',
    publicUrl: 'https://www.esotericvernacular.com/',
    publicUrlLabel: 'Visit website',
    repoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/esoteric-vernacular/',
    status: 'Active · Automated daily publishing',
    cardVisual: {
      src: '/assets/images/projects/esoteric-vernacular.jpg',
      width: 1024,
      height: 640,
      alt: 'Esoteric Vernacular daily devotional website showing a Bible verse, an AI-generated devotional reflection, and a nature photograph backdrop',
    },
    headline: 'A daily moment of Scripture and reflection.',
    summary:
      'A Christian devotional website pairing Scripture, AI-generated reflections, and nature photography through an automated daily publishing system.',
    directorySummary:
      'An automated daily devotional publishing system that selects Scripture passages and nature photography from Google Drive, generates AI devotional reflections with Gemini, optimizes responsive imagery, and publishes daily entries with a searchable archive and random discovery.',
    detailedDescription:
      'Esoteric Vernacular brings together Scripture, nature photography, and short AI-generated devotional reflections in a daily reading experience powered by an automated publishing pipeline.',
    caseStudy: {
      subtitle: 'A daily moment of Scripture and reflection.',
      screenshot: {
        src: '/assets/images/projects/esoteric-vernacular.jpg',
        width: 1024,
        height: 640,
        alt: 'Esoteric Vernacular daily devotional website showing a Bible verse, an AI-generated devotional reflection, and a nature photograph backdrop',
        caption: 'Esoteric Vernacular daily reading experience pairing Scripture, an AI-generated reflection, and nature photography.',
      },
      overview:
        'Esoteric Vernacular brings together Scripture (World English Bible), original nature photography, and short AI-generated devotional reflections in a daily reading experience. Rather than a static devotional site updated by hand, it is an automated content publishing system that selects source photography and verses, generates reflections using Gemini, processes responsive imagery, and publishes new entries on a daily schedule.',
      problem:
        'Maintaining a consistent daily devotional combining original photography and Scripture requires recurring image preparation, selection tracking so verses and photos do not repeat prematurely, text generation, cache rollover, and archive publishing.',
      whatIBuilt:
        'A Next.js and TypeScript publishing platform backed by Firebase and Google Cloud that automates daily devotional generation, responsive image processing, public reading and archive routes, and administrative management.',
      whatItDoes: [
        'Syncs source JPEG photography from a configured Google Drive folder into Cloud Firestore and manages eligible Scripture passages so verses and photographs rotate cleanly.',
        'Runs a scheduled nightly generation pipeline (Firebase Cloud Functions v2) that downloads the selected photograph, produces responsive WebP hero sizes (`2560px`, `1600px`, `1080px`), archive thumbnails (`400px`), and Open Graph JPEGs using `sharp`, and uploads them to Cloud Storage.',
        'Generates a devotional title and short reflection via the Gemini API (with primary/fallback model configuration and Zod output validation) and commits the published entry atomically to Cloud Firestore.',
        'Presents the daily entry over responsive full-bleed photography using a custom Next.js image loader, alongside an archive filterable by year, month, and Scripture book, a `/random` devotional route, and an RSS feed.',
        'Includes a Firebase Auth–protected administrative panel for syncing Google Drive photos, reviewing photo and verse catalogs, editing or previewing devotionals, running manual generations or historical backfills, and inspecting audit logs.',
      ],
      howItWorks:
        'Built with Next.js (App Router), TypeScript, and Tailwind CSS, hosted on Firebase App Hosting (Cloud Run) and backed by Cloud Firestore, Cloud Storage, Firebase Authentication, and Firebase App Check. Scheduled Firebase Cloud Functions v2 run nightly generation and morning publication health checks, with secrets managed in Google Cloud Secret Manager, Cloud Monitoring log-based alerts, and DST-aware midnight Eastern cache rollover plus authenticated tag revalidation.',
      engineeringDecisions:
        'Pre-generating each day’s entry in an atomic Firestore batch write with stale-lock recovery prevents partial publishes and reverts source photo status if a run fails. Generating sized WebP assets during publishing and pairing them with a custom Next.js image loader keeps full-screen nature photography responsive without on-the-fly image resizing.',
      availability:
        'Publicly accessible website at www.esotericvernacular.com, free to read with no account required. Source code is private. Devotional reflections are explicitly AI-generated with Google Gemini from curated Scripture passages and paired with my photography.',
    },
  },

  'snhu-tools': {
    id: 'snhu-tools',
    blurb: "See which courses depend on each other and explore transfer options with this unofficial degree planner for Southern New Hampshire University.",
    keywords: "college university education classes",
    name: 'SNHU Tools',
    tag: 'Research & information · MIT',
    category: 'research-information',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'public-web',
    publicUrl: 'https://snhu-tools.vercel.app',
    publicUrlLabel: 'Visit application',
    repoUrl: 'https://github.com/andrewtryder/snhu-tools',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Active',
    headline: 'Plan your degree with clearer visibility into prerequisites and transfer options.',
    summary:
      'Turns published Southern New Hampshire University catalog data into interactive degree maps, course dependency graphs, and transfer equivalency lookups. Unofficial independent student resource; confirm plans with an academic advisor.',
  },

  'bjs-gas': {
    id: 'bjs-gas',
    blurb: "Compare posted gas prices at BJ’s locations before making a trip to the pump.",
    keywords: "gasoline fuel price",
    name: "BJ's Gas Prices",
    tag: 'Research & information · Public repository',
    category: 'research-information',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: null,
    publicAvailability: 'public-web',
    publicUrl: 'https://bjsgas.andrewtryder.com',
    publicUrlLabel: 'Visit application',
    repoUrl: 'https://github.com/andrewtryder/bjs-gas',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Active',
    headline: "Compare publicly available gas prices across BJ's Wholesale Club locations.",
    summary:
      'Map club fuel stations and review historical price trends collected roughly every two hours. Independent project, not affiliated with BJ’s Wholesale Club.',
  },

  'gdrive-portfolio': {
    id: 'gdrive-portfolio',
    blurb: "Turn a folder of photographs in Google Drive into a searchable portfolio with smaller copies for the web.",
    keywords: "images gallery",
    name: 'Google Drive Photo Portfolio',
    tag: 'Cloudflare Workers · MIT',
    category: 'publishing-creative',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/gdrive-portfolio',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Turn a Google Drive folder into a searchable, web-ready photo catalog.',
    summary:
      'Organizes a photography catalog and creates image derivatives using Google Drive and Cloudflare services.',
  },

  'sunsethue-helper': {
    id: 'sunsethue-helper',
    blurb: "Get sunrise and sunset forecasts automatically, without having to check them every day.",
    keywords: "weather alerts light",
    name: 'SunsetHue Helper',
    tag: 'Cloudflare Workers · MIT',
    category: 'publishing-creative',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'static-demo',
    publicUrl: 'https://andrewtryder.github.io/sunsethue-helper/',
    publicUrlLabel: 'View static demo',
    repoUrl: 'https://github.com/andrewtryder/sunsethue-helper',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Receive sunrise and sunset quality forecasts without checking manually every day.',
    summary:
      'Self-deployable, single-user application on Cloudflare Pages, Workers, D1, Secrets Store, and Access that runs scheduled forecast checks and sends digests or threshold alerts via email, browser push, webhook, and Pushover.',
  },

  'bond-scanner': {
    id: 'bond-scanner',
    blurb: "Scan paper savings bonds with a camera. The Mac reads the serial numbers and issue dates and keeps the records on your computer.",
    keywords: "macos documents OCR private Apple",
    homeSummary: "Point a camera at a paper savings bond. The Mac reads its serial number and issue date, and the records stay on your computer.",
    name: 'Bond Scanner',
    tag: 'macOS application · MIT',
    cardType: 'macOS',
    directoryMeta: 'macOS application · MIT',
    category: 'native-macos',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/bondscanner-macos',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/bond-scanner/',
    status: 'Open source',
    headline: 'Digitize paper savings bonds privately on your Mac.',
    summary:
      'Digitize and organize paper savings bonds on your Mac without uploading sensitive financial information to the cloud.',
    directorySummary:
      'Captures U.S. Series E, EE, and I paper savings bonds with a Mac webcam or iPhone Continuity Camera, extracts series, denomination, serial numbers, and issue dates with Apple Vision OCR, and stores everything locally in SQLite with CSV and JSON exports.',
    caseStudy: {
      subtitle: 'Digitize paper savings bonds privately on your Mac.',
      screenshot: {
        src: '/assets/images/projects/bondscanner-demo.jpg',
        width: 1100,
        height: 800,
        alt: 'Bond Scanner database with six clearly labeled demonstration records awaiting review',
        caption: 'Bond Scanner database with synthetic demonstration records; the camera was disabled for this capture.',
      },
      problem:
        'Paper U.S. savings bonds often sit in drawers or safe deposit boxes for decades. Typing serial numbers, issue dates, and denominations into spreadsheets by hand is slow and error-prone, and uploading scans containing names or Social Security numbers to third-party cloud OCR services creates unnecessary privacy risk.',
      whatIBuilt:
        'Bond Scanner is a native Swift application for macOS that uses a connected webcam, document camera, or iPhone Continuity Camera to photograph paper Series E, Series EE, and Series I bonds and organize them into a local inventory.',
      whatItDoes: [
        'Automatically detects bond edges with AVFoundation and captures high-resolution frames once the image stabilizes.',
        'Extracts series, denomination ($10 to $10,000), serial number, issue date, and cancellation stamps using Apple Vision OCR.',
        'Flags uncertain or missing fields in a review workbench with a 2.8x magnifying loupe, zoom/pan, and optional on-device Apple Intelligence assistance where supported.',
        'Checks for duplicates and keeps WAL-backed SQLite storage alongside live CSV (with formula-injection sanitization) and JSON exports.',
      ],
      howItWorks:
        'Written in native Swift using AppKit, AVFoundation, Apple Vision, and local SQLite. Original images, database files, and exports stay inside a user-chosen local folder (`~/BondScans/` by default), which can live on an encrypted volume or external drive.',
      engineeringDecisions:
        'All image capture, OCR, optional on-device AI character resolution, and database storage execute locally on the Mac with zero network transmission. Real paper bonds often have faded ink or overlapping stamps, so the review workflow pairs automated Treasury-format validation with visual magnification rather than trusting OCR blindly.',
      availability:
        'Requires macOS 14.0 (Sonoma) or newer on Apple Silicon or Intel Macs, plus a built-in, USB, or iPhone Continuity Camera. Open source under the MIT License; currently built from source using `./build.sh --install` or Xcode/XcodeGen (no precompiled release download is published yet).',
    },
  },

  'sunsethue-macos': {
    id: 'sunsethue-macos',
    blurb: "Check sunrise and sunset forecasts for favorite photo spots from the Mac menu bar. Get a heads-up when the light looks promising.",
    keywords: "Mac Apple forecast photography camera",
    previewImage: "/assets/images/projects/sunset.png",
    homeSummary: "Before I pack my camera, I can check the sunrise and sunset forecasts for my favorite spots right from my Mac’s menu bar.",
    name: 'SunsetHue for macOS',
    tag: 'macOS application · MIT',
    cardType: 'Menu bar app',
    directoryMeta: 'macOS application · MIT',
    category: 'native-macos',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'open-source-download',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/sunsethue-macos',
    downloadUrl: 'https://github.com/andrewtryder/sunsethue-macos/releases/latest',
    downloadLabel: 'Download for macOS',
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/sunsethue-macos/',
    status: 'Open source',
    headline: 'Know when the light is worth heading out for.',
    summary:
      'Check sunrise and sunset quality forecasts for your favorite locations from the menu bar.',
    directorySummary:
      'Unofficial native macOS menu-bar and multi-day forecast app for SunsetHue. Track sunrise and sunset quality scores, cloud layers, and golden/blue hour windows across saved locations with configurable threshold alerts and Keychain API key storage.',
    caseStudy: {
      subtitle: 'Know when the light is worth heading out for.',
      problem:
        'Good landscape light rarely happens by accident. Checking separate web forecasts for multiple locations before dawn or dusk adds friction when you just want to know whether conditions look promising enough to pack a camera.',
      whatIBuilt:
        'SunsetHue for macOS is an unofficial native Swift macOS menu-bar app and multi-day forecast viewer built around the SunsetHue developer API.',
      whatItDoes: [
        'Displays current and upcoming sunrise/sunset quality badges for multiple saved locations in the menu bar.',
        'Shows 1 to 3 days of forecast cards with low, medium, and high cloud layers, temperature, humidity, visibility, direction, and golden/blue hour times.',
        'Refreshes in the background via `NSBackgroundActivityScheduler`, supports Launch at Login, and sends per-location notifications when forecasts cross your chosen quality threshold.',
      ],
      howItWorks:
        'Compiled as a universal binary for Apple Silicon and Intel Macs running macOS 15 or newer. Stores your SunsetHue API key exclusively in the macOS login Keychain, keeps location caches locally under Application Support, and includes zero telemetry or analytics SDKs.',
      engineeringDecisions:
        'Keeping credentials in the macOS Keychain and providing privacy-safe diagnostic exports lets users troubleshoot forecast issues without exposing personal locations or API keys. Distributed directly via GitHub Releases as an unsigned universal DMG rather than through the Mac App Store.',
      availability:
        'Requires macOS 15 or newer (Apple Silicon or Intel) and a SunsetHue API key from `sunsethue.com/dev-api`. Unofficial client, not endorsed by SunsetHue or Apple, and not on the Mac App Store. Free unsigned DMG download on GitHub Releases (requires one-time Gatekeeper Open Anyway approval); MIT-licensed source.',
    },
  },

  docknet: {
    id: 'docknet',
    blurb: "See whether your Mac is using Ethernet or Wi-Fi at a glance, right in the menu bar.",
    keywords: "macos network internet",
    name: 'DockNet',
    tag: 'macOS utility · MIT',
    cardType: 'Menu bar utility',
    directoryMeta: 'macOS utility',
    category: 'native-macos',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'open-source-download',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/docknet',
    downloadUrl: 'https://github.com/andrewtryder/docknet/releases/latest',
    downloadLabel: 'Download for macOS',
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/docknet/',
    status: 'Open source',
    headline: 'Know whether your Mac is using Ethernet or Wi-Fi.',
    summary:
      'See at a glance whether your Mac is connected over Ethernet or Wi-Fi, without changing routing, Wi-Fi settings, or VPN tunnels.',
    directorySummary:
      'Native Swift menu bar utility that shows the active physical connection and optionally notifies you when it switches, while leaving macOS routing, Wi-Fi, and VPN/Tailscale overlays completely untouched.',
    caseStudy: {
      subtitle: 'Know whether your Mac is using Ethernet or Wi-Fi.',
      problem:
        'When docking and undocking a MacBook between wired Ethernet and Wi-Fi, macOS switches routes automatically — but the standard menu bar doesn’t make it obvious which physical interface is actually carrying traffic, especially when a VPN or Tailscale tunnel is active.',
      whatIBuilt:
        'DockNet is a lightweight native Swift menu bar utility that observes physical network adapters (built-in Wi-Fi plus USB, Thunderbolt dock, and monitor Ethernet) and makes the active physical link easy to see.',
      whatItDoes: [
        'Shows Compact or Detailed menu bar status for your active Ethernet or Wi-Fi interface and IP address.',
        'Ignores `utun`, VPN, and Tailscale overlay interfaces so notifications reflect real physical link changes.',
        'Sends optional macOS notifications when your Mac transitions between Ethernet and Wi-Fi.',
      ],
      howItWorks:
        'Native Swift macOS app running unprivileged in user space. Pre-built Apple Silicon (`arm64`) DMGs are published on GitHub Releases alongside SHA-256 checksums, and the checked-in Xcode project builds locally from source.',
      engineeringDecisions:
        'DockNet intentionally observes macOS networking instead of controlling failover itself. It never disables Wi-Fi, rewrites routing tables, interferes with VPN tunnels, or installs a privileged network daemon — macOS handles failover while DockNet makes the result visible.',
      availability:
        'MIT-licensed open-source software with a public GitHub repository. Pre-built Apple Silicon (`arm64`) DMGs are ad-hoc signed and not notarized, so first launch requires one-time approval in macOS Privacy & Security settings, or you can build locally with Xcode.',
    },
  },

  'netwatcher-unifi': {
    id: 'netwatcher-unifi',
    blurb: "Get notified when an unfamiliar device joins your UniFi network and look up when it was connected.",
    keywords: "wifi self hosted infrastructure",
    name: 'NetWatcher for UniFi',
    tag: 'Self-hosted · Docker · MIT',
    cardType: 'Self-hosted',
    directoryMeta: 'Self-hosted · Docker · MIT',
    category: 'systems-infrastructure',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/unifi-netwatcher',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/netwatcher-unifi/',
    status: 'Open source',
    headline: 'Know when unfamiliar devices appear on your network.',
    summary:
      'Know when unfamiliar devices join your UniFi network, review each device’s connection history, and receive optional alerts.',
    directorySummary:
      'Self-hosted dashboard and alert monitor for UniFi Network controllers. Track new MAC addresses, keep a local SQLite history of connections and Wi-Fi roaming, trust or ignore known devices, and send Pushover or webhook notifications.',
    caseStudy: {
      subtitle: 'Know when unfamiliar devices appear on your network.',
      problem:
        'A busy home or small-office network accumulates dozens of phones, IoT sensors, and appliances. Noticeable changes — an unfamiliar MAC address joining, or a device dropping and roaming — are easy to miss inside a full controller interface.',
      whatIBuilt:
        'NetWatcher for UniFi is a self-hosted web dashboard and polling monitor that watches a UniFi Network controller and alerts you when unfamiliar devices appear.',
      whatItDoes: [
        'Polls client inventory from your existing UniFi controller without running a separate network scanner.',
        'Lets you mark detected devices as trusted or ignored and inspect per-device connection, disconnect, IP change, and AP roaming timelines.',
        'Sends optional alerts via Pushover and generic webhooks, with optional client blocking (including dry-run mode) on the legacy UniFi API.',
      ],
      howItWorks:
        'Built in Python with a Tailwind-styled local web interface and persistent SQLite storage. Packaged as a non-root single Docker container (`docker compose up -d`) and accompanied by an installer script for an unprivileged Debian LXC container on Proxmox VE. Designed for one UniFi controller and site per instance.',
      engineeringDecisions:
        'Polling the UniFi Network controller’s current client inventory instead of relying on controller historical statistics keeps NetWatcher’s own SQLite timeline intact across UniFi OS and Network 11.x database changes, while running non-root inside Docker keeps local deployment straightforward.',
      availability:
        'MIT-licensed open-source repository. Self-hosted via Docker Compose or Proxmox VE LXC. Requires access to a UniFi Network controller (tested through UniFi Network 11.x using the legacy API and supporting official API keys where available).',
    },
  },

  'unifi-protect-assistant': {
    id: 'unifi-protect-assistant',
    blurb: "Review camera events, reports, and diagnostics in a private dashboard.",
    keywords: "network camera security",
    name: 'UniFi Protect Assistant',
    tag: 'Cloudflare Workers · MIT',
    category: 'systems-infrastructure',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/unifi-protect-assistant',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Organize UniFi Protect events into a private dashboard with reporting and diagnostics.',
    summary:
      'Receives UniFi Protect alerts and presents event and presence history in a protected dashboard.',
  },

  'cyberpower-ups': {
    id: 'cyberpower-ups',
    blurb: "Check battery charge and remaining backup time directly over USB on Apple Silicon Macs and Linux.",
    keywords: "C++ macos power supply hardware",
    storySlug: "cyberpower-ups",
    name: 'CyberPower UPS',
    tag: 'C++17 library & CLI · MIT',
    cardType: 'macOS & Linux',
    directoryMeta: 'C++17 library & CLI · MIT',
    category: 'systems-infrastructure',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/cyberpower-ups',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: '/projects/cyberpower-ups/',
    status: 'Open source',
    headline: 'Communicate directly with supported CyberPower UPS hardware without legacy vendor software.',
    summary:
      'Monitor supported CyberPower UPS hardware natively on Apple Silicon Macs and Linux, using a library and command-line tool built through protocol reverse engineering.',
    directorySummary:
      'Modern C++17 library, C API, and `cpups` command-line tool for reading UPS telemetry over USB HID and serial on Apple Silicon macOS and Linux.',
    caseStudy: {
      subtitle: 'Communicate directly with supported CyberPower UPS hardware without legacy vendor software.',
      problem:
        'CyberPower’s official PowerPanel Personal software relies on legacy x86_64 drivers and proprietary runtime components, leaving Apple Silicon Macs and lightweight Linux setups without a simple, native way to read UPS telemetry or integrate it into scripts.',
      whatIBuilt:
        'cyberpower-ups is a C++17 library, pure C API, and command-line utility (`cpups`) built by reverse-engineering the vendor communication protocol for direct USB HID and serial access.',
      whatItDoes: [
        'Reads battery capacity, runtime estimate, input/output voltage, output load, AC power state, and cycle count.',
        'Supports JSON output (`--json`) and continuous monitoring (`--monitor`) from the `cpups` CLI, plus selected hardware controls where supported.',
        'Installs with CMake and `pkg-config` metadata so other C and C++ programs can link against it directly.',
      ],
      howItWorks:
        'Uses native IOKit HID and POSIX serial on macOS, and `hidraw` HID and POSIX serial on Linux. Windows currently ships as a portable offline build stub without physical hardware transport. Physically validated against a CyberPower CP1500PFCLCDa over USB HID on both Apple Silicon macOS and ARM64 Ubuntu.',
      engineeringDecisions:
        'Because CyberPower’s recovered HID Feature report IDs are model-specific and a shared vendor ID does not guarantee uniform behavior across models, the repository documents exactly which hardware and transports have been physically verified versus tested offline.',
      availability:
        'MIT-licensed open-source repository. Source-only releases via GitHub Releases (built with CMake 3.16+ and a C++17 compiler). Independent project, not affiliated with or supported by Cyber Power Systems, Inc.',
    },
  },

  'plex-cast-bridge': {
    id: 'plex-cast-bridge',
    blurb: "Play music from your own Plex library on Google Home, Nest, and Chromecast speakers over the local network.",
    keywords: "audio music self hosted",
    storySlug: "plex-cast-bridge",
    name: 'Plex Cast Bridge',
    tag: 'Self-hosted · Docker · MIT',
    category: 'systems-infrastructure',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/plex-cast-bridge',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Play music from your own Plex library on Google Home and Chromecast speakers.',
    summary:
      'Self-hosted Docker web app for browsing a Plex music library and streaming to Google Home, Nest, and Chromecast speakers without Home Assistant. Includes optional Gemini-powered radio mixes and optional Google Home voice playback controls (pause/next) via your own Google Cloud project.',
  },

  'car-part-watcher': {
    id: 'car-part-watcher',
    blurb: "Save a search for a used car part and get notified when a matching listing appears or changes.",
    keywords: "automotive inventory alerts automation",
    name: 'Car Part Watcher',
    tag: 'Deno & React · Public repository',
    category: 'automation-productivity',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: null,
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/car-part-watcher',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Public repository',
    headline: 'Stop repeating the same searches for used vehicle parts.',
    summary:
      'Deno-powered operations console with a React and Vite web UI that runs saved Car-Part searches on a schedule using browser automation, reconciles inventory in PostgreSQL, and sends notifications when new or changed listings appear.',
  },

  'telegram-finance-bot': {
    id: 'telegram-finance-bot',
    blurb: "Look up stock prices, market indexes, and charts in a Telegram conversation.",
    keywords: "finance crypto",
    name: 'Telegram Financial Bot',
    tag: 'Python · Serverless · MIT',
    category: 'automation-productivity',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/telegram-finance-bot',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Look up stock quotes, indices, crypto, and charts directly in Telegram.',
    summary:
      'Lightweight, stateless Python Telegram bot (running on Cloudflare Workers Python or Docker/Railway) for regular and extended-hours stock quotes, market indices, crypto quotes, company fundamentals, and PNG price charts without requiring a database.',
  },

  'chrome-delete-facebook-messages': {
    id: 'chrome-delete-facebook-messages',
    blurb: "Manage and remove Messenger conversations from your browser with a Chrome extension.",
    keywords: "messaging social media",
    name: 'Delete Facebook Messages',
    tag: 'Chrome extension · MIT',
    category: 'automation-productivity',
    projectType: 'tool',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'open-source-download',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/chrome-delete-facebook-messages',
    downloadUrl: 'https://github.com/andrewtryder/chrome-delete-facebook-messages/releases/latest',
    downloadLabel: 'Download release',
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Manage Facebook Messenger conversations locally from your browser.',
    summary:
      'Manifest V3 Chrome extension for archiving, restoring, or permanently deleting Messenger and Marketplace conversations in bulk. Includes a dry-run preview mode, run limits, and explicit confirmation before permanent deletion.',
  },

  'py-herohealth': {
    id: 'py-herohealth',
    blurb: "Connect a Python application to a Hero medication dispenser to read status and refill information.",
    keywords: "developer pills library health",
    name: 'Hero Health Python SDK',
    tag: 'Python · PyPI · MIT',
    category: 'developer-libraries',
    projectType: 'library',
    sourceAvailability: 'public',
    license: 'MIT',
    publicAvailability: 'source-only',
    publicUrl: 'https://pypi.org/project/herohealth/',
    publicUrlLabel: 'View on PyPI',
    repoUrl: 'https://github.com/andrewtryder/py-herohealth',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Connect Python scripts and apps to Hero medication dispenser data.',
    summary:
      'Unofficial typed Python SDK and CLI (published on PyPI as `herohealth`) for authenticating with the HeroConnect cloud API, managing token refresh, and reading scheduled doses, medication configs, and dispenser status.',
  },

  'catholic-mass-readings': {
    id: 'catholic-mass-readings',
    blurb: "Add daily Mass readings to a website or application using structured text and TypeScript.",
    keywords: "library developer faith church bible JSON",
    name: 'Catholic Mass Readings',
    tag: 'TypeScript · npm · Apache-2.0',
    category: 'developer-libraries',
    projectType: 'library',
    sourceAvailability: 'public',
    license: 'Apache-2.0',
    publicAvailability: 'source-only',
    publicUrl: null,
    publicUrlLabel: null,
    repoUrl: 'https://github.com/andrewtryder/catholic-mass-readings',
    downloadUrl: null,
    downloadLabel: null,
    articleUrl: null,
    articleLabel: null,
    detailPagePath: null,
    status: 'Open source',
    headline: 'Access daily Catholic Mass readings in structured JSON and TypeScript.',
    summary:
      'Library and CLI (`catholic-mass-readings` on npm) for fetching daily and Sunday readings, responsorial psalms, alleluia verses, and Scripture citations from published USCCB pages.',
  },
};

export const PROJECT_CATEGORIES = [
  {
    "id": "local",
    "title": "Local & community",
    "projectIds": [
      "nh-fuel-watch",
      "nh-kids-events",
      "granite-state-catholic",
      "muni-monitor"
    ]
  },
  {
    "id": "research",
    "title": "Research & comparisons",
    "projectIds": [
      "poaindex",
      "snhu-tools",
      "bjs-gas",
      "car-part-watcher"
    ]
  },
  {
    "id": "creative",
    "title": "Photography & publishing",
    "projectIds": [
      "sunsethue-macos",
      "esoteric-vernacular",
      "gdrive-portfolio",
      "sunsethue-helper"
    ]
  },
  {
    "id": "everyday",
    "title": "Everyday tools",
    "projectIds": [
      "bond-scanner",
      "docknet",
      "plex-cast-bridge",
      "telegram-finance-bot",
      "chrome-delete-facebook-messages"
    ]
  },
  {
    "id": "home-automation",
    "title": "Home automation",
    "projectIds": [
      "ha-smart-oil-gauge",
      "ha-eversource",
      "ha-ecowater-cloud",
      "ha-herohealth",
      "ha-iguardstove",
      "ha-xfinity",
      "ha-voipms",
      "ha-sunsethue",
      "ha-ebay",
      "ha-usccb-daily-readings"
    ]
  },
  {
    "id": "systems",
    "title": "Systems & libraries",
    "projectIds": [
      "netwatcher-unifi",
      "cyberpower-ups",
      "unifi-protect-assistant",
      "py-herohealth",
      "catholic-mass-readings"
    ]
  }
];

export const HOME_ASSISTANT_INTEGRATIONS = [
  {
    name: 'Smart Oil Gauge',
    repo: 'ha-smart-oil-gauge',
    blurb: "See how much heating oil is left in the tank and estimate when you’ll need a refill.",
    keywords: "heating fuel",
    previewImage: "/assets/images/projects/oil.png",
    license: 'MIT',
    description:
      'Track heating oil tank levels, estimated daily consumption, refills, and projected runout dates in Home Assistant.',
  },
  {
    name: 'Eversource Rates',
    repo: 'ha-eversource',
    blurb: "Track electricity supply and delivery rates in your energy dashboard, with optional outage updates.",
    keywords: "power energy utility",
    license: 'MIT',
    description:
      'Bring published Eversource residential supply and delivery tariffs into the Home Assistant Energy dashboard, with optional municipal outage reporting.',
  },
  {
    name: 'EcoWater Cloud',
    repo: 'ha-ecowater-cloud',
    blurb: "Check a water softener’s salt level, water use, and next regeneration cycle.",
    keywords: "water treatment",
    license: 'MIT',
    description:
      'Read-only monitoring for water usage, salt levels, estimated days remaining, and regeneration status on compatible EcoWater softeners.',
  },
  {
    name: 'VoIP.ms',
    repo: 'ha-voipms',
    blurb: "See call activity and account balance, and connect text messages to home automations.",
    keywords: "sms phone",
    license: 'MIT',
    description:
      'Monitor account balance, call activity, and SIP subaccount registration status, with inbound SMS webhooks and outbound SMS actions.',
  },
  {
    name: 'iGuardStove',
    repo: 'ha-iguardstove',
    blurb: "Check stove activity, temperature, and lockout status from a home dashboard.",
    keywords: "kitchen iguardfire",
    license: 'MIT',
    description:
      'Monitor iGuardStove and iGuardFire activity, temperature, and lockout state. Optional Master Lock controls are disabled by default, with remote unlock gated behind an explicit separate setting.',
  },
  {
    name: 'SunsetHue',
    repo: 'ha-sunsethue',
    blurb: "Bring sunrise and sunset forecasts, cloud cover, and golden hour times into your home dashboard.",
    keywords: "photography weather light",
    license: 'MIT',
    description:
      'Bring multi-day sunrise and sunset quality forecasts, cloud coverage, event azimuth, and golden/blue hour windows into Home Assistant.',
  },
  {
    name: 'Xfinity',
    repo: 'ha-xfinity',
    blurb: "Track internet outages, scheduled maintenance, usage, and billing in one place.",
    keywords: "comcast network",
    license: 'MIT',
    description:
      'Unofficial integration for monitoring residential service outages, scheduled maintenance, monthly internet usage, and billing status.',
  },
  {
    name: 'eBay',
    repo: 'ha-ebay',
    blurb: "Keep an eye on watched items, bids, listings, and recent sales.",
    keywords: "shopping",
    license: 'MIT',
    description:
      'Unofficial read-only integration for tracking watched items, bids, active listings, recent sales, and optional seller account metrics.',
  },
  {
    name: 'Hero Health',
    repo: 'ha-herohealth',
    blurb: "See when the pill dispenser needs a refill and which doses are coming up.",
    keywords: "prescription pills medication",
    storySlug: "herohealth-home-assistant",
    license: 'MIT',
    description:
      'Monitor Hero medication dispenser status, scheduled doses, adherence, and refill alerts, with separate safety-gated dispense controls.',
  },
  {
    name: 'USCCB Daily Readings',
    repo: 'ha-usccb-daily-readings',
    blurb: "Display the day’s Catholic Mass readings and links to the full text.",
    keywords: "church faith bible scripture",
    license: 'MIT',
    description:
      'Display daily Catholic Mass reading citations and links from the official USCCB RSS feed with midnight refresh and optional full-text attributes.',
  },
];
