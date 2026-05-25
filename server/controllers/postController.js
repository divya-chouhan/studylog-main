const sanitizeHtml = require('sanitize-html');
const Post = require('../models/Post');
const Category = require('../models/Category');
const slugify = require('../utils/slugify');

const SANITIZE_OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    'h1', 'h2', 'h3', 'h4', 'img', 'figure', 'figcaption',
    'pre', 'code', 'blockquote', 'hr', 'del', 'ins', 'sup', 'sub',
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    '*': ['class'],
    img: ['src', 'alt', 'width', 'height'],
    a: ['href', 'name', 'target', 'rel'],
  },
};

const stripHtml = (html) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });

const buildExcerpt = (body) => stripHtml(body).slice(0, 160).trim();

const validateSlug = async (value, excludeId = null) => {
  const slug = slugify(value);
  if (!slug) throw Object.assign(new Error('Slug is required.'), { statusCode: 400 });
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  if (await Post.exists(query)) {
    throw Object.assign(new Error('Slug is already in use.'), { statusCode: 409 });
  }
  return slug;
};

const validateCoverImageUrl = (value) => {
  const cleanedUrl = (value || '').trim();
  if (!cleanedUrl) return '';

  let parsedUrl;
  try {
    parsedUrl = new URL(cleanedUrl);
  } catch (err) {
    throw Object.assign(new Error('Cover image must be a valid URL.'), { statusCode: 400 });
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw Object.assign(new Error('Cover image URL must use http or https.'), { statusCode: 400 });
  }

  if (['unsplash.com', 'www.unsplash.com'].includes(parsedUrl.hostname.toLowerCase())) {
    throw Object.assign(
      new Error('Use a direct Unsplash image URL from images.unsplash.com, not an Unsplash photo page URL.'),
      { statusCode: 400 }
    );
  }

  return cleanedUrl;
};

// ── PUBLIC ──────────────────────────────────────────────

exports.getPosts = async (req, res, next) => {
  try {
    const { category, tag, search, page = 1, limit = 9 } = req.query;
    const filter = { status: 'published' };

    if (category) {
      const matchedCategory = await Category.findOne({ slug: category.toLowerCase() });
      const categoryName = matchedCategory?.name || category;
      filter.category = { $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
    }
    if (tag)      filter.tags = { $regex: `^${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
    if (search)   filter.$text = { $search: search };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Post.countDocuments(filter);
    const posts = await Post.find(filter, { body: 0 })
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    next(err);
  }
};

exports.getPostBySlug = async (req, res, next) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug, status: 'published' });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    const [previousPost, nextPost] = await Promise.all([
      Post.findOne({ status: 'published', publishedAt: { $lt: post.publishedAt } })
        .sort({ publishedAt: -1 })
        .select('title slug'),
      Post.findOne({ status: 'published', publishedAt: { $gt: post.publishedAt } })
        .sort({ publishedAt: 1 })
        .select('title slug'),
    ]);
    res.json({ ...post.toObject(), previousPost, nextPost });
  } catch (err) {
    next(err);
  }
};

exports.incrementView = async (req, res, next) => {
  try {
    await Post.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { viewCount: 1 } }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

// ── ADMIN ────────────────────────────────────────────────

exports.adminGetPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Post.countDocuments();
    const posts = await Post.find({}, { body: 0 })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    next(err);
  }
};

exports.adminGetPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
  } catch (err) {
    next(err);
  }
};

exports.adminCreatePost = async (req, res, next) => {
  try {
    const { title, slug: rawSlug, body = '', excerpt, coverImageUrl, category, tags, status } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required.' });
    if (title.trim().length > 200) return res.status(400).json({ message: 'Title must be 200 characters or fewer.' });
    if (!category) return res.status(400).json({ message: 'Category is required.' });
    if (!await Category.exists({ name: category })) {
      return res.status(400).json({ message: 'Select a valid category.' });
    }

    const cleanBody    = sanitizeHtml(body, SANITIZE_OPTIONS);
    const cleanExcerpt = excerpt ? stripHtml(excerpt).slice(0, 160) : buildExcerpt(cleanBody);
    const slug         = await validateSlug(rawSlug || title);
    const cleanCoverImageUrl = validateCoverImageUrl(coverImageUrl);

    const post = await Post.create({
      title: title.trim(),
      slug,
      body: cleanBody,
      excerpt: cleanExcerpt,
      coverImageUrl: cleanCoverImageUrl,
      category: category || '',
      tags: Array.isArray(tags) ? tags : [],
      status: status || 'draft',
      publishedAt: status === 'published' ? new Date() : null,
    });

    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

exports.adminUpdatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const { title, slug: rawSlug, body, excerpt, coverImageUrl, category, tags, status } = req.body;

    if (title && title.trim().length > 200) {
      return res.status(400).json({ message: 'Title must be 200 characters or fewer.' });
    }
    if (title)         post.title         = title.trim();
    if (rawSlug)       post.slug          = await validateSlug(rawSlug, post._id);
    if (body != null)  post.body          = sanitizeHtml(body, SANITIZE_OPTIONS);
    if (excerpt != null) post.excerpt     = excerpt ? stripHtml(excerpt).slice(0, 160) : buildExcerpt(post.body);
    if (coverImageUrl != null) post.coverImageUrl = validateCoverImageUrl(coverImageUrl);
    if (category != null) {
      if (!category) return res.status(400).json({ message: 'Category is required.' });
      if (!await Category.exists({ name: category })) {
        return res.status(400).json({ message: 'Select a valid category.' });
      }
      post.category = category;
    }
    if (Array.isArray(tags))   post.tags          = tags;

    if (status && status !== post.status) {
      post.status = status;
      if (status === 'published' && !post.publishedAt) post.publishedAt = new Date();
    }

    await post.save();
    res.json(post);
  } catch (err) {
    next(err);
  }
};

exports.adminDeletePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.adminGetStats = async (req, res, next) => {
  try {
    const [total, published, drafts, viewAgg] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Post.aggregate([{ $group: { _id: null, total: { $sum: '$viewCount' } } }]),
    ]);
    res.json({ total, published, drafts, views: viewAgg[0]?.total || 0 });
  } catch (err) {
    next(err);
  }
};

exports.adminGetRecentPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({}, { title: 1, status: 1, updatedAt: 1, viewCount: 1 })
      .sort({ updatedAt: -1 })
      .limit(5);
    res.json(posts);
  } catch (err) {
    next(err);
  }
};
