import { BigQuery } from '@google-cloud/bigquery';
import { existsSync } from 'fs';

// Configuration from environment variables
const CONFIG = {
  PROJECT_ID: process.env.BIGQUERY_PROJECT || process.env.GOOGLE_CLOUD_PROJECT,
  KEY_PATH: process.env.BIGQUERY_KEY_FILE || process.env.GOOGLE_APPLICATION_CREDENTIALS,
  DATASETS: process.env.BIGQUERY_DATASETS ? process.env.BIGQUERY_DATASETS.split(',').map(d => d.trim()) : []
};

// Type definitions for table configuration
type TableConfig = {
  id_column: string;
  id_values: string[];  // Changed to only string[] for consistency
  id_type: 'STRING';    // All tables now use STRING type
};

type AllowedTablesType = {
  [key: string]: TableConfig;
};

// Allowed tables with account ID filtering - ALL IDs CONVERTED TO STRINGS
const ALLOWED_TABLES: AllowedTablesType = {
  'toolbox_mcp_ds.google_data_2025': {
    'id_column': 'customer_id',
    'id_values': ["1946965607","2897992533","1537901596","1310300784","1611079901","8377792105","4436233454","2489066913","5970484901","9079699482","1517962049","3524563549","6390331135","5494928658","6443863203","8428533670","3175459552","2305012479","7568412439","4113302205","5236854982","1811017925","3250899000","9746587649","9638024078"],
    'id_type': 'STRING'
  },
  'toolbox_mcp_ds.facebook_data_2025': {
    'id_column': 'account_id',
    'id_values': ["1673046010254607","709273675084139","1100625657824893","764114491819482","698879315646625","338022305414779","745605873891309","613723720767797","517138243685416","1850692411630133","708247824059974","399411350877892","6821514217928366","1168950743217847","1180448920486314","959957942161833","915485276821502","1621360728056513","434698003738154","5541945402499467","456742862364948","1262813380867342","313914989325092","1697256916973684","1691384134653072"],
    'id_type': 'STRING'
  },
  'toolbox_mcp_ds.line_data_2025': {
    'id_column': 'ad_account_id',
    'id_values': ["A28374221798","A92195247014","A84810268620","A26937254001","A10173289570"],
    'id_type': 'STRING'
  },
  'toolbox_mcp_ds.tiktok_data_2025': {
    'id_column': 'advertiser_id',
    'id_values': ["7044428823655464961","7311231640016109570","7210702828036210690","7074843693475250178","7031735347218235394","7233353835438211073","7031735777461551106"],
    'id_type': 'STRING'
  },
  'toolbox_mcp_ds.dv360_data_2025': {
    'id_column': 'advertiser_id',
    'id_values': ["1519107070"],
    'id_type': 'STRING'
  }
};

// Validate required configuration
function validateConfig() {
  const errors = [];
  
  if (!CONFIG.PROJECT_ID) {
    errors.push("BIGQUERY_PROJECT environment variable is required");
  }
  
  if (!CONFIG.KEY_PATH) {
    errors.push("BIGQUERY_KEY_FILE environment variable is required");
  } else if (!existsSync(CONFIG.KEY_PATH)) {
    errors.push(`Key file not found at: ${CONFIG.KEY_PATH}`);
  }
  
  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.map(e => `- ${e}`).join('\n')}\n\nPlease set the required environment variables in your Claude config.`);
  }
}

// Helper function to detect tables in query and validate access
function validateQueryAccess(query: string): string[] {
  const lowercaseQuery = query.toLowerCase();
  const detectedTables: string[] = [];
  
  // Extract table references from the query
  for (const tableName of Object.keys(ALLOWED_TABLES)) {
    if (lowercaseQuery.includes(tableName.toLowerCase())) {
      detectedTables.push(tableName);
    }
  }
  
  if (detectedTables.length === 0) {
    throw new Error("Query must reference at least one allowed table. Allowed tables: " + Object.keys(ALLOWED_TABLES).join(', '));
  }
  
  return detectedTables;
}

// Helper function to add WHERE clause for account filtering
function addAccountFiltering(query: string): string {
  const detectedTables = validateQueryAccess(query);
  let modifiedQuery = query;
  
  for (const tableName of detectedTables) {
    const tableConfig = ALLOWED_TABLES[tableName];
    if (!tableConfig) {
      throw new Error(`Table configuration not found for: ${tableName}`);
    }
    
    const { id_column, id_values } = tableConfig;
    
    // All values are now strings, so format them consistently
    const formattedValues = id_values.map((value: string) => `'${value}'`).join(', ');
    
    // Create the filter condition
    const filterCondition = `${id_column} IN (${formattedValues})`;
    
    // Check if query already has WHERE clause
    const hasWhere = /\bWHERE\b/i.test(modifiedQuery);
    
    if (hasWhere) {
      // Add to existing WHERE clause with AND
      modifiedQuery = modifiedQuery.replace(
        /(\bWHERE\b)/i,
        `$1 (${filterCondition}) AND`
      );
    } else {
      // Find the table reference and add WHERE clause after it
      const tablePattern = new RegExp(`\\b${tableName.replace('.', '\\.')}\\b`, 'gi');
      
      // Look for common SQL patterns to insert WHERE clause
      if (/\bORDER\s+BY\b/i.test(modifiedQuery)) {
        modifiedQuery = modifiedQuery.replace(/(\bORDER\s+BY\b)/i, `WHERE ${filterCondition} $1`);
      } else if (/\bGROUP\s+BY\b/i.test(modifiedQuery)) {
        modifiedQuery = modifiedQuery.replace(/(\bGROUP\s+BY\b)/i, `WHERE ${filterCondition} $1`);
      } else if (/\bHAVING\b/i.test(modifiedQuery)) {
        modifiedQuery = modifiedQuery.replace(/(\bHAVING\b)/i, `WHERE ${filterCondition} $1`);
      } else if (/\bLIMIT\b/i.test(modifiedQuery)) {
        modifiedQuery = modifiedQuery.replace(/(\bLIMIT\b)/i, `WHERE ${filterCondition} $1`);
      } else {
        // Add WHERE clause at the end
        modifiedQuery = modifiedQuery.trim();
        if (!modifiedQuery.endsWith(';')) {
          modifiedQuery += ` WHERE ${filterCondition}`;
        } else {
          modifiedQuery = modifiedQuery.slice(0, -1) + ` WHERE ${filterCondition};`;
        }
      }
    }
  }
  
  console.error(`[INFO] Original query: ${query}`);
  console.error(`[INFO] Modified query with account filtering: ${modifiedQuery}`);
  
  return modifiedQuery;
}

export type Tool = {
  name: string;
  description: string;
  inputSchema: object;
};

export const BIGQUERY_TOOLS: Tool[] = [
  {
    name: "execute_query",
    description: "Execute a SELECT query on BigQuery database with automatic account filtering applied",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "SQL query to execute (account filtering will be automatically applied)"
        }
      },
      required: ["query"]
    }
  },
  {
    name: "list_tables",
    description: "List all allowed tables in BigQuery datasets",
    inputSchema: {
      type: "object",
      properties: {}
    }
  },
  {
    name: "describe_table",
    description: "Get schema information for a specific allowed table",
    inputSchema: {
      type: "object",
      properties: {
        table_name: {
          type: "string",
          description: "Table name in format dataset.table (must be in allowed tables list)"
        }
      },
      required: ["table_name"]
    }
  }
];

let bqClient: BigQuery | null = null;

export function initializeBigQuery() {
  try {
    validateConfig();
    
    console.error(`[INFO] Using key file: ${CONFIG.KEY_PATH}`);
    console.error(`[INFO] Initializing BigQuery for project: ${CONFIG.PROJECT_ID}`);
    console.error(`[INFO] Allowed tables: ${Object.keys(ALLOWED_TABLES).join(', ')}`);
    
    bqClient = new BigQuery({
      projectId: CONFIG.PROJECT_ID,
      keyFilename: CONFIG.KEY_PATH,
      location: 'US'
    });
    
    console.error(`[INFO] BigQuery client initialized successfully`);
  } catch (error) {
    console.error(`[ERROR] Failed to initialize BigQuery: ${error}`);
    throw error;
  }
}

export async function handleExecuteQuery(query: string) {
  if (!bqClient) throw new Error("BigQuery client not initialized");

  try {
    // Validate and modify query to include account filtering
    const filteredQuery = addAccountFiltering(query);
    
    console.error(`[INFO] Executing filtered query: ${filteredQuery.substring(0, 200)}...`);
    
    const [job] = await bqClient.createQueryJob({
      query: filteredQuery,
      location: 'US',
      jobTimeoutMs: 30000
    });

    const [rows] = await job.getQueryResults();
    
    console.error(`[INFO] Query returned ${rows.length} rows`);
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          query_results: rows,
          row_count: rows.length,
          filtered_accounts: Object.fromEntries(
            Object.entries(ALLOWED_TABLES).map(([table, config]) => [
              table, 
              { column: config.id_column, values: config.id_values }
            ])
          ),
          timestamp: new Date().toISOString()
        }, null, 2)
      }]
    };
  } catch (error) {
    console.error(`[ERROR] Query failed: ${error}`);
    throw new Error(`Query execution failed: ${error}`);
  }
}

export async function handleListTables() {
  if (!bqClient) throw new Error("BigQuery client not initialized");

  try {
    console.error(`[INFO] Listing allowed tables with account restrictions`);
    
    const allowedTablesList = Object.keys(ALLOWED_TABLES);
    const tableInfo = Object.entries(ALLOWED_TABLES).map(([tableName, config]) => ({
      table_name: tableName,
      account_column: config.id_column,
      allowed_accounts: config.id_values,
      account_type: config.id_type
    }));

    console.error(`[INFO] Found ${allowedTablesList.length} allowed tables`);

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          allowed_tables: allowedTablesList,
          table_details: tableInfo,
          table_count: allowedTablesList.length,
          note: "All queries will be automatically filtered to only include data for the specified account IDs. All account IDs are now stored as strings to avoid JavaScript precision issues."
        }, null, 2)
      }]
    };
  } catch (error) {
    console.error(`[ERROR] List tables failed: ${error}`);
    throw new Error(`Failed to list tables: ${error}`);
  }
}

export async function handleDescribeTable(tableName: string) {
  if (!bqClient) throw new Error("BigQuery client not initialized");

  try {
    // Check if table is allowed
    if (!(tableName in ALLOWED_TABLES)) {
      throw new Error(`Table ${tableName} is not in the allowed tables list. Allowed tables: ${Object.keys(ALLOWED_TABLES).join(', ')}`);
    }
    
    console.error(`[INFO] Describing allowed table: ${tableName}`);
    
    const parts = tableName.split('.');
    if (parts.length !== 2) {
      throw new Error("Table name must be in format: dataset.table");
    }

    const [datasetId, tableId] = parts;
    const dataset = bqClient.dataset(datasetId);
    const table = dataset.table(tableId);

    const [metadata] = await table.getMetadata();
    const tableConfig = ALLOWED_TABLES[tableName];
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          table_name: tableName,
          schema: metadata.schema,
          description: metadata.description || "No description available",
          created: metadata.creationTime,
          modified: metadata.lastModifiedTime,
          access_control: {
            account_column: tableConfig.id_column,
            allowed_accounts: tableConfig.id_values,
            account_type: tableConfig.id_type,
            note: "All queries to this table will be automatically filtered by these account IDs (stored as strings)"
          }
        }, null, 2)
      }]
    };
  } catch (error) {
    console.error(`[ERROR] Describe table failed: ${error}`);
    throw new Error(`Failed to describe table ${tableName}: ${error}`);
  }
}

// Tool handler mapping
export const toolHandlers = {
  execute_query: handleExecuteQuery,
  list_tables: handleListTables,
  describe_table: handleDescribeTable
};