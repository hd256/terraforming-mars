import {CardName} from '@/common/cards/CardName';
import {Tag} from '@/common/cards/Tag';

/**
 * Cards from other modules that have an additional Mars tag when playing with Pathfinders.
 *
 * This is a house rule. Very few cards outside of Pathfinders have Mars tags, which makes
 * them scarce compared to the other planetary tags.
 */
export const PATHFINDERS_MARS_TAG_CARDS: ReadonlySet<CardName> = new Set([
  CardName.MARTIAN_RAILS,
  CardName.NOCTIS_CITY,
  CardName.NOCTIS_FARMING,
  CardName.EOS_CHASMA_NATIONAL_PARK,
  CardName.SEARCH_FOR_LIFE,
  CardName.ROVER_CONSTRUCTION,
  CardName.MARS_UNIVERSITY,
  CardName.GREAT_ESCARPMENT_CONSORTIUM,
  CardName.MARTIAN_SURVEY,
  CardName.HERMETIC_ORDER_OF_MARS,
  CardName.MARS_NOMADS,
  CardName.MARTIAN_LUMBER_CORP,
  CardName.RED_SHIPS,
]);

/**
 * Gets the tags `cardName` has in a Pathfinders game in addition to its printed tags.
 */
export function pathfindersExtraTags(cardName: CardName): ReadonlyArray<Tag> | undefined {
  return PATHFINDERS_MARS_TAG_CARDS.has(cardName) ? [Tag.MARS] : undefined;
}
