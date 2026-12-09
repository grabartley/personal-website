import site from '../data/site.json';
import experience from '../data/experience.json';
import { buildProfile } from './employment.js';

export const profile = buildProfile(site.name, experience);
