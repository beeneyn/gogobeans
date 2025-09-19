/**
 * Screenshot capture utility for generating thumbnails from game URLs
 * Uses screenshot API services to capture website previews
 */

interface ScreenshotOptions {
  url: string;
  width?: number;
  height?: number;
  fullPage?: boolean;
}

interface ScreenshotResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

/**
 * Capture screenshot using screenshot.one API (free tier)
 * Alternative APIs: screenshotmachine.com, htmlcsstoimage.com
 */
export async function captureScreenshot(options: ScreenshotOptions): Promise<ScreenshotResult> {
  try {
    const { url, width = 1200, height = 630, fullPage = false } = options;
    
    // Validate URL
    try {
      new URL(url);
    } catch {
      return { success: false, error: 'Invalid URL provided' };
    }

    // Using screenshot.one API (free tier with limitations)
    const screenshotUrl = `https://shot.screenshotapi.net/screenshot?url=${encodeURIComponent(url)}&width=${width}&height=${height}&full_page=${fullPage}&output=image&file_type=png`;

    // For production, you'd want to:
    // 1. Use your own screenshot service (Puppeteer/Playwright)
    // 2. Store images in your own storage (S3, Cloudinary, etc.)
    // 3. Handle rate limits and API keys properly
    
    return {
      success: true,
      imageUrl: screenshotUrl
    };
    
  } catch (error) {
    console.error('Screenshot capture failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Generate thumbnail URL for a game website
 * This creates a screenshot URL that can be used directly as src
 */
export function generateThumbnailUrl(gameUrl: string): string {
  const width = 400;
  const height = 250;
  return `https://shot.screenshotapi.net/screenshot?url=${encodeURIComponent(gameUrl)}&width=${width}&height=${height}&output=image&file_type=png`;
}

/**
 * Batch capture screenshots for multiple URLs
 */
export async function captureMultipleScreenshots(urls: string[]): Promise<Map<string, ScreenshotResult>> {
  const results = new Map<string, ScreenshotResult>();
  
  // Process in batches to avoid rate limits
  const batchSize = 3;
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    const batchPromises = batch.map(async (url) => {
      const result = await captureScreenshot({ url });
      return { url, result };
    });
    
    const batchResults = await Promise.all(batchPromises);
    batchResults.forEach(({ url, result }) => {
      results.set(url, result);
    });
    
    // Add delay between batches to respect rate limits
    if (i + batchSize < urls.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  return results;
}