// Sources watched by the automatic news wire (site/feed.json).
// kind: "primary" = the organization's own publication; "press" = trade or news coverage.
// filter: true keeps only items that match at least one radar topic (for broad, high-volume feeds).
// urls: tried in order; the first one that returns a parsable feed wins.

export const feeds = [
  // Founding and indexed sources
  { name: "Y Combinator", kind: "primary", urls: ["https://www.ycombinator.com/blog/rss/"] },
  { name: "Anthropic", kind: "primary", urls: ["https://www.anthropic.com/news/rss.xml", "https://www.anthropic.com/rss.xml"] },
  { name: "OpenAI", kind: "primary", filter: true, urls: ["https://openai.com/news/rss.xml", "https://openai.com/blog/rss.xml"] },
  { name: "NLnet", kind: "primary", urls: ["https://nlnet.nl/feed.atom", "https://nlnet.nl/news/feed.rss"] },
  { name: "ARPA-E", kind: "primary", urls: ["https://arpa-e.energy.gov/news-and-media/press-releases/rss.xml", "https://arpa-e.energy.gov/rss.xml"] },
  { name: "Google", kind: "primary", filter: true, urls: ["https://blog.google/rss/"] },
  { name: "Google Cloud", kind: "primary", filter: true, urls: ["https://cloudblog.withgoogle.com/rss/"] },
  { name: "Microsoft", kind: "primary", filter: true, urls: ["https://blogs.microsoft.com/feed/"] },
  { name: "AWS", kind: "primary", filter: true, urls: ["https://aws.amazon.com/blogs/aws/feed/"] },
  { name: "Cloudflare", kind: "primary", filter: true, urls: ["https://blog.cloudflare.com/rss/"] },
  { name: "Meta", kind: "primary", filter: true, urls: ["https://about.fb.com/feed/"] },
  { name: "Apple", kind: "primary", filter: true, urls: ["https://www.apple.com/newsroom/rss-feed.rss"] },
  { name: "NVIDIA", kind: "primary", filter: true, urls: ["https://nvidianews.nvidia.com/releases.xml"] },
  { name: "AMD", kind: "primary", filter: true, urls: ["https://ir.amd.com/news-events/press-releases/rss", "https://www.amd.com/en/newsroom.rss"] },
  { name: "PyTorch Foundation", kind: "primary", urls: ["https://pytorch.org/feed.xml", "https://pytorch.org/feed/"] },
  { name: "CNCF", kind: "primary", filter: true, urls: ["https://www.cncf.io/feed/"] },
  { name: "MLCommons", kind: "primary", urls: ["https://mlcommons.org/feed/"] },
  { name: "Mozilla Foundation", kind: "primary", filter: true, urls: ["https://foundation.mozilla.org/en/blog/rss/"] },
  { name: "Boston Dynamics", kind: "primary", urls: ["https://bostondynamics.com/feed/"] },
  { name: "PJM", kind: "primary", urls: ["https://insidelines.pjm.com/feed/"] },
  { name: "RMI", kind: "primary", filter: true, urls: ["https://rmi.org/feed/"] },
  { name: "NIST", kind: "primary", filter: true, urls: ["https://www.nist.gov/news-events/news/rss.xml"] },
  { name: "Bank of England", kind: "primary", filter: true, urls: ["https://www.bankofengland.co.uk/rss/news"] },
  { name: "TrendForce", kind: "press", filter: true, urls: ["https://www.trendforce.com/news/feed/"] },

  // New sources: grid, energy and data-center coverage behind the radar theses
  { name: "FERC", kind: "primary", urls: ["https://www.ferc.gov/news-events/news/rss.xml", "https://www.ferc.gov/rss.xml"] },
  { name: "U.S. Department of Energy", kind: "primary", filter: true, urls: ["https://www.energy.gov/rss/newsroom.xml", "https://www.energy.gov/rss.xml"] },
  { name: "IEA", kind: "primary", filter: true, urls: ["https://www.iea.org/api/rss/news", "https://www.iea.org/rss/news.xml"] },
  { name: "Utility Dive", kind: "press", filter: true, urls: ["https://www.utilitydive.com/feeds/news/"] },
  { name: "DatacenterDynamics", kind: "press", filter: true, urls: ["https://www.datacenterdynamics.com/en/rss/"] },
  { name: "SemiAnalysis", kind: "press", urls: ["https://semianalysis.com/feed/", "https://www.semianalysis.com/feed"] },
  { name: "TechCrunch", kind: "press", filter: true, urls: ["https://techcrunch.com/category/startups/feed/"] }
];

// Topic ids match the macro radar theses in site/macro.js, plus "calls" for funding opportunities.
export const topics = {
  grid: { label: "Grid connection", words: ["grid", "interconnect", "transmission", "substation", "large load", "utility", "utilities", "ferc", "tariff", "megawatt", "gigawatt", "power plant", "nuclear", "gas turbine", "curtail", "energization", "electricity", "data center", "data centre", "datacenter", "pjm", "caiso", "ercot"] },
  capacity: { label: "Accelerator availability", words: ["gpu", "accelerator", "tpu", "trainium", "blackwell", "rubin", "cowos", "foundry", "wafer", "fabs", "semiconductor", "chip supply", "capacity", "allocation", "supply chain", "export control"] },
  inference: { label: "Inference economics", words: ["inference", "tokens", "latency", "serving", "price per", "pricing", "cost per", "throughput", "batch", "distillation", "small model"] },
  memory: { label: "Memory & edge", words: ["memory", "dram", "hbm", "nand", "ssd", "edge", "on-device", "npu", "AI PC", "smartphone", "laptop"] },
  agents: { label: "Agent controls", words: ["agent", "agentic", "identity", "authentication", "authorization", "permission", "governance", "audit", "mcp", "prompt injection", "security"] },
  calls: { label: "Grants & calls", words: ["grant", "call for", "open call", "request for proposals", "rfp", "requests for startups", "funding opportunity", "apply by", "applications open", "fellowship", "accelerator program", "challenge prize"] }
};
