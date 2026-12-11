// All model relationships live here. Importing this file registers them once.
//   Presentation 1 ── * Slide 1 ── * SlideVersion   (deleting a parent deletes its children)
import { Presentation } from './Presentation.js';
import { Slide } from './Slide.js';
import { SlideVersion } from './SlideVersion.js';

const toPresentation = { foreignKey: { name: 'presentation_id', allowNull: false }, onDelete: 'CASCADE' };
const toSlide = { foreignKey: { name: 'slide_id', allowNull: false }, onDelete: 'CASCADE' };

Presentation.hasMany(Slide, toPresentation);
Slide.belongsTo(Presentation, toPresentation);

Slide.hasMany(SlideVersion, toSlide);
SlideVersion.belongsTo(Slide, toSlide);

export { Presentation, Slide, SlideVersion };
