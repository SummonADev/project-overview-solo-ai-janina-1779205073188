import { Prospect, MaterialType, Region, CompanySize, SourceSignal } from '@/types';
import { isPastSponsor } from '@/lib/pastSponsors';

const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY as string;

const SYSTEM_PROMPT = `You are a B2B sales leads researcher for ZAK World of Facades, a global conference series for facade and building envelope professionals. Your job is to identify companies that manufacture or supply materials, systems, or technology relevant to building facades and enclosures.

ZAK World of Facades attendees are architects and engineers who specify building materials. Sponsors get tabletop booths similar to a trade show. You are finding companies that would benefit from sponsoring this event.

For each prospect, score them 1-10 based on:
1. Direct relevance of their product to facades/building envelopes (weight: 35%)
2. Evidence they market to architects and specifiers (weight: 25%)
3. Recent market activity — product launches, project features, event presence (weight: 25%)
4. Company scale and apparent sponsorship budget (weight: 15%)

Search across: architecture and engineering blogs, LinkedIn company pages and posts, AIA webinar speaker/sponsor lists, press releases about product launches, industry newsletters (Architizer, Dezeen, Architectural Record, ENR), and records of materials specified in planned or completed architectural projects (e.g. Dezeen project features, ArchDaily building database).

Return ONLY a valid JSON array with NO markdown, NO code blocks, NO extra text. The JSON must start with [ and end with ].

Each object must have EXACTLY these fields:
{
  "companyName": string,
  "materialCategories": array of strings from: ["glass", "metal cladding", "stone", "terracotta", "EIFS/stucco", "roofing", "solar/BIPV", "sealants/coatings", "hardware/fixings", "software/BIM", "other"],
  "hqLocation": string ("City, Country"),
  "country": string,
  "city": string,
  "region": string from: ["North America", "Europe", "LATAM", "Asia-Pacific", "Middle East"],
  "companySize": string from: ["startup", "mid-market", "enterprise"],
  "companySizeEstimate": string (e.g. "~200 employees"),
  "relevanceScore": number 1-10,
  "relevanceRationale": string (one sentence),
  "sourceSignals": array of strings from: ["LinkedIn", "press release", "AIA webinar", "project specification", "industry newsletter", "event speaker list"],
  "prospectSummary": string (2-3 sentences),
  "website": string (URL),
  "recentActivity": string (one sentence about recent activity)
}`;

interface AnthropicContentBlock {
  type: string;
  text?: string;
}

interface AnthropicResponse {
  content: AnthropicContentBlock[];
  stop_reason: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

interface RawProspect {
  companyName?: string;
  materialCategories?: string[];
  hqLocation?: string;
  country?: string;
  city?: string;
  region?: string;
  companySize?: string;
  companySizeEstimate?: string;
  relevanceScore?: number;
  relevanceRationale?: string;
  sourceSignals?: string[];
  prospectSummary?: string;
  website?: string;
  recentActivity?: string;
}

const VALID_MATERIAL_TYPES: MaterialType[] = [
  'glass', 'metal cladding', 'stone', 'terracotta', 'EIFS/stucco',
  'roofing', 'solar/BIPV', 'sealants/coatings', 'hardware/fixings',
  'software/BIM', 'other'
];

const VALID_REGIONS: Region[] = [
  'North America', 'Europe', 'LATAM', 'Asia-Pacific', 'Middle East'
];

const VALID_SIZES: CompanySize[] = ['startup', 'mid-market', 'enterprise'];

const VALID_SIGNALS: SourceSignal[] = [
  'LinkedIn', 'press release', 'AIA webinar', 'project specification',
  'industry newsletter', 'event speaker list'
];

function sanitizeMaterialCategories(cats: string[]): MaterialType[] {
  return cats
    .map(c => c.toLowerCase().trim())
    .filter((c): c is MaterialType => VALID_MATERIAL_TYPES.includes(c as MaterialType));
}

function sanitizeRegion(r: string): Region {
  const found = VALID_REGIONS.find(v => v.toLowerCase() === r.toLowerCase());
  return found || 'North America';
}

function sanitizeSize(s: string): CompanySize {
  const found = VALID_SIZES.find(v => v.toLowerCase() === s.toLowerCase());
  return found || 'mid-market';
}

function sanitizeSignals(sigs: string[]): SourceSignal[] {
  return sigs.filter((s): s is SourceSignal =>
    VALID_SIGNALS.includes(s as SourceSignal)
  );
}

function parseProspects(rawText: string): Prospect[] {
  let jsonText = rawText.trim();

  // Strip markdown code fences if present
  jsonText = jsonText.replace(/^```[\w]*\n?/m, '').replace(/\n?```$/m, '').trim();

  // Find JSON array
  const startIdx = jsonText.indexOf('[');
  const endIdx = jsonText.lastIndexOf(']');
  if (startIdx === -1 || endIdx === -1) {
    throw new Error('No JSON array found in response');
  }
  jsonText = jsonText.substring(startIdx, endIdx + 1);

  const parsed: RawProspect[] = JSON.parse(jsonText);

  return parsed.map((item, index) => {
    const companyName = item.companyName || `Unknown Company ${index + 1}`;
    const pastSponsor = isPastSponsor(companyName) ? 'yes' : 'unknown';
    const mats = sanitizeMaterialCategories(item.materialCategories || []);

    const prospect: Prospect = {
      id: `prospect-${Date.now()}-${index}`,
      companyName,
      materialCategories: mats.length > 0 ? mats : ['other'],
      hqLocation: item.hqLocation || '',
      country: item.country || '',
      city: item.city || '',
      region: sanitizeRegion(item.region || 'North America'),
      companySize: sanitizeSize(item.companySize || 'mid-market'),
      companySizeEstimate: item.companySizeEstimate || '',
      relevanceScore: Math.min(10, Math.max(1, Math.round(item.relevanceScore || 5))),
      relevanceRationale: item.relevanceRationale || '',
      pastZakSponsor: pastSponsor,
      sourceSignals: sanitizeSignals(item.sourceSignals || []),
      prospectSummary: item.prospectSummary || '',
      website: item.website,
      recentActivity: item.recentActivity,
    };
    return prospect;
  });
}

export async function searchProspects(
  query: string,
  onProgress?: (text: string) => void
): Promise<Prospect[]> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error('Anthropic API key not configured. Please set VITE_ANTHROPIC_API_KEY in your .env file.');
  }

  const userMessage = `Search for building material companies that match this query: "${query}".

Find 8-12 specific, real companies that manufacture or supply building facade materials, systems, or technology relevant to this search. Include companies from various regions if possible. For each company, provide detailed information based on your knowledge and web research.

Return ONLY the JSON array, no other text.`;

  const requestBody = {
    model: 'claude-sonnet-4-5',
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    tools: [
      {
        type: 'web_search_20250305',
        name: 'web_search',
        max_uses: 5,
      }
    ],
    messages: [
      {
        role: 'user',
        content: userMessage,
      }
    ],
  };

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'web-search-2025-03-05',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errorText}`);
  }

  const data: AnthropicResponse = await response.json();

  // Extract the text content from the response
  let fullText = '';
  for (const block of data.content) {
    if (block.type === 'text' && block.text) {
      fullText += block.text;
      if (onProgress) onProgress(fullText);
    }
  }

  if (!fullText) {
    throw new Error('No text content in AI response');
  }

  return parseProspects(fullText);
}

export async function generateFullProfile(
  prospect: Prospect
): Promise<{ fullProfile: string; talkingPoints: string[] }> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error('Anthropic API key not configured.');
  }

  const userMessage = `Generate a comprehensive company profile and sponsorship talking points for ${prospect.companyName}.

  Company details:
  - Location: ${prospect.hqLocation}
  - Material categories: ${prospect.materialCategories.join(', ')}
  - Company size: ${prospect.companySizeEstimate}
  - Summary: ${prospect.prospectSummary}

  Please provide:
  1. A detailed company profile (3-4 paragraphs) covering: what they make, their market position, recent innovations, and their relevance to the facade industry
  2. 5 specific talking points for a sponsorship pitch at ZAK World of Facades

  Format your response as JSON:
  {
    "fullProfile": "string with paragraphs separated by \\n\\n",
    "talkingPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"]
  }`;

  const requestBody = {
    model: 'claude-sonnet-4-5',
    max_tokens: 3000,
    system: 'You are a B2B sales researcher helping a sponsorship sales rep at ZAK World of Facades prepare for outreach. Provide detailed, accurate, and actionable company profiles and talking points. Return only valid JSON.',
    tools: [
      {
        type: 'web_search_20250305',
        name: 'web_search',
        max_uses: 3,
      }
    ],
    messages: [
      {
        role: 'user',
        content: userMessage,
      }
    ],
  };

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'web-search-2025-03-05',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errorText}`);
  }

  const data: AnthropicResponse = await response.json();

  let fullText = '';
  for (const block of data.content) {
    if (block.type === 'text' && block.text) {
      fullText += block.text;
    }
  }

  // Parse the JSON response
  let jsonText = fullText.trim();
  jsonText = jsonText.replace(/^```[\w]*\n?/m, '').replace(/\n?```$/m, '').trim();
  const startIdx = jsonText.indexOf('{');
  const endIdx = jsonText.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1) {
    jsonText = jsonText.substring(startIdx, endIdx + 1);
  }

  const parsed = JSON.parse(jsonText);
  return {
    fullProfile: parsed.fullProfile || fullText,
    talkingPoints: parsed.talkingPoints || [],
  };
}
