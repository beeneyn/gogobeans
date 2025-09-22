export interface LinkStatus {
  url: string;
  status: 'working' | 'blocked' | 'error' | 'checking';
  lastChecked?: Date;
}

// Cache for link health status
const linkHealthCache = new Map<string, LinkStatus>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function checkLinkHealth(url: string): Promise<LinkStatus> {
  // Check cache first
  const cached = linkHealthCache.get(url);
  if (cached && cached.lastChecked) {
    const cacheAge = Date.now() - cached.lastChecked.getTime();
    if (cacheAge < CACHE_DURATION) {
      return cached;
    }
  }

  // Start checking
  const checkingStatus: LinkStatus = {
    url,
    status: 'checking',
    lastChecked: new Date()
  };
  
  linkHealthCache.set(url, checkingStatus);

  try {
    // Use fetch with no-cors mode to check basic connectivity
    // Note: This won't give us detailed status codes due to CORS, but will tell us if completely blocked
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // Reduced to 2 second timeout
    
    const response = await fetch(url, {
      method: 'HEAD',
      mode: 'no-cors',
      signal: controller.signal,
      cache: 'no-cache'
    });

    clearTimeout(timeoutId);
    
    // With no-cors, we can't read the status, but if it doesn't throw, connection works
    const status: LinkStatus = {
      url,
      status: 'working',
      lastChecked: new Date()
    };
    
    linkHealthCache.set(url, status);
    return status;

  } catch (error) {
    let status: 'blocked' | 'error' = 'error';
    
    if (error instanceof Error) {
      if (error.message.includes('Failed to fetch') || 
          error.message.includes('Network request failed') ||
          error.message.includes('Load failed')) {
        // This often indicates network-level blocking or CORS issues
        status = 'blocked';
      } else if (error.name === 'AbortError' || error.message.includes('aborted')) {
        // Timeout or manual abort - treat as blocked
        status = 'blocked';
      }
    }
    
    const errorStatus: LinkStatus = {
      url,
      status,
      lastChecked: new Date()
    };
    
    linkHealthCache.set(url, errorStatus);
    return errorStatus;
  }
}

export async function checkMultipleLinks(urls: string[]): Promise<LinkStatus[]> {
  // Check links in parallel with some delay to avoid overwhelming the network
  const results = await Promise.allSettled(
    urls.map(async (url, index) => {
      // Stagger requests to avoid hitting rate limits
      if (index > 0) {
        await new Promise(resolve => setTimeout(resolve, index * 200));
      }
      return checkLinkHealth(url);
    })
  );

  return results.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value;
    } else {
      // If promise was rejected, return error status
      return {
        url: urls[index],
        status: 'error' as const,
        lastChecked: new Date()
      };
    }
  });
}

export function getLinkStatusColor(status: LinkStatus['status']): string {
  switch (status) {
    case 'working':
      return 'text-green-600';
    case 'blocked':
      return 'text-red-600';
    case 'error':
      return 'text-yellow-600';
    case 'checking':
      return 'text-blue-600';
    default:
      return 'text-muted-foreground';
  }
}

export function getLinkStatusBadge(status: LinkStatus['status']): string {
  switch (status) {
    case 'working':
      return 'Working';
    case 'blocked':
      return 'Blocked';
    case 'error':
      return 'Error';
    case 'checking':
      return 'Checking...';
    default:
      return 'Unknown';
  }
}

export function clearLinkHealthCache(): void {
  linkHealthCache.clear();
}