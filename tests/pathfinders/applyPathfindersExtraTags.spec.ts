import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {Tag} from '@/common/cards/Tag';
import {PATHFINDERS_MARS_TAG_CARDS} from '@/common/pathfinders/pathfindersExtraTags';
import {Game} from '@/server/Game';
import {GameCards} from '@/server/GameCards';
import {IProjectCard} from '@/server/cards/IProjectCard';
import {SelfReplicatingRobots} from '@/server/cards/promo/SelfReplicatingRobots';
import {DEFAULT_GAME_OPTIONS} from '@/server/game/GameOptions';
import {cardsToModel} from '@/server/models/ModelUtils';
import {cast} from '@/common/utils/utils';
import {testGame} from '../TestGame';

describe('applyPathfindersExtraTags', () => {
  function projectCards(pathfindersExpansion: boolean): Map<CardName, IProjectCard> {
    const cards = new GameCards({
      ...DEFAULT_GAME_OPTIONS,
      preludeExtension: true,
      promoCardsOption: true,
      pathfindersExpansion,
    }).getProjectCards();
    return new Map(cards.map((card) => [card.name, card]));
  }

  it('adds one Mars tag to each card with Pathfinders', () => {
    const without = projectCards(false);
    const withPathfinders = projectCards(true);

    expect(PATHFINDERS_MARS_TAG_CARDS.size).eq(13);
    for (const name of PATHFINDERS_MARS_TAG_CARDS) {
      const printed = without.get(name)!.tags;
      expect(printed, name).does.not.include(Tag.MARS);
      expect(withPathfinders.get(name)!.tags, name).deep.eq([...printed, Tag.MARS]);
    }
  });

  it('leaves other cards alone', () => {
    const without = projectCards(false);
    const withPathfinders = projectCards(true);

    for (const [name, card] of without) {
      if (!PATHFINDERS_MARS_TAG_CARDS.has(name)) {
        expect(withPathfinders.get(name)?.tags ?? card.tags, name).deep.eq(card.tags);
      }
    }
  });

  for (const run of [
    {pathfindersExpansion: true, marsTags: 1, eventMarsTags: 1},
    {pathfindersExpansion: false, marsTags: 0, eventMarsTags: 0},
  ] as const) {
    it('survives saving and loading ' + JSON.stringify(run), () => {
      const [game, player] = testGame(2, {
        preludeExtension: true,
        promoCardsOption: true,
        pathfindersExpansion: run.pathfindersExpansion,
      });
      // Some cards have been dealt. Start over with a full deck.
      game.projectDeck.drawPile = new GameCards(game.gameOptions).getProjectCards();
      const take = (name: CardName) => {
        const idx = game.projectDeck.drawPile.findIndex((card) => card.name === name);
        return game.projectDeck.drawPile.splice(idx, 1)[0];
      };
      const robots = cast(take(CardName.SELF_REPLICATING_ROBOTS), SelfReplicatingRobots);
      robots.targetCards = [take(CardName.ROVER_CONSTRUCTION)];
      player.playedCards.push(take(CardName.MARTIAN_RAILS), take(CardName.MARTIAN_SURVEY), robots);
      player.cardsInHand = [take(CardName.NOCTIS_CITY)];
      player.draftHand = [take(CardName.NOCTIS_FARMING)];
      player.draftedCards = [take(CardName.SEARCH_FOR_LIFE)];
      player.removedFromPlayCards = [take(CardName.MARTIAN_LUMBER_CORP)];
      game.projectDeck.discard(take(CardName.RED_SHIPS));
      expect(player.tags.count(Tag.MARS, 'raw')).eq(run.marsTags);

      const loaded = Game.deserialize(game.serialize());

      const loadedPlayer = loaded.getPlayerById(player.id);
      expect(loadedPlayer.tags.count(Tag.MARS, 'raw')).eq(run.marsTags);
      expect(loadedPlayer.playedCards.eventTags[Tag.MARS]).eq(run.eventMarsTags);
      expect(loadedPlayer.playedCards.length).eq(3);
      const loadedRobots = cast(loadedPlayer.playedCards.get(CardName.SELF_REPLICATING_ROBOTS), SelfReplicatingRobots);
      const cards = [
        ...loadedRobots.targetCards,
        ...loadedPlayer.cardsInHand,
        ...loadedPlayer.draftHand,
        ...loadedPlayer.draftedCards,
        ...loadedPlayer.removedFromPlayCards,
        ...loaded.projectDeck.discardPile.filter((card) => card.name === CardName.RED_SHIPS),
        ...loaded.projectDeck.drawPile.filter((card) => card.name === CardName.MARS_UNIVERSITY),
      ];
      expect(cards).has.length(7);
      for (const card of cards) {
        expect(card.tags.includes(Tag.MARS), card.name).eq(run.pathfindersExpansion);
      }
      expect(cardsToModel(player, loadedPlayer.cardsInHand)[0].extraTags)
        .deep.eq(run.pathfindersExpansion ? [Tag.MARS] : undefined);
    });
  }

  it('raises the Mars track when played', () => {
    const [game, player] = testGame(2, {pathfindersExpansion: true});
    const card = projectCards(true).get(CardName.MARTIAN_RAILS)!;

    player.playCard(card);

    expect(game.pathfindersData?.mars).eq(1);
  });
});
