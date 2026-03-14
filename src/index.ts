#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CleanBrowsingClient } from "./cleanbrowsing-client.js";

const CATEGORY_NAMES = [
  "category_adult",
  "category_adultmixed",
  "category_advertising_tracking",
  "category_torrents",
  "category_p2p_file_sharing",
  "category_proxy_vpn",
  "category_gaming",
  "category_gambling",
  "category_dating",
  "category_social_network",
  "category_search_engine",
  "category_online_radio",
  "category_weapons",
  "category_malicious_blacklisted",
  "category_video_streaming",
  "category_drugs",
  "category_alcohol",
  "category_lingerie",
  "category_hate_speech",
  "category_academic_fraud",
] as const;

const apiKey = process.env.CLEANBROWSING_API_KEY;
if (!apiKey) {
  console.error(
    "Error: CLEANBROWSING_API_KEY environment variable is required"
  );
  process.exit(1);
}

const client = new CleanBrowsingClient(apiKey);

function formatResponse(result: Record<string, unknown>): string {
  return JSON.stringify(result, null, 2);
}

const server = new McpServer({
  name: "cleanbrowsing",
  version: "1.0.0",
});

// --- Categories ---

server.tool(
  "category_block",
  "Block a content category for a profile",
  {
    category_name: z.enum(CATEGORY_NAMES).describe("Category to block"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ category_name, profile_name }) => {
    const result = await client.categoryBlock(category_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "category_allow",
  "Unblock a content category for a profile",
  {
    category_name: z.enum(CATEGORY_NAMES).describe("Category to unblock"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ category_name, profile_name }) => {
    const result = await client.categoryAllow(category_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "categories_list",
  "List blocked categories for a profile",
  {
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ profile_name }) => {
    const result = await client.categoriesList(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Profiles ---

server.tool(
  "profile_add",
  "Create a new filtering profile",
  {
    profile_name: z
      .string()
      .min(4)
      .describe("Profile name (alphanumeric, minimum 4 characters)"),
  },
  async ({ profile_name }) => {
    const result = await client.profileAdd(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "profile_delete",
  "Delete a filtering profile",
  {
    profile_name: z.string().describe("Profile name to delete"),
  },
  async ({ profile_name }) => {
    const result = await client.profileDelete(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "profiles_list",
  "List all filtering profiles",
  {},
  async () => {
    const result = await client.profilesList();
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Whitelist ---

server.tool(
  "whitelist_add",
  "Add a domain to the whitelist",
  {
    domain_name: z.string().describe("Domain to whitelist (e.g. example.com)"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ domain_name, profile_name }) => {
    const result = await client.whitelistAdd(domain_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "whitelist_delete",
  "Remove a domain from the whitelist",
  {
    domain_name: z.string().describe("Domain to remove from whitelist"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ domain_name, profile_name }) => {
    const result = await client.whitelistDelete(domain_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "whitelist_list",
  "List all whitelisted domains",
  {
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (omit to list all profiles)"),
  },
  async ({ profile_name }) => {
    const result = await client.whitelistList(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Blocklist ---

server.tool(
  "blocklist_add",
  "Add a domain to the blocklist",
  {
    domain_name: z.string().describe("Domain to block (e.g. unwanted-site.com)"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ domain_name, profile_name }) => {
    const result = await client.blocklistAdd(domain_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "blocklist_delete",
  "Remove a domain from the blocklist",
  {
    domain_name: z.string().describe("Domain to remove from blocklist"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ domain_name, profile_name }) => {
    const result = await client.blocklistDelete(domain_name, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "blocklist_list",
  "List all blocked domains",
  {
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (omit to list all profiles)"),
  },
  async ({ profile_name }) => {
    const result = await client.blocklistList(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "tld_blocklist_add",
  "Block an entire top-level domain (e.g. .xyz, .top, .ru)",
  {
    tld: z.string().describe("TLD to block (e.g. .xyz)"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ tld, profile_name }) => {
    const result = await client.tldBlocklistAdd(tld, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Default Block ---

server.tool(
  "default_block_enable",
  "Enable default-block mode — blocks all domains except whitelisted ones",
  {
    profile_name: z.string().describe("Profile name"),
  },
  async ({ profile_name }) => {
    const result = await client.defaultBlockEnable(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "default_block_disable",
  "Disable default-block mode — returns to normal filtering",
  {
    profile_name: z.string().describe("Profile name"),
  },
  async ({ profile_name }) => {
    const result = await client.defaultBlockDisable(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Network ---

server.tool(
  "network_add",
  "Register an IP address with your CleanBrowsing account",
  {
    ip_address: z.string().describe("IPv4 address to register"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
    label: z
      .string()
      .optional()
      .describe("Label for this network (e.g. 'Home', 'Office')"),
  },
  async ({ ip_address, profile_name, label }) => {
    const result = await client.networkAdd(ip_address, profile_name, label);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "network_delete",
  "Remove a registered IP address",
  {
    ip_address: z.string().describe("IPv4 address to remove"),
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (defaults to 'default')"),
  },
  async ({ ip_address, profile_name }) => {
    const result = await client.networkDelete(ip_address, profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "network_list",
  "List all registered IP addresses",
  {
    profile_name: z
      .string()
      .optional()
      .describe("Profile name (omit to list all profiles)"),
  },
  async ({ profile_name }) => {
    const result = await client.networkList(profile_name);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

// --- Logs ---

server.tool(
  "logs_list",
  "List available log dates",
  {},
  async () => {
    const result = await client.logsList();
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "logs_get_stats",
  "Get DNS query statistics for a specific date (requests by IP, request types, blocks by category, top domains)",
  {
    date: z
      .string()
      .describe("Date in yyyy-mm-dd format"),
  },
  async ({ date }) => {
    const result = await client.logsGetStats(date);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "logs_get_dump",
  "Download raw DNS query logs for a specific date. WARNING: Can be very large (hundreds of MB). Do not call more than once per hour.",
  {
    date: z
      .string()
      .describe("Date in yyyy-mm-dd format"),
  },
  async ({ date }) => {
    const result = await client.logsGetDump(date);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

server.tool(
  "logs_delete",
  "Delete raw log entries for a specific date (aggregated stats are preserved)",
  {
    date: z
      .string()
      .describe("Date in yyyy-mm-dd format"),
  },
  async ({ date }) => {
    const result = await client.logsDelete(date);
    return { content: [{ type: "text", text: formatResponse(result) }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
