const express = require("express");
const Article = require("../models/Article");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

const articleFields = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Article details are required" };
  }

  const fields = [
    "title",
    "excerpt",
    "content",
    "imageUrl",
    "category",
    "author",
  ];

  for (const field of fields) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return { error: `${field} is required` };
    }
  }

  if (body.title.trim().length > 120) {
    return { error: "Title must be 120 characters or fewer" };
  }
  if (body.excerpt.trim().length > 300) {
    return { error: "Excerpt must be 300 characters or fewer" };
  }
  if (body.content.trim().length > 20000) {
    return { error: "Content must be 20000 characters or fewer" };
  }
  if (body.category.trim().length > 60 || body.author.trim().length > 80) {
    return { error: "Category or author is too long" };
  }
  if (typeof body.isPublished !== "boolean") {
    return { error: "Publication status must be true or false" };
  }
  if (!createSlug(body.title.trim())) {
    return { error: "Title must contain at least one letter or number" };
  }

  try {
    const imageUrl = new URL(body.imageUrl);
    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== "picsum.photos"
    ) {
      return { error: "Article images must use a secure Picsum URL" };
    }
  } catch {
    return { error: "A valid Picsum image URL is required" };
  }

  return {
    value: {
      title: body.title.trim(),
      excerpt: body.excerpt.trim(),
      content: body.content.trim(),
      imageUrl: body.imageUrl.trim(),
      category: body.category.trim(),
      author: body.author.trim(),
      isPublished: body.isPublished,
    },
  };
};

const createSlug = (title) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);

const handleArticleError = (error, res) => {
  if (error.code === 11000) {
    res.status(409).json({ message: "An article with this title already exists" });
    return;
  }

  console.error("Article operation failed:", error.message);
  res.status(500).json({ message: "Server Error" });
};

router.get("/", async (req, res) => {
  try {
    const articles = await Article.find({ isPublished: true })
      .select("title slug excerpt imageUrl category author publishedAt createdAt")
      .sort({ publishedAt: -1 });
    res.json(articles);
  } catch (error) {
    handleArticleError(error, res);
  }
});

router.get("/admin", protect, admin, async (req, res) => {
  try {
    const articles = await Article.find({}).sort({ updatedAt: -1 });
    res.json(articles);
  } catch (error) {
    handleArticleError(error, res);
  }
});

router.post("/", protect, admin, async (req, res) => {
  const result = articleFields(req.body);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  try {
    const article = await Article.create({
      ...result.value,
      slug: createSlug(result.value.title),
      publishedAt: result.value.isPublished ? new Date() : null,
    });
    res.status(201).json(article);
  } catch (error) {
    handleArticleError(error, res);
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const article = await Article.findOne({
      slug: req.params.slug,
      isPublished: true,
    });
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    res.json(article);
  } catch (error) {
    handleArticleError(error, res);
  }
});

router.put("/:id", protect, admin, async (req, res) => {
  const result = articleFields(req.body);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    const wasPublished = article.isPublished;
    Object.assign(article, result.value, {
      slug: createSlug(result.value.title),
    });
    if (result.value.isPublished && !wasPublished) {
      article.publishedAt = new Date();
    } else if (!result.value.isPublished) {
      article.publishedAt = null;
    }

    await article.save();
    res.json(article);
  } catch (error) {
    handleArticleError(error, res);
  }
});

router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    res.json({ message: "Article deleted successfully" });
  } catch (error) {
    handleArticleError(error, res);
  }
});

module.exports = router;
