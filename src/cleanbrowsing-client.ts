const BASE_URL = "https://my.cleanbrowsing.org/api";

export interface CleanBrowsingResponse {
  status: "success" | "failed";
  reason?: string;
  [key: string]: unknown;
}

export class CleanBrowsingClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async request(
    action: string,
    params: Record<string, string> = {}
  ): Promise<CleanBrowsingResponse> {
    const url = new URL(BASE_URL);
    url.searchParams.set("apikey", this.apiKey);
    url.searchParams.set("action", action);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${response.statusText}`
      );
    }

    const contentType = response.headers.get("content-type") || "";

    // logs/getdump returns plain text
    if (action === "logs/getdump") {
      const text = await response.text();
      return { status: "success", data: text };
    }

    if (contentType.includes("application/json")) {
      return (await response.json()) as CleanBrowsingResponse;
    }

    const text = await response.text();
    try {
      return JSON.parse(text) as CleanBrowsingResponse;
    } catch {
      return { status: "success", data: text };
    }
  }

  // --- Categories ---

  async categoryBlock(
    categoryName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { category_name: categoryName };
    if (profileName) params.profile_name = profileName;
    return this.request("category/block", params);
  }

  async categoryAllow(
    categoryName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { category_name: categoryName };
    if (profileName) params.profile_name = profileName;
    return this.request("category/allow", params);
  }

  async categoriesList(
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = {};
    if (profileName) params.profile_name = profileName;
    return this.request("categories/list", params);
  }

  // --- Profiles ---

  async profileAdd(profileName: string): Promise<CleanBrowsingResponse> {
    return this.request("profile/add", { profile_name: profileName });
  }

  async profileDelete(profileName: string): Promise<CleanBrowsingResponse> {
    return this.request("profile/delete", { profile_name: profileName });
  }

  async profilesList(): Promise<CleanBrowsingResponse> {
    return this.request("profiles/list");
  }

  // --- Whitelist ---

  async whitelistAdd(
    domainName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { domain_name: domainName };
    if (profileName) params.profile_name = profileName;
    return this.request("whitelist/add", params);
  }

  async whitelistDelete(
    domainName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { domain_name: domainName };
    if (profileName) params.profile_name = profileName;
    return this.request("whitelist/delete", params);
  }

  async whitelistList(
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = {};
    if (profileName) params.profile_name = profileName;
    return this.request("whitelist/list", params);
  }

  // --- Blocklist ---

  async blocklistAdd(
    domainName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { domain_name: domainName };
    if (profileName) params.profile_name = profileName;
    return this.request("blocklist/add", params);
  }

  async blocklistDelete(
    domainName: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { domain_name: domainName };
    if (profileName) params.profile_name = profileName;
    return this.request("blocklist/delete", params);
  }

  async blocklistList(
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = {};
    if (profileName) params.profile_name = profileName;
    return this.request("blocklist/list", params);
  }

  async tldBlocklistAdd(
    tld: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { tld };
    if (profileName) params.profile_name = profileName;
    return this.request("tld_blocklist/add", params);
  }

  // --- Default Block ---

  async defaultBlockEnable(
    profileName: string
  ): Promise<CleanBrowsingResponse> {
    return this.request("default-block/enable", {
      profile_name: profileName,
    });
  }

  async defaultBlockDisable(
    profileName: string
  ): Promise<CleanBrowsingResponse> {
    return this.request("default-block/disable", {
      profile_name: profileName,
    });
  }

  // --- Network ---

  async networkAdd(
    ipAddress: string,
    profileName?: string,
    label?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { ip_address: ipAddress };
    if (profileName) params.profile_name = profileName;
    if (label) params.label = label;
    return this.request("network/add", params);
  }

  async networkDelete(
    ipAddress: string,
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = { ip_address: ipAddress };
    if (profileName) params.profile_name = profileName;
    return this.request("network/delete", params);
  }

  async networkList(
    profileName?: string
  ): Promise<CleanBrowsingResponse> {
    const params: Record<string, string> = {};
    if (profileName) params.profile_name = profileName;
    return this.request("network/list", params);
  }

  // --- Logs ---

  async logsList(): Promise<CleanBrowsingResponse> {
    return this.request("logs/list");
  }

  async logsGetStats(date: string): Promise<CleanBrowsingResponse> {
    return this.request("logs/getstats", { date });
  }

  async logsGetDump(date: string): Promise<CleanBrowsingResponse> {
    return this.request("logs/getdump", { date });
  }

  async logsDelete(date: string): Promise<CleanBrowsingResponse> {
    return this.request("logs/delete", { date });
  }
}
