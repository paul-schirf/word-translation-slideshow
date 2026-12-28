import { Component } from '@angular/core';
import { StudyScreen } from './features/study/study-screen';

@Component({
  selector: 'app-root',
  imports: [StudyScreen],
  template: '<app-study-screen />',
})
export class App {}
