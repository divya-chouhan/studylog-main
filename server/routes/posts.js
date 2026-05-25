const router = require('express').Router();
const { getPosts, getPostBySlug, incrementView } = require('../controllers/postController');

router.get('/',            getPosts);
router.get('/:slug',       getPostBySlug);
router.post('/:slug/view', incrementView);

module.exports = router;
