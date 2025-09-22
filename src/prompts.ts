export type Prompt = {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required?: boolean;
  }>;
};

export const BIGQUERY_PROMPTS: Prompt[] = [
  {
    name: "find_campaign_id",
    description: "Find campaign ID by name using BigQuery",
    arguments: [
      {
        name: "campaign_name",
        description: "Campaign name to search for",
        required: true
      },
      {
        name: "platform",
        description: "Platform to filter by (optional)",
        required: false
      }
    ]
  },
  {
    name: "get_campaign_data",
    description: "Fetch summarized campaign data using BigQuery",
    arguments: [
      {
        name: "campaign_ids",
        description: "Comma-separated list of campaign IDs",
        required: true
      },
      {
        name: "kpis",
        description: "Comma-separated list of KPIs (default: cost, impressions, clicks, conversions)",
        required: false
      },
      {
        name: "date_range",
        description: "Date range for the data (default: last 30 days)",
        required: false
      },
      {
        name: "platform",
        description: "Platform to filter by",
        required: false
      },
      {
        name: "additional_prompt",
        description: "Additional instructions",
        required: false
      }
    ]
  },
  {
    name: "get_multi_campaign_visualization",
    description: "Multi-platform campaign visualization via BigQuery",
    arguments: [
      {
        name: "campaigns1",
        description: "Campaign IDs for platform 1",
        required: false
      },
      {
        name: "platform1",
        description: "Platform 1 name",
        required: false
      },
      {
        name: "campaigns2",
        description: "Campaign IDs for platform 2",
        required: false
      },
      {
        name: "platform2",
        description: "Platform 2 name",
        required: false
      },
      {
        name: "campaigns3",
        description: "Campaign IDs for platform 3",
        required: false
      },
      {
        name: "platform3",
        description: "Platform 3 name",
        required: false
      },
      {
        name: "campaigns4",
        description: "Campaign IDs for platform 4",
        required: false
      },
      {
        name: "platform4",
        description: "Platform 4 name",
        required: false
      },
      {
        name: "kpis",
        description: "Comma-separated KPIs (default: cost,impressions,clicks)",
        required: false
      },
      {
        name: "time_range",
        description: "Time range (default: last 30 days)",
        required: false
      },
      {
        name: "breakdown",
        description: "Time breakdown (default: daily)",
        required: false
      }
    ]
  },
  {
    name: "get_running_campaign",
    description: "Fetch currently running campaigns across platforms using BigQuery",
    arguments: [
      {
        name: "platform1",
        description: "Platform 1 name",
        required: false
      },
      {
        name: "platform2",
        description: "Platform 2 name",
        required: false
      },
      {
        name: "platform3",
        description: "Platform 3 name",
        required: false
      },
      {
        name: "platform4",
        description: "Platform 4 name",
        required: false
      },
      {
        name: "platform5",
        description: "Platform 5 name",
        required: false
      },
      {
        name: "specific_product",
        description: "Filter by specific product",
        required: false
      },
      {
        name: "specific_client",
        description: "Filter by specific client",
        required: false
      },
      {
        name: "time_range",
        description: "Time range (default: last 7 days)",
        required: false
      },
      {
        name: "group_by",
        description: "Group by field (default: campaign_id)",
        required: false
      },
      {
        name: "additional_prompt",
        description: "Additional instructions",
        required: false
      }
    ]
  }
];

export function generatePromptMessage(name: string, args: any = {}) {
  switch (name) {
    case "find_campaign_id":
      return generateFindCampaignIdPrompt(args);
    case "get_campaign_data":
      return generateGetCampaignDataPrompt(args);
    case "get_multi_campaign_visualization":
      return generateMultiCampaignVisualizationPrompt(args);
    case "get_running_campaign":
      return generateRunningCampaignPrompt(args);
    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
}

function generateFindCampaignIdPrompt(args: any) {
  const { campaign_name, platform } = args;
  
  if (!campaign_name) {
    throw new Error("Campaign name is required");
  }
  
  const platformFilter = platform ? ` for ${platform}` : "";
  
  return {
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Use BigQuery to find the campaign ID${platformFilter}.

CAMPAIGN NAME: ${campaign_name}

INSTRUCTIONS:
1. Check the schema for campaign-related fields.
2. Query where UPPER(campaign_name) LIKE UPPER("${campaign_name}").
3. Return only campaign_id and campaign_name.
4. If multiple matches, show all.
5. If none, say: "No campaign found with name: ${campaign_name}"
6. If table schema is provided, use it to identify the correct table, do not query table schema.

FORMAT:
Campaign ID: [id]
Campaign Name: [name]`
        }
      }
    ]
  };
}

function generateGetCampaignDataPrompt(args: any) {
  const { 
    campaign_ids, 
    kpis = "cost, impressions, clicks, conversions",
    date_range = "last 30 days",
    platform = "",
    additional_prompt = ""
  } = args;
  
  if (!campaign_ids) {
    throw new Error("Campaign IDs are required");
  }
  
  const ids = campaign_ids.split(',').map((id: string) => id.trim()).join(', ');
  const kpiList = kpis.split(',').map((k: string) => `- ${k.trim()}`).join('\n');
  const platformNote = platform ? ` on ${platform}` : "";
  const extra = additional_prompt ? `\n\n${additional_prompt.trim()}` : "";
  
  return {
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Query BigQuery for total campaign performance${platformNote}.

Campaign IDs: ${ids}  
Date Range: ${date_range}  
KPIs:  
${kpiList}

INSTRUCTIONS:
- Aggregate all KPIs across the full date range.
- Return one row per campaign.
- Include: campaign_id, campaign_name, and all requested KPIs.
- Do not include daily-level data if the user didn't ask.
- If "cost" is included, note that it's in Thai Baht "฿" (THB).
- No commentary — return only a clean summary table.${extra}
- If table schema is provided, use it to identify the correct table, do not query table schema.`
        }
      }
    ]
  };
}

function generateMultiCampaignVisualizationPrompt(args: any) {
  const {
    campaigns1 = "", platform1 = "",
    campaigns2 = "", platform2 = "",
    campaigns3 = "", platform3 = "",
    campaigns4 = "", platform4 = "",
    kpis = "cost,impressions,clicks",
    time_range = "last 30 days",
    breakdown = "daily"
  } = args;
  
  const camps: string[] = [];
  const campaignPlatformPairs = [
    [campaigns1, platform1],
    [campaigns2, platform2],
    [campaigns3, platform3],
    [campaigns4, platform4]
  ];
  
  campaignPlatformPairs.forEach(([cid, plat], index) => {
    if (cid && plat) {
      camps.push(`C${index + 1}: ${cid.trim()} (${plat.trim()})`);
    }
  });
  
  if (camps.length === 0) {
    throw new Error("Need at least one campaign+platform");
  }
  
  return {
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Query BigQuery for campaigns: ${camps.join(' | ')}

Time: ${time_range} (${breakdown})
KPIs: ${kpis}

Tasks:
1. Get data for all campaigns with platform filtering.
2. Create viz: time-series + platform comparison charts.
3. Show totals table + insights.
4. Name each campaign by its actual own campaign NAME.
5. Make it simple as much as possible.
6. note that cost is in Thai Baht "฿" (THB).
7. If table schema is provided, use it to identify the correct table, do not query table schema.

Output: Summary table, charts, platform performance insights.`
        }
      }
    ]
  };
}

function generateRunningCampaignPrompt(args: any) {
  const {
    platform1 = "", platform2 = "", platform3 = "", platform4 = "", platform5 = "",
    specific_product = "",
    specific_client = "",
    time_range = "last 7 days",
    group_by = "",
    additional_prompt = ""
  } = args;
  
  const platforms = [platform1, platform2, platform3, platform4, platform5]
    .filter(p => p.trim())
    .map(p => p.trim());
    
  if (platforms.length === 0) {
    throw new Error("At least one platform must be specified.");
  }
  
  const platformList = platforms.map(p => `- ${p}`).join('\n');
  
  const filters = [];
  if (specific_product) {
    filters.push(`Product: ${specific_product.trim()}`);
  }
  if (specific_client) {
    filters.push(`Client: ${specific_client.trim()}`);
  }
  const filterText = filters.length > 0 ? filters.join('\n') : "None";
  
  const groupByText = group_by.trim() || "campaign_id";
  const extra = additional_prompt ? `\n\n${additional_prompt.trim()}` : "";
  
  return {
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Query BigQuery for all currently **running campaigns** across the following platforms:

Platforms:
${platformList}

Time Range: ${time_range}  
Filters:
${filterText}

Group By: ${groupByText}${extra}

INSTRUCTIONS:
- Identify campaigns's start date, end date, or running.
- For each campaign, return: no., campaign_id, campaign_name, platform, start_date, end_date.
- Group results using the specified \`Group By\` field(s).
- If table schema is provided, use it to identify the correct table, do not query table schema.
- Keep output clean and in table format, with no extra commentary.`
        }
      }
    ]
  };
}