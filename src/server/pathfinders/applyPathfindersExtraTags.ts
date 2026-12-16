import {pathfindersExtraTags} from '@/common/pathfinders/pathfindersExtraTags';
import {ICard} from '@/server/cards/ICard';
import {IProjectCard} from '@/server/cards/IProjectCard';
import {ProjectDeck} from '@/server/cards/Deck';
import {IPlayer} from '@/server/IPlayer';

/**
 * Gives each card in `cards` the additional tags it has in a Pathfinders game.
 */
export function applyPathfindersExtraTags(cards: Iterable<ICard>): void {
  for (const card of cards) {
    card.extraTags = pathfindersExtraTags(card.name);
  }
}

/**
 * Restores additional tags to every project card in a deserialized Pathfinders game.
 *
 * Serialized cards do not store their tags, so this must be called each time a game is loaded.
 */
export function restorePathfindersExtraTags(players: ReadonlyArray<IPlayer>, projectDeck: ProjectDeck): void {
  applyPathfindersExtraTags(projectDeck.drawPile);
  applyPathfindersExtraTags(projectDeck.discardPile);

  for (const player of players) {
    const zones: ReadonlyArray<ReadonlyArray<IProjectCard>> = [
      player.dealtProjectCards,
      player.cardsInHand,
      player.draftHand,
      player.draftedCards,
      player.removedFromPlayCards,
    ];
    zones.forEach(applyPathfindersExtraTags);

    const played = player.playedCards.asArray();
    applyPathfindersExtraTags(played);
    applyPathfindersExtraTags(player.getSelfReplicatingRobotsTargetCards());
    // `playedCards` caches tag counts, and needs to count them again.
    player.playedCards.set(...played);
  }
}
