import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import Card from '@/client/components/card/Card.vue';
import {CardName} from '@/common/cards/CardName';
import {Tag} from '@/common/cards/Tag';
import {FakeLocalStorage} from '../FakeLocalStorage';

describe('Card', () => {
  let localStorage: FakeLocalStorage;

  beforeEach(() => {
    localStorage = new FakeLocalStorage();
    FakeLocalStorage.register(localStorage);
  });

  afterEach(() => {
    FakeLocalStorage.deregister(localStorage);
  });

  it('mounts without errors', () => {
    const wrapper = shallowMount(Card, {
      ...globalConfig,
      props: {
        card: {name: CardName.ECOLINE},
      },
    });
    expect(wrapper.exists()).to.be.true;
  });

  it('shows extra tags after the printed tags', () => {
    const wrapper = shallowMount(Card, {
      ...globalConfig,
      props: {
        card: {name: CardName.MARTIAN_RAILS, extraTags: [Tag.MARS]},
      },
    });
    expect(wrapper.vm.tags).to.deep.eq([Tag.BUILDING, Tag.MARS]);
  });

  it('updates when the card changes', async () => {
    const wrapper = shallowMount(Card, {
      ...globalConfig,
      props: {
        card: {name: CardName.ECOLINE},
      },
    });
    await wrapper.setProps({card: {name: CardName.ANTS}});
    expect(wrapper.vm.cardInstance.name).to.eq(CardName.ANTS);
  });
});
