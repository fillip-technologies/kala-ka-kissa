// Translate API data once so every existing component keeps its original props/layout.
// This file has no React or database imports and is easy to test in Node.
export function buildPublicData(raw) {
  const PAINTINGS = raw.paintings;
  const CRAFT_PRODUCTS = raw.crafts;
  const artists = raw.artists;
  const stories = [...raw.stories].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // Older sample calls used "Remote"; new forms use the same "Online" value.
  const opportunities = raw.opportunities.map(row => ({...row, mode: row.mode === 'Remote' ? 'Online' : row.mode}));
  const events = raw.events;
  const podcasts = raw.podcasts;
  const section = raw.sections;
  const unique = values => [...new Set(values.filter(Boolean))];
  const related = (items, item, limit) => items.filter(row => row.id !== item.id).slice(0, limit);
  const find = (items, slug) => items.find(row => row.slug === slug) || null;
  const frames = section['painting-frames']?.frames || [];
  const positions = [{
    left: '-6%',
    top: '10%'
  }, {
    right: '-8%',
    top: '4%'
  }, {
    left: '-12%',
    top: '52%'
  }, {
    right: '-12%',
    top: '44%'
  }, {
    left: '8%',
    top: '84%'
  }, {
    right: '4%',
    top: '86%'
  }];
  const CRAFT_CATEGORIES = unique(CRAFT_PRODUCTS.map(row => row.category)).map((key, i) => ({
    key,
    label: CRAFT_PRODUCTS.find(row => row.category === key).categoryLabel,
    from: Math.min(...CRAFT_PRODUCTS.filter(row => row.category === key).map(row => row.price)),
    pos: positions[i % positions.length],
    rot: i % 2 ? 7 : -6
  }));
  const CRAFT_EDITS = (section['craft-edits']?.items || []).map(edit => {
    const match = product => (!edit.categories.length || edit.categories.includes(product.category)) && (!edit.maxPrice || product.price <= edit.maxPrice);
    const products = CRAFT_PRODUCTS.filter(match);
    return {
      ...edit,
      match,
      count: products.length,
      from: products.length ? Math.min(...products.map(p => p.price)) : 0
    };
  });
  const days = (deadline, now) => Math.floor((Date.parse(`${deadline}T23:59:59.999+05:30`) - now) / 86400000);
  return {
    ...raw,
    sections: section,
    PAINTINGS,
    CRAFT_PRODUCTS,
    artists,
    stories,
    opportunities,
    events,
    podcasts,
    news: raw.news,
    PAINTING_STYLES: unique(PAINTINGS.map(row => row.category)),
    PAINTINGS_HERO_FRAMES: PAINTINGS.length ? frames.map((frame, i) => ({
      ...frame,
      art: PAINTINGS[i % PAINTINGS.length]
    })) : [],
    PAINTINGS_STATS: [{
      value: String(PAINTINGS.length),
      label: 'Original paintings'
    }, {
      value: String(unique(PAINTINGS.map(p => p.artist.id)).length),
      label: 'Artists'
    }, {
      value: '1 of 1',
      label: 'Every piece'
    }],
    CRAFT_CATEGORIES,
    CRAFT_EDITS,
    CRAFT_COMING_SOON: [],
    CRAFTS_STATS: [{
      value: String(CRAFT_PRODUCTS.length),
      label: 'Handmade pieces'
    }, {
      value: String(CRAFT_CATEGORIES.length),
      label: 'Craft traditions'
    }, {
      value: String(unique(CRAFT_PRODUCTS.map(p => p.maker.id)).length),
      label: 'Makers'
    }],
    ARTIST_DIRECTORY: artists,
    ARTIST_PROFILES: artists,
    ARTISTS_HERO_RING: artists.map(artist => ({
      ...artist,
      position: '50% 35%'
    })),
    ART_FORMS: unique(artists.map(artist => artist.artForm)),
    ARTISTS_STATS: [{
      value: String(artists.length),
      label: 'Artists'
    }, {
      value: String(unique(artists.map(a => a.region)).length),
      label: 'States'
    }, {
      value: String(unique(artists.map(a => a.artForm)).length),
      label: 'Art forms'
    }],
    STORIES_LIST: stories,
    STORIES_STATS: [{
      value: String(stories.length),
      label: 'Stories'
    }, {
      value: String(unique(stories.map(s => s.artistId)).length),
      label: 'Artists'
    }, {
      value: String(stories.filter(s => s.hasVideo).length),
      label: 'Films'
    }],
    EVENTS_BY_DATE: [...events].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    EVENTS_STATS: [{
      value: String(events.length),
      label: 'Events'
    }, {
      value: String(unique(events.map(e => e.city)).length),
      label: 'Cities'
    }, {
      value: String(unique(events.map(e => e.type)).length),
      label: 'Formats'
    }],
    getPaintingBySlug: slug => find(PAINTINGS, slug),
    getSuggestions: (item, limit = 4) => related(PAINTINGS, item, limit),
    getCraftBySlug: slug => find(CRAFT_PRODUCTS, slug),
    getRelatedCrafts: (item, limit = 4) => related(CRAFT_PRODUCTS, item, limit),
    getArtistBySlug: slug => {
      const artist = find(artists, slug);
      return artist?.detailsAvailable === false ? null : artist;
    },
    getRelatedArtists: (item, limit = 4) => related(artists, item, limit),
    getStoryBySlug: slug => find(stories, slug),
    getRelatedStories: (item, limit = 3, exclude = []) => related(stories.filter(s => !exclude.includes(s.id)), item, limit),
    getNextStory: item => stories.length > 1 ? stories[(stories.findIndex(s => s.id === item.id) + 1) % stories.length] : null,
    getOpportunityBySlug: slug => find(opportunities, slug),
    getRelatedOpportunities: (item, now, limit = 3) => related(opportunities, item, opportunities.length).map(row => ({
      ...row,
      left: days(row.deadline, now)
    })).filter(row => row.left >= 0).slice(0, limit)
  };
}
