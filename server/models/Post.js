const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title:         { type: String, required: true, trim: true, maxlength: 200 },
  slug:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  body:          { type: String, default: '' },
  excerpt:       { type: String, default: '' },
  coverImageUrl: { type: String, default: '' },
  category:      { type: String, required: true, trim: true },
  tags:          { type: [String], default: [] },
  status:        { type: String, enum: ['draft', 'published'], default: 'draft' },
  viewCount:     { type: Number, default: 0 },
  publishedAt:   { type: Date, default: null },
}, { timestamps: true });

// Text index for search
postSchema.index({ title: 'text', excerpt: 'text', tags: 'text', category: 'text' });

module.exports = mongoose.model('Post', postSchema);
