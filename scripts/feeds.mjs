// Sources watched by the automatic news wire (site/feed.json).
// region: "fr" | "eu" | "intl".
// kind: "primary" = the organization's own publication; "press" = trade or news coverage;
//   "search" = a Google News query (each item keeps its real publisher).
// filter: true keeps only items that match at least one topic; an array keeps only items matching one of those topics.
// urls: tried in order; the first one that returns a parsable feed wins.
// type: "sedia" = EU Funding & Tenders search API (open and forthcoming calls) instead of RSS.
// Search feeds try Bing News first; Google News rejects requests from GitHub's servers.
// Not watched because they publish no reachable feed (checked Nov 2026): Anthropic, ARPA-E, FERC, IEA, CRE, RTE,
// Ministère de l'Économie, EIC, CORDIS, ENTSO-E, ASML, Schneider Electric, Orange, Dassault Systèmes.

export const feeds = [
  // Founding and indexed sources
  { name: "Y Combinator", region: "intl", kind: "primary", urls: ["https://www.ycombinator.com/blog/rss/"] },
  { name: "OpenAI", region: "intl", kind: "primary", filter: true, urls: ["https://openai.com/news/rss.xml", "https://openai.com/blog/rss.xml"] },
  { name: "NLnet", region: "intl", kind: "primary", urls: ["https://nlnet.nl/feed.atom", "https://nlnet.nl/news/feed.rss"] },
  { name: "Google", region: "intl", kind: "primary", filter: true, urls: ["https://blog.google/rss/"] },
  { name: "Google Cloud", region: "intl", kind: "primary", filter: true, urls: ["https://cloudblog.withgoogle.com/rss/"] },
  { name: "Microsoft", region: "intl", kind: "primary", filter: true, urls: ["https://blogs.microsoft.com/feed/"] },
  { name: "AWS", region: "intl", kind: "primary", filter: true, urls: ["https://aws.amazon.com/blogs/aws/feed/"] },
  { name: "Cloudflare", region: "intl", kind: "primary", filter: true, urls: ["https://blog.cloudflare.com/rss/"] },
  { name: "Meta", region: "intl", kind: "primary", filter: true, urls: ["https://about.fb.com/feed/"] },
  { name: "Apple", region: "intl", kind: "primary", filter: true, urls: ["https://www.apple.com/newsroom/rss-feed.rss"] },
  { name: "NVIDIA", region: "intl", kind: "primary", filter: true, urls: ["https://nvidianews.nvidia.com/releases.xml"] },
  { name: "AMD", region: "intl", kind: "primary", filter: true, urls: ["https://ir.amd.com/news-events/press-releases/rss", "https://www.amd.com/en/newsroom.rss"] },
  { name: "PyTorch Foundation", region: "intl", kind: "primary", urls: ["https://pytorch.org/feed.xml", "https://pytorch.org/feed/"] },
  { name: "CNCF", region: "intl", kind: "primary", filter: true, urls: ["https://www.cncf.io/feed/"] },
  { name: "MLCommons", region: "intl", kind: "primary", urls: ["https://mlcommons.org/feed/"] },
  { name: "Mozilla Foundation", region: "intl", kind: "primary", filter: true, urls: ["https://foundation.mozilla.org/en/blog/rss/"] },
  { name: "Boston Dynamics", region: "intl", kind: "primary", urls: ["https://bostondynamics.com/feed/"] },
  { name: "PJM", region: "intl", kind: "primary", urls: ["https://insidelines.pjm.com/feed/"] },
  { name: "RMI", region: "intl", kind: "primary", filter: true, urls: ["https://rmi.org/feed/"] },
  { name: "NIST", region: "intl", kind: "primary", filter: true, urls: ["https://www.nist.gov/news-events/news/rss.xml"] },
  { name: "Bank of England", region: "intl", kind: "primary", filter: true, urls: ["https://www.bankofengland.co.uk/rss/news"] },
  { name: "TrendForce", region: "intl", kind: "press", filter: true, urls: ["https://www.trendforce.com/news/feed/"] },

  // New sources: grid, energy and data-center coverage behind the radar theses
  { name: "U.S. Department of Energy", region: "intl", kind: "primary", filter: true, urls: ["https://www.energy.gov/rss/newsroom.xml", "https://www.energy.gov/rss.xml"] },
  { name: "Utility Dive", region: "intl", kind: "press", filter: true, urls: ["https://www.utilitydive.com/feeds/news/"] },
  { name: "DatacenterDynamics", region: "intl", kind: "press", filter: true, urls: ["https://www.datacenterdynamics.com/en/rss/"] },
  { name: "SemiAnalysis", region: "intl", kind: "press", urls: ["https://semianalysis.com/feed/", "https://www.semianalysis.com/feed"] },
  { name: "TechCrunch", region: "intl", kind: "press", filter: true, urls: ["https://techcrunch.com/category/startups/feed/"] },


  // Europe: institutions, funding programmes and regulators
  { name: "EU Funding & Tenders", region: "eu", kind: "primary", type: "sedia", urls: ["https://api.tech.ec.europa.eu/search-api/prod/rest/search"] },
  { name: "European Commission", region: "eu", kind: "primary", filter: true, urls: ["https://ec.europa.eu/commission/presscorner/api/rss?language=en", "https://ec.europa.eu/commission/presscorner/home/en/rss"] },
  { name: "Commission · Digital strategy", region: "eu", kind: "primary", urls: ["https://digital-strategy.ec.europa.eu/en/rss.xml", "https://digital-strategy.ec.europa.eu/en/news/rss.xml"] },
  { name: "European Central Bank", region: "eu", kind: "primary", filter: true, urls: ["https://www.ecb.europa.eu/rss/press.html"] },
  { name: "EU calls for proposals", region: "eu", kind: "search", urls: ["https://www.bing.com/news/search?q=%22call%20for%20proposals%22%20%28%22European%20Commission%22%20OR%20%22Horizon%20Europe%22%20OR%20EIC%20OR%20%22Digital%20Europe%22%29&format=rss&setlang=en&cc=GB", "https://news.google.com/rss/search?q=%22call%20for%20proposals%22%20%28%22European%20Commission%22%20OR%20%22Horizon%20Europe%22%20OR%20EIC%20OR%20%22Digital%20Europe%22%29%20when%3A30d&hl=en-GB&gl=GB&ceid=GB:en"] },

  // France: public funders, regulators and business press
  { name: "ANR · appels à projets", region: "fr", kind: "primary", urls: ["https://anr.fr/rss/?aap"] },
  { name: "Bpifrance", region: "fr", kind: "primary", urls: ["https://www.bpifrance.fr/rss.xml", "https://www.bpifrance.fr/nos-actualites/rss.xml"] },
  { name: "ADEME", region: "fr", kind: "primary", urls: ["https://presse.ademe.fr/feed", "https://www.ademe.fr/feed/"] },
  { name: "EDF", region: "fr", kind: "primary", filter: true, urls: ["https://www.edf.fr/tous-les-communiques/feed"] },
  { name: "La French Tech", region: "fr", kind: "primary", urls: ["https://lafrenchtech.gouv.fr/fr/feed/", "https://lafrenchtech.gouv.fr/feed/"] },
  { name: "Les Echos", region: "fr", kind: "press", filter: true, urls: ["https://services.lesechos.fr/rss/les-echos-entreprises.xml", "https://syndication.lesechos.fr/rss/rss_industrie-services.xml"] },
  { name: "L'Usine Nouvelle", region: "fr", kind: "press", filter: true, urls: ["https://www.usinenouvelle.com/rss/"] },
  { name: "Maddyness", region: "fr", kind: "press", filter: true, urls: ["https://www.maddyness.com/feed/"] },
  { name: "Appels à projets", region: "fr", kind: "search", urls: ["https://www.bing.com/news/search?q=%22appel%20%C3%A0%20projets%22%20%28Bpifrance%20OR%20%22France%202030%22%20OR%20ADEME%20OR%20%22Commission%20europ%C3%A9enne%22%20OR%20ANR%29&format=rss&setlang=fr&cc=FR", "https://news.google.com/rss/search?q=%22appel%20%C3%A0%20projets%22%20%28Bpifrance%20OR%20%22France%202030%22%20OR%20ADEME%20OR%20%22Commission%20europ%C3%A9enne%22%20OR%20ANR%29%20when%3A30d&hl=fr&gl=FR&ceid=FR:fr"] },
  { name: "Banque de France", region: "fr", kind: "search", urls: ["https://www.bing.com/news/search?q=%22Banque%20de%20France%22%20%28enqu%C3%AAte%20OR%20conjoncture%20OR%20entreprises%20OR%20appel%29&format=rss&setlang=fr&cc=FR", "https://news.google.com/rss/search?q=%22Banque%20de%20France%22%20%28enqu%C3%AAte%20OR%20conjoncture%20OR%20entreprises%20OR%20appel%29%20when%3A30d&hl=fr&gl=FR&ceid=FR:fr"] },

  // Earnings: bottlenecks companies report in results and calls
  { name: "STMicroelectronics", region: "eu", kind: "primary", filter: ["earnings", "bottlenecks"], urls: ["https://newsroom.st.com/rss/"] },
  { name: "SAP", region: "eu", kind: "primary", filter: ["earnings", "bottlenecks"], urls: ["https://news.sap.com/feed/"] },
  { name: "Siemens", region: "eu", kind: "primary", filter: ["earnings", "bottlenecks"], urls: ["https://press.siemens.com/global/en/rss.xml"] },
  { name: "Capgemini", region: "fr", kind: "primary", filter: ["earnings", "bottlenecks"], urls: ["https://www.capgemini.com/news/feed/", "https://www.capgemini.com/feed/"] },
  { name: "Résultats : goulots signalés", region: "fr", kind: "search", urls: ["https://www.bing.com/news/search?q=%28r%C3%A9sultats%20OR%20%22chiffre%20d%27affaires%22%20OR%20trimestre%29%20%28p%C3%A9nurie%20OR%20%22goulot%20d%27%C3%A9tranglement%22%20OR%20%22contraintes%20d%27approvisionnement%22%20OR%20%22capacit%C3%A9s%20de%20production%22%29&format=rss&setlang=fr&cc=FR", "https://news.google.com/rss/search?q=%28r%C3%A9sultats%20OR%20%22chiffre%20d%27affaires%22%20OR%20trimestre%29%20%28p%C3%A9nurie%20OR%20%22goulot%20d%27%C3%A9tranglement%22%20OR%20%22contraintes%20d%27approvisionnement%22%20OR%20%22capacit%C3%A9s%20de%20production%22%29%20when%3A30d&hl=fr&gl=FR&ceid=FR:fr"] },
  { name: "European earnings: constraints", region: "eu", kind: "search", urls: ["https://www.bing.com/news/search?q=%28ASML%20OR%20Schneider%20OR%20Siemens%20OR%20STMicroelectronics%20OR%20Infineon%20OR%20%22Air%20Liquide%22%20OR%20Legrand%20OR%20Nokia%20OR%20%22Siemens%20Energy%22%29%20%28results%20OR%20earnings%29%20%28shortage%20OR%20bottleneck%20OR%20constraints%20OR%20%22lead%20times%22%29&format=rss&setlang=en&cc=GB", "https://news.google.com/rss/search?q=%28ASML%20OR%20Schneider%20OR%20Siemens%20OR%20STMicroelectronics%20OR%20Infineon%20OR%20%22Air%20Liquide%22%20OR%20Legrand%20OR%20Nokia%20OR%20%22Siemens%20Energy%22%29%20%28results%20OR%20earnings%29%20%28shortage%20OR%20bottleneck%20OR%20constraints%20OR%20%22lead%20times%22%29%20when%3A30d&hl=en-GB&gl=GB&ceid=GB:en"] },
  { name: "Earnings calls: bottlenecks", region: "intl", kind: "search", urls: ["https://www.bing.com/news/search?q=%22earnings%20call%22%20%28bottleneck%20OR%20shortage%20OR%20%22supply%20constraints%22%20OR%20%22capacity%20constraints%22%20OR%20%22power%20constraints%22%29&format=rss&setlang=en&cc=GB", "https://news.google.com/rss/search?q=%22earnings%20call%22%20%28bottleneck%20OR%20shortage%20OR%20%22supply%20constraints%22%20OR%20%22capacity%20constraints%22%20OR%20%22power%20constraints%22%29%20when%3A30d&hl=en-GB&gl=GB&ceid=GB:en"] }
];

// Topic ids grid…agents match the macro radar theses in site/macro.js.
// A "derived" topic is added when an item has all the listed topics.
export const topics = {
  "earnings-bottleneck": { label: "Bottlenecks in earnings", derived: ["earnings", "bottlenecks"] },
  bottlenecks: { label: "Bottlenecks reported", words: ["bottleneck", "shortage", "supply constraint", "capacity constraint", "power constraint", "constrained", "lead time", "sold out", "goulot", "pénurie", "contraintes d'approvisionnement", "tensions sur", "délais de livraison", "saturation", "manque de capacité"] },
  earnings: { label: "Earnings & results", words: ["earnings", "quarterly results", "first quarter", "second quarter", "third quarter", "fourth quarter", "Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026", "first half", "half-year", "full-year", "annual results", "fiscal 2026", "fiscal 2027", "guidance", "résultats", "chiffre d'affaires", "trimestre", "semestriel", "premier semestre", "exercice 2026"] },
  grid: { label: "Grid connection", words: ["grid", "interconnect", "transmission", "substation", "large load", "utility", "utilities", "ferc", "tariff", "megawatt", "gigawatt", "power plant", "nuclear", "gas turbine", "curtail", "energization", "electricity", "data center", "data centre", "datacenter", "pjm", "caiso", "ercot", "entso-e", "réseau électrique", "raccordement", "rte", "enedis", "électricité", "nucléaire", "centre de données", "centres de données", "mégawatt", "gigawatt"] },
  capacity: { label: "Accelerator availability", words: ["gpu", "accelerator", "tpu", "trainium", "blackwell", "rubin", "cowos", "foundry", "wafer", "fabs", "semiconductor", "chip supply", "capacity", "supply chain", "export control", "chips act", "semi-conducteur", "semiconducteur", "puces", "fonderie", "supercalculateur", "ai factories", "gigafactor"] },
  inference: { label: "Inference economics", words: ["inference", "tokens", "latency", "serving", "price per", "pricing", "cost per", "throughput", "distillation", "small model", "inférence"] },
  memory: { label: "Memory & edge", words: ["memory", "dram", "hbm", "nand", "ssd", "edge", "on-device", "npu", "AI PC", "smartphone", "laptop", "mémoire"] },
  agents: { label: "Agent controls", words: ["agent", "agentic", "identity", "authentication", "authorization", "permission", "governance", "audit", "mcp", "prompt injection", "security", "cybersecurity", "ai act", "agents ia", "cybersécurité", "identité numérique"] },
  calls: { label: "Grants & calls", words: ["grant", "call for", "open call", "request for proposals", "rfp", "requests for startups", "funding opportunity", "apply by", "applications open", "fellowship", "accelerator program", "challenge prize", "horizon europe", "eic accelerator", "eic pathfinder", "digital europe", "innovation fund", "tender", "appel à projets", "appels à projets", "appel à candidatures", "appel à manifestation", "appel à propositions", "france 2030", "subvention", "concours i-nov", "i-lab", "lauréats"] }
};
