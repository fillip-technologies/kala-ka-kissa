import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPublicData } from '../src/services/publicData.js';
const empty = () => ({
  paintings: [],
  crafts: [],
  artists: [],
  stories: [],
  opportunities: [],
  events: [],
  podcasts: [],
  news: [],
  sections: {},
});
test('empty API collections stay empty and never become demo records', () => {
  const data = buildPublicData(empty());
  assert.deepEqual(data.PAINTINGS, []);
  assert.deepEqual(data.STORIES_LIST, []);
  assert.deepEqual(data.PAINTINGS_HERO_FRAMES, []);
  assert.equal(data.getPaintingBySlug('demo'), null);
});
test('craft price tags and curated counts come from current products', () => {
  const raw = empty();
  raw.crafts = [
    {
      id: '1',
      category: 'clay',
      categoryLabel: 'Clay',
      price: 600,
      maker: {},
    },
    {
      id: '2',
      category: 'clay',
      categoryLabel: 'Clay',
      price: 400,
      maker: {},
    },
  ];
  raw.sections['craft-edits'] = {
    items: [
      {
        key: 'gift',
        categories: ['clay'],
        maxPrice: 500,
        count: 999,
        from: 1,
      },
    ],
  };
  const data = buildPublicData(raw);
  assert.equal(data.CRAFT_CATEGORIES[0].from, 400);
  assert.equal(data.CRAFT_EDITS[0].count, 1);
  assert.equal(data.CRAFT_EDITS[0].from, 400);
});
test('a single published story has no next-story link and hidden artist details stay hidden', () => {
  const raw = empty();
  raw.stories = [
    {
      id: '1',
      slug: 'one',
      publishedAt: '2026-12-03',
    },
  ];
  raw.artists = [
    {
      id: '2',
      slug: 'artist',
      detailsAvailable: false,
    },
  ];
  const data = buildPublicData(raw);
  assert.equal(data.getNextStory(raw.stories[0]), null);
  assert.equal(data.getArtistBySlug('artist'), null);
});
test('legacy Remote calls use the same filter value as Online submissions', () => {
  const raw = empty();
  raw.opportunities = [
    { id: '1', mode: 'Remote' },
    { id: '2', mode: 'Online' },
  ];
  assert.deepEqual(
    buildPublicData(raw).opportunities.map((row) => row.mode),
    ['Online', 'Online'],
  );
});
