import { Presentation, Slide, SlideVersion } from '../models/associations.js';

// A slide is only found through the presentation in the URL.
function findSlide(req) {
  return Slide.findOne({
    where: { id: req.params.id, presentation_id: req.params.presentationId }
  });
}

export async function createSlide(req, res, next) {
  try {
    const pres = await Presentation.findByPk(req.params.presentationId);
    if (!pres) return res.status(404).json({ error: 'presentation not found' });
    const slide = await Slide.create({ presentation_id: pres.id });
    res.status(201).json(slide);
  } catch (err) {
    next(err);
  }
}

export async function listSlides(req, res, next) {
  try {
    const slides = await Slide.findAll({
      where: { presentation_id: req.params.presentationId },
      order: [['id', 'ASC']]
    });

    // Load every version in one query. They are sorted oldest first, so the last one kept per slide is the latest.
    const versions = await SlideVersion.findAll({
      where: { slide_id: slides.map(s => s.id) },
      order: [['version_number', 'ASC']]
    });
    const latest = new Map(versions.map(v => [v.slide_id, v]));

    res.json(slides.map(s => ({ ...s.toJSON(), latestVersion: latest.get(s.id) ?? null })));
  } catch (err) {
    next(err);
  }
}

export async function getSlideById(req, res, next) {
  try {
    const slide = await findSlide(req);
    if (!slide) return res.status(404).json({ error: 'slide not found' });
    res.json(slide);
  } catch (err) {
    next(err);
  }
}

export async function updateSlide(req, res, next) {
  try {
    const slide = await findSlide(req);
    if (!slide) return res.status(404).json({ error: 'slide not found' });
    const { current_version_id } = req.body ?? {};
    await slide.update({ current_version_id });
    res.json(slide);
  } catch (err) {
    next(err);
  }
}

export async function deleteSlide(req, res, next) {
  try {
    const slide = await findSlide(req);
    if (!slide) return res.status(404).json({ error: 'slide not found' });
    await slide.destroy();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
