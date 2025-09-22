import { checkMultipleLinks, type LinkStatus } from './linkHealthChecker';
import type { Game } from '@shared/schema';

export interface GameLinkRatio {
  gameId: string;
  totalLinks: number;
  blockedLinks: number;
  workingLinks: number;
  errorLinks: number;
  blockedPercentage: number;
  workingPercentage: number;
}

/**
 * Calculate the ratio of blocked to unblocked links for a single game
 */
export async function calculateGameLinkRatio(game: Game): Promise<GameLinkRatio> {
  if (!game.urls || game.urls.length === 0) {
    return {
      gameId: game.id,
      totalLinks: 0,
      blockedLinks: 0,
      workingLinks: 0,
      errorLinks: 0,
      blockedPercentage: 0,
      workingPercentage: 0,
    };
  }

  const linkStatuses = await checkMultipleLinks(game.urls);
  
  const blockedLinks = linkStatuses.filter(status => status.status === 'blocked').length;
  const workingLinks = linkStatuses.filter(status => status.status === 'working').length;
  const errorLinks = linkStatuses.filter(status => status.status === 'error').length;
  const totalLinks = game.urls.length;

  const blockedPercentage = totalLinks > 0 ? Math.round((blockedLinks / totalLinks) * 100) : 0;
  const workingPercentage = totalLinks > 0 ? Math.round((workingLinks / totalLinks) * 100) : 0;

  return {
    gameId: game.id,
    totalLinks,
    blockedLinks,
    workingLinks,
    errorLinks,
    blockedPercentage,
    workingPercentage,
  };
}

/**
 * Calculate link ratios for multiple games with timeout protection
 */
export async function calculateMultipleGameLinkRatios(games: Game[]): Promise<GameLinkRatio[]> {
  console.log(`Starting link ratio calculation for ${games.length} games`);
  
  // Process games in smaller batches with timeout protection
  const batchSize = 2; // Even smaller batches
  const results: GameLinkRatio[] = [];
  const BATCH_TIMEOUT = 5000; // 5 seconds per batch
  
  for (let i = 0; i < games.length; i += batchSize) {
    const batch = games.slice(i, i + batchSize);
    console.log(`Processing batch ${Math.floor(i/batchSize) + 1} (games ${i+1}-${Math.min(i + batchSize, games.length)})`);
    
    try {
      // Add timeout protection for the entire batch
      const batchPromise = Promise.all(
        batch.map(async (game) => {
          try {
            return await calculateGameLinkRatio(game);
          } catch (gameError) {
            console.warn(`Failed to calculate ratio for game ${game.id}:`, gameError);
            return {
              gameId: game.id,
              totalLinks: game.urls?.length || 0,
              blockedLinks: 0,
              workingLinks: 0,
              errorLinks: game.urls?.length || 0,
              blockedPercentage: 0,
              workingPercentage: 0,
            };
          }
        })
      );
      
      const timeoutPromise = new Promise<GameLinkRatio[]>((_, reject) => {
        setTimeout(() => reject(new Error('Batch timeout')), BATCH_TIMEOUT);
      });
      
      const batchResults = await Promise.race([batchPromise, timeoutPromise]);
      results.push(...batchResults);
      console.log(`Batch completed successfully, ${results.length} total results so far`);
      
    } catch (error) {
      console.warn(`Batch ${i}-${i + batchSize} timed out, using fallback data:`, error);
      // Add fallback results for timed-out games
      batch.forEach(game => {
        results.push({
          gameId: game.id,
          totalLinks: game.urls?.length || 0,
          blockedLinks: game.urls?.length || 0, // Assume all blocked on timeout
          workingLinks: 0,
          errorLinks: 0,
          blockedPercentage: 100, // Show as 100% blocked for timeout
          workingPercentage: 0,
        });
      });
      console.log(`Added fallback data for batch, ${results.length} total results so far`);
    }
    
    // Shorter delay between batches
    if (i + batchSize < games.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  console.log(`Link ratio calculation completed with ${results.length} results`);
  return results;
}

/**
 * Sort games by blocked link percentage (highest blocked percentage first)
 */
export function sortGamesByBlockedRatio(games: Game[], ratios: GameLinkRatio[]): Game[] {
  // Create a map for quick ratio lookup
  const ratioMap = new Map<string, GameLinkRatio>();
  ratios.forEach(ratio => ratioMap.set(ratio.gameId, ratio));

  return [...games].sort((a, b) => {
    const ratioA = ratioMap.get(a.id);
    const ratioB = ratioMap.get(b.id);
    
    // If no ratio data, put at the end
    if (!ratioA && !ratioB) return 0;
    if (!ratioA) return 1;
    if (!ratioB) return -1;
    
    // Sort by blocked percentage (highest first)
    return ratioB.blockedPercentage - ratioA.blockedPercentage;
  });
}

/**
 * Get a human-readable description of link health
 */
export function getLinkHealthDescription(ratio: GameLinkRatio): string {
  if (ratio.totalLinks === 0) return 'No links';
  if (ratio.blockedPercentage === 0) return 'All links working';
  if (ratio.blockedPercentage === 100) return 'All links blocked';
  if (ratio.blockedPercentage >= 75) return 'Mostly blocked';
  if (ratio.blockedPercentage >= 50) return 'Half blocked';
  if (ratio.blockedPercentage >= 25) return 'Some blocked';
  return 'Mostly working';
}