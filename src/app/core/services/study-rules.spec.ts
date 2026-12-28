import * as rules from './study-rules';

const slides: rules.SlideWordIds = [['cup', 'roof'], ['plate']];

describe('study rules', () => {
  it('starts on the first picture with every picture in the round', () => {
    const visit = rules.startVisit(slides);

    expect(visit.roundPictureIndexes).toEqual([0, 1]);
    expect(visit.position).toBe(0);
    expect(rules.wordStatus(visit, 'cup')).toBe('unanswered');
  });

  it('does not let a word be answered twice in one round', () => {
    const missed = rules.markMissed(rules.startVisit(slides), 'cup');
    const known = rules.markKnown(rules.startVisit(slides), 'roof');

    expect(rules.wordStatus(rules.markKnown(missed, 'cup'), 'cup')).toBe('missed');
    expect(rules.wordStatus(rules.markMissed(known, 'roof'), 'roof')).toBe('known');
  });

  it('brings missed and skipped words back after the other pictures', () => {
    let visit = rules.startVisit(slides);
    visit = rules.markMissed(visit, 'cup'); // "roof" is skipped
    visit = rules.goToNext(visit, slides);
    visit = rules.markKnown(visit, 'plate');
    visit = rules.goToNext(visit, slides);

    expect(visit.roundPictureIndexes).toEqual([0]);
    expect(visit.position).toBe(0);
    expect(rules.wordStatus(visit, 'cup')).toBe('unanswered');
    expect(rules.wordStatus(visit, 'roof')).toBe('unanswered');
  });

  it('keeps a missed word locked when going back within the round', () => {
    let visit = rules.markMissed(rules.startVisit(slides), 'cup');
    visit = rules.goToPrevious(rules.goToNext(visit, slides));

    expect(rules.wordStatus(visit, 'cup')).toBe('missed');
  });

  it('starts a new round on the same picture when it is the only one left', () => {
    let visit = rules.markKnown(rules.startVisit(slides), 'plate');
    visit = rules.goToNext(rules.goToNext(visit, slides), slides);
    visit = rules.goToNext(rules.markMissed(visit, 'cup'), slides);

    expect(visit.roundPictureIndexes).toEqual([0]);
    expect(rules.wordStatus(visit, 'cup')).toBe('unanswered');
  });

  it('stops at the first picture', () => {
    const visit = rules.startVisit(slides);

    expect(rules.goToPrevious(visit)).toBe(visit);
  });

  it('is finished only when every word is known, and then stays put', () => {
    let visit = rules.startVisit(slides);
    visit = rules.markKnown(rules.markKnown(visit, 'cup'), 'roof');
    expect(rules.isFinished(visit, slides)).toBe(false);

    visit = rules.markKnown(visit, 'plate');

    expect(rules.isFinished(visit, slides)).toBe(true);
    expect(rules.goToNext(visit, slides)).toBe(visit);
  });
});
