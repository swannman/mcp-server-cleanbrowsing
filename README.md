# mcp-server-cleanbrowsing

MCP server for the [CleanBrowsing](https://cleanbrowsing.org/) DNS filtering API. Manage content filtering profiles, blocklists, whitelists, network registrations, and query logs through any MCP-compatible client.

## Setup

```bash
npm install
npm run build
```

Set your API key (from CleanBrowsing Dashboard → API Access):

```bash
export CLEANBROWSING_API_KEY=your_api_key_here
```

## Claude Code Configuration

Add to your Claude Code settings (`~/.claude/settings.json`):

```json
{
  "mcpServers": {
    "cleanbrowsing": {
      "command": "node",
      "args": ["/path/to/mcp-server-cleanbrowsing/build/index.js"],
      "env": {
        "CLEANBROWSING_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

## Tools

### Profiles
- **profiles_list** — List all filtering profiles
- **profile_add** — Create a new profile
- **profile_delete** — Delete a profile

### Categories
- **categories_list** — List blocked categories for a profile
- **category_block** — Block a content category
- **category_allow** — Unblock a content category

Available categories: `category_adult`, `category_adultmixed`, `category_advertising_tracking`, `category_torrents`, `category_p2p_file_sharing`, `category_proxy_vpn`, `category_gaming`, `category_gambling`, `category_dating`, `category_social_network`, `category_search_engine`, `category_online_radio`, `category_weapons`, `category_malicious_blacklisted`, `category_video_streaming`, `category_drugs`, `category_alcohol`, `category_lingerie`, `category_hate_speech`, `category_academic_fraud`

### Blocklist
- **blocklist_list** — List blocked domains
- **blocklist_add** — Block a domain
- **blocklist_delete** — Remove a domain from the blocklist
- **tld_blocklist_add** — Block an entire TLD (e.g. `.xyz`)

### Whitelist
- **whitelist_list** — List whitelisted domains
- **whitelist_add** — Whitelist a domain
- **whitelist_delete** — Remove a domain from the whitelist

### Default Block Mode
- **default_block_enable** — Block all domains except whitelisted (lockdown mode)
- **default_block_disable** — Return to normal category-based filtering

### Network
- **network_list** — List registered IP addresses
- **network_add** — Register an IP address (with optional label)
- **network_delete** — Remove a registered IP

### Logs
- **logs_list** — List available log dates
- **logs_get_stats** — Get DNS query statistics for a date
- **logs_get_dump** — Download raw query logs (large; max once per hour)
- **logs_delete** — Delete raw logs for a date

## API Reference

All tools map to the [CleanBrowsing REST API](https://cleanbrowsing.org/api/). The API requires a Pro 500 or higher plan.

## License

MIT
