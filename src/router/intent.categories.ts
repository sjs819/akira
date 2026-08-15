export interface IntentCategory {
  keywords: string[];
  capabilities: string[];
}

export const AKIRA_INTENTS: Record<string, IntentCategory> = {

  reconnaissance: {
    keywords: [
      "recon",
      "reconnaissance",
      "discover",
      "discovery",
      "enumerate",
      "enumeration",
      "map",
      "mapping",
      "identify",
      "fingerprint",
      "survey",
      "information gathering",
      "attack surface"
    ],
    capabilities: [
      "osint",
      "web_recon",
      "subdomain_enumeration"
    ]
  },


  network_analysis: {
    keywords: [
      "network scan",
      "port",
      "ports",
      "port scan",
      "port scanning",
      "nmap",
      "service detection",
      "host discovery",
      "tcp",
      "udp"
    ],
    capabilities: [
      "port_scanning"
    ]
  },


  web_analysis: {
    keywords: [
      "website",
      "web scan",
      "web analysis",
      "http",
      "https",
      "technology",
      "framework",
      "cms",
      "server",
      "headers",
      "ssl",
      "tls",
      "certificate"
    ],
    capabilities: [
      "web_recon",
      "technology_detection",
      "ssl_analysis"
    ]
  },


  vulnerability_assessment: {
    keywords: [
      "vulnerability",
      "vulnerabilities",
      "vuln",
      "cve",
      "security audit",
      "security check",
      "weakness",
      "exposure",
      "risk"
    ],
    capabilities: [
      "vulnerability_scanning"
    ]
  },


  exploitation: {
    keywords: [
      "exploit",
      "exploitation",
      "attack simulation",
      "proof of concept",
      "poc"
    ],
    capabilities: [
      "exploitation"
    ]
  },


  payload_generation: {
    keywords: [
      "payload",
      "payloads",
      "generate payload",
      "shellcode"
    ],
    capabilities: [
      "payload_generation"
    ]
  },


  subdomain_discovery: {
    keywords: [
      "subdomain",
      "subdomains",
      "domain enumeration",
      "dns discovery"
    ],
    capabilities: [
      "subdomain_enumeration"
    ]
  },


  directory_discovery: {
    keywords: [
      "directory",
      "directories",
      "hidden files",
      "content discovery",
      "endpoint discovery"
    ],
    capabilities: [
      "directory_enumeration"
    ]
  },


  database_security: {
    keywords: [
      "sql",
      "database",
      "sql injection",
      "sqli"
    ],
    capabilities: [
      "sql_injection"
    ]
  },


  forensics: {
    keywords: [
      "forensics",
      "memory analysis",
      "binary analysis",
      "reverse engineering",
      "hash",
      "artifact"
    ],
    capabilities: [
      "memory_forensics",
      "binary_analysis"
    ]
  },


  password_security: {
    keywords: [
      "password",
      "credential",
      "hash cracking",
      "authentication"
    ],
    capabilities: [
      "password_attacks"
    ]
  }

};
