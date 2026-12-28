import { TestBed } from '@angular/core/testing';
import { buildWordSet } from '../../testing';
import { StudyService } from './study.service';

describe('StudyService', () => {
  let study: StudyService;

  beforeEach(() => {
    study = TestBed.inject(StudyService);
    study.start(buildWordSet());
  });

  it('reports the current picture, position and counts', () => {
    expect(study.currentPicture()?.title).toBe('First');
    expect(study.slideNumber()).toBe(1);
    expect(study.slideCount()).toBe(2);
    expect(study.wordCount()).toBe(3);
    expect(study.knownCount()).toBe(0);
  });

  it('counts only the pictures of the current round', () => {
    study.markKnown('plate');
    study.next();
    study.next();

    expect(study.slideCount()).toBe(1);
    expect(study.currentPicture()?.title).toBe('First');
    expect(study.knownCount()).toBe(1);
  });

  it('clears the visit on restart', () => {
    ['cup', 'roof', 'plate'].forEach((id) => study.markKnown(id));
    expect(study.isFinished()).toBe(true);

    study.restart();

    expect(study.isFinished()).toBe(false);
    expect(study.knownCount()).toBe(0);
  });
});
