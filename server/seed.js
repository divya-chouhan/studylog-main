require('dotenv').config();
require('./config/dns')();
const mongoose = require('mongoose');
const User     = require('./models/User');
const Category = require('./models/Category');
const Post     = require('./models/Post');

const CATEGORIES = [
  { name: 'Mathematics',     slug: 'mathematics' },
  { name: 'Physics',         slug: 'physics' },
  { name: 'Chemistry',       slug: 'chemistry' },
  { name: 'Biology',         slug: 'biology' },
  { name: 'Computer Science',slug: 'computer-science' },
  { name: 'History',         slug: 'history' },
  { name: 'English',         slug: 'english' },
];

const POSTS = [
  {
    title: 'Introduction to Quadratic Equations',
    slug: 'introduction-to-quadratic-equations',
    excerpt: 'Learn the fundamentals of quadratic equations, how to solve them using the quadratic formula, and real-world applications.',
    body: '<h2>What is a Quadratic Equation?</h2><p>A quadratic equation is a second-degree polynomial equation of the form <code>ax² + bx + c = 0</code>, where a ≠ 0.</p><h2>The Quadratic Formula</h2><p>The solutions are given by:</p><pre><code>x = (-b ± √(b² - 4ac)) / 2a</code></pre><h2>Example</h2><p>Solve x² - 5x + 6 = 0</p><blockquote>Using the formula: x = (5 ± √(25-24)) / 2 = (5 ± 1) / 2, so x = 3 or x = 2</blockquote>',
    category: 'Mathematics',
    tags: ['algebra', 'quadratic', 'class 10'],
    status: 'published',
    viewCount: 142,
    publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Newton's Laws of Motion Explained",
    slug: 'newtons-laws-of-motion',
    excerpt: "A complete breakdown of Newton's three laws of motion with examples and diagrams for easy understanding.",
    body: "<h2>First Law - Law of Inertia</h2><p>An object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.</p><h2>Second Law - F = ma</h2><p>The acceleration of an object depends on the net force and its mass.</p><pre><code>Force = Mass × Acceleration\nF = ma</code></pre><h2>Third Law - Action and Reaction</h2><p>For every action, there is an equal and opposite reaction.</p>",
    category: 'Physics',
    tags: ['mechanics', 'newton', 'class 11'],
    status: 'published',
    viewCount: 98,
    publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Periodic Table: Groups and Periods',
    slug: 'periodic-table-groups-and-periods',
    excerpt: 'Understand how the periodic table is organised into groups and periods and what that means for element properties.',
    body: '<h2>Organisation</h2><p>The periodic table has 18 groups (vertical columns) and 7 periods (horizontal rows).</p><h2>Groups</h2><p>Elements in the same group share similar chemical properties. Group 1 elements are alkali metals and Group 17 are halogens.</p><h2>Periods</h2><p>Across a period, atomic number increases by 1 each step from left to right.</p>',
    category: 'Chemistry',
    tags: ['periodic table', 'elements', 'class 10'],
    status: 'published',
    viewCount: 76,
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Cell Division: Mitosis vs Meiosis',
    slug: 'cell-division-mitosis-vs-meiosis',
    excerpt: 'A clear comparison of mitosis and meiosis including their phases, purpose, and outcomes.',
    body: '<h2>Mitosis</h2><p>Mitosis produces two identical daughter cells. It is used for growth, repair, and asexual reproduction. Phases: Prophase, Metaphase, Anaphase, Telophase.</p><h2>Meiosis</h2><p>Meiosis produces four genetically unique cells with half the chromosomes. Used in sexual reproduction.</p><h2>Key Differences</h2><blockquote>Mitosis: 2 cells, same chromosomes. Meiosis: 4 cells, half chromosomes.</blockquote>',
    category: 'Biology',
    tags: ['cells', 'mitosis', 'meiosis', 'class 11'],
    status: 'published',
    viewCount: 63,
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Python Basics: Functions and Loops',
    slug: 'python-basics-functions-and-loops',
    excerpt: 'A beginner-friendly guide to Python functions, for loops, while loops, and when to use each.',
    body: '<h2>Functions</h2><p>Functions group reusable code. Define with the def keyword.</p><pre><code>def greet(name):\n    return f"Hello, {name}!"</code></pre><h2>For Loops</h2><pre><code>for i in range(5):\n    print(i)</code></pre><h2>While Loops</h2><pre><code>count = 0\nwhile count < 5:\n    print(count)\n    count += 1</code></pre>',
    category: 'Computer Science',
    tags: ['python', 'programming', 'loops', 'functions'],
    status: 'published',
    viewCount: 189,
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'The French Revolution: Causes and Effects',
    slug: 'french-revolution-causes-and-effects',
    excerpt: 'An overview of the key causes, major events, and lasting effects of the French Revolution from 1789.',
    body: '<h2>Main Causes</h2><p>Financial crisis, social inequality (Three Estates), food shortages, and the influence of Enlightenment ideas.</p><h2>Key Events</h2><p>Storming of the Bastille (1789), Declaration of the Rights of Man, Rise of Napoleon Bonaparte.</p><h2>Effects</h2><blockquote>The Revolution ended the absolute monarchy, spread democratic ideals across Europe, and reshaped modern politics.</blockquote>',
    category: 'History',
    tags: ['french revolution', 'europe', 'class 9'],
    status: 'published',
    viewCount: 54,
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
];

async function seed() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Category.deleteMany(), Post.deleteMany()]);
  console.log('Cleared existing data');

  // Create admin user
  const admin = await User.create({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    role: 'admin',
  });
  console.log(`Admin created: ${admin.email}`);

  // Create categories
  await Category.insertMany(CATEGORIES);
  console.log(`${CATEGORIES.length} categories created`);

  // Create posts
  await Post.insertMany(POSTS);
  console.log(`${POSTS.length} posts created`);

  console.log('\nSeed complete.');
  console.log(`Admin login: ${process.env.ADMIN_EMAIL}`);
  console.log('Password:    configured from ADMIN_PASSWORD');
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
