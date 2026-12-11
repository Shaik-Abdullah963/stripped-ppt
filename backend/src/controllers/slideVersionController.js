import { Slide, SlideVersion } from '../models/associations.js';

// A version is only found through the slide in the URL.
function findVersion(req) {
  return SlideVersion.findOne({
    where: { id: req.params.id, slide_id: req.params.slideId }
  });
}

export async function createSlideVersion(req, res, next) {
  try {
    const slide = await Slide.findByPk(req.params.slideId);
    if (!slide) return res.status(404).json({ error: 'slide not found' });

    const { slide_order, layout_type, markdown_content } = req.body ?? {};
    if ([slide_order, layout_type, markdown_content].some(v => v == null)) {
      return res.status(400).json({ error: 'slide_order, layout_type and markdown_content are required' });
    }

    // Saving never overwrites: each save becomes the next version number for this slide.
    const maxVersion = await SlideVersion.max('version_number', { where: { slide_id: slide.id } });
    const version = await SlideVersion.create({
      slide_id: slide.id,
      version_number: (maxVersion || 0) + 1,
      slide_order,
      layout_type,
      markdown_content
    });
    res.status(201).json(version);
  } catch (err) {
    next(err);
  }
}

export async function listSlideVersions(req, res, next) {
  try {
    const versions = await SlideVersion.findAll({
      where: { slide_id: req.params.slideId },
      order: [['version_number', 'ASC']]
    });
    res.json(versions);
  } catch (err) {
    next(err);
  }
}

export async function getSlideVersionById(req, res, next) {
  try {
    const version = await findVersion(req);
    if (!version) return res.status(404).json({ error: 'version not found' });
    res.json(version);
  } catch (err) {
    next(err);
  }
}

export async function updateSlideVersion(req, res, next) {
  try {
    const version = await findVersion(req);
    if (!version) return res.status(404).json({ error: 'version not found' });
    // Only these fields can change; slide_id and version_number are fixed.
    const { slide_order, layout_type, markdown_content } = req.body ?? {};
    await version.update({ slide_order, layout_type, markdown_content });
    res.json(version);
  } catch (err) {
    next(err);
  }
}

export async function deleteSlideVersion(req, res, next) {
  try {
    const version = await findVersion(req);
    if (!version) return res.status(404).json({ error: 'version not found' });
    await version.destroy();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
