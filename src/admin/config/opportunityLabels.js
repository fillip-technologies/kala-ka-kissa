// Readable names for the values stored on opportunities, applications and submissions.
// Keys must match the backend: config/siteFields.js and controllers/opportunityController.js.
export const OPPORTUNITY_TYPES = {
  'open-call': 'Open call',
  audition: 'Audition',
  competition: 'Competition',
  exhibition: 'Exhibition',
  performance: 'Performance',
  workshop: 'Workshop',
  collaboration: 'Collaboration',
};
export const ART_FORMS = {
  visual: 'Visual Arts',
  music: 'Music',
  dance: 'Dance',
  theatre: 'Theatre & Acting',
  writing: 'Writing & Poetry',
  film: 'Film & Photography',
  craft: 'Crafts',
};
export const typeName = (key) => OPPORTUNITY_TYPES[key] || key;
export const artForm = (key) => ART_FORMS[key] || key;
