const router  = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  adminGetPosts, adminGetPost, adminCreatePost,
  adminUpdatePost, adminDeletePost, adminGetStats, adminGetRecentPosts,
} = require('../controllers/postController');
const {
  createCategory, updateCategory, deleteCategory,
} = require('../controllers/categoryController');

// All admin routes require authentication
router.use(protect);

// Stats
router.get('/stats',         adminGetStats);
router.get('/recent-posts',  adminGetRecentPosts);

// Posts
router.get('/posts',          adminGetPosts);
router.get('/posts/:id',      adminGetPost);
router.post('/posts',         adminCreatePost);
router.put('/posts/:id',      adminUpdatePost);
router.delete('/posts/:id',   adminDeletePost);

// Categories
router.post('/categories',       createCategory);
router.put('/categories/:id',    updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
