const Category = require('../models/Category');
const Post      = require('../models/Post');
const slugify   = require('../utils/slugify');

exports.getCategories = async (req, res, next) => {
  try {
    const cats = await Category.find().sort({ name: 1 });
    const counts = await Post.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', publishedPostCount: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((count) => [count._id, count.publishedPostCount]));
    res.json(cats.map((cat) => ({
      ...cat.toObject(),
      publishedPostCount: countMap.get(cat.name) || 0,
    })));
  } catch (err) { next(err); }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required.' });
    const slug = slugify(name);
    const cat  = await Category.create({ name: name.trim(), slug });
    res.status(201).json(cat);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Category already exists.' });
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required.' });

    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found.' });

    const oldName = cat.name;
    cat.name = name.trim();
    cat.slug = slugify(name);
    await cat.save();

    // Update all posts using the old name
    await Post.updateMany({ category: oldName }, { $set: { category: cat.name } });

    res.json(cat);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Category name already exists.' });
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found.' });

    const count = await Post.countDocuments({ category: cat.name });
    if (count > 0)
      return res.status(409).json({
        message: `Cannot delete. ${count} post${count > 1 ? 's' : ''} use this category.`,
      });

    await cat.deleteOne();
    res.json({ message: 'Category deleted.' });
  } catch (err) { next(err); }
};
