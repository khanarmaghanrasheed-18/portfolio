export type ProjectId = 'society-os' | 'haq' | 'dataset-explorer';

export interface Project {
  id: ProjectId;
  name: string;
  description: string;
  role: string;
  stack: string[];
  /** Only links that open for someone who isn't logged in. */
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    id: 'society-os',
    name: 'SocietyOS',
    description: 'One place for FAST Islamabad students to find societies, events and recruitment calls.',
    role: 'design and build',
    stack: ['Next.js', 'TypeScript', 'Supabase'],
    links: [{ label: 'live site', href: 'https://society-os-kar.vercel.app/' }],
  },
  {
    id: 'haq',
    name: 'HAQ',
    description:
      'Ask a legal question out loud, get an answer grounded in Pakistani law and a next step.',
    role: 'led the backend in a team of three, at the Replit × Uplift AI hackathon at LUMS',
    stack: ['FastAPI', 'ChromaDB', 'MCP'],
    // The repo isn't public yet (404 when logged out, checked 2026-12-22).
    links: [],
  },
  {
    id: 'dataset-explorer',
    name: 'Dataset Explorer MCP',
    description:
      'Lets an AI agent explore a dataset through ten pandas tools, running on your own machine.',
    role: 'solo',
    stack: ['Python', 'FastMCP', 'pandas'],
    links: [
      { label: 'repo', href: 'https://github.com/khanarmaghanrasheed-18/MCP-Dataset-Explorer' },
      { label: 'PyPI', href: 'https://pypi.org/project/dataset-explorer-mcp/' },
    ],
  },
];
