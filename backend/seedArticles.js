const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Article = require("./models/Article");

dotenv.config();

const articles = [
  {
    title: "A Simple Guide to Building a Versatile Wardrobe",
    excerpt:
      "Start with comfortable, easy-to-pair pieces and build a wardrobe that works across more of your week.",
    content:
      "A useful wardrobe does not need to be complicated. Begin with pieces you reach for often, then look for colors and shapes that work well together.\n\nChoose comfortable essentials for everyday plans, and add one or two items that make an outfit feel more personal. Before buying something new, consider at least two ways you could wear it with what you already own.\n\nThe best wardrobe is the one that feels like you and makes getting dressed a little easier.",
    imageUrl: "https://picsum.photos/seed/zstore-versatile-wardrobe/1200/800",
    category: "Style Guide",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "How to Find a Fit That Feels Like You",
    excerpt:
      "A practical starting point for choosing proportions, checking size details, and feeling comfortable in your clothes.",
    content:
      "Fit is personal. Some people prefer a relaxed silhouette, while others feel best in a closer cut. Start by checking the size information on each product and compare it with a piece you already enjoy wearing.\n\nPay attention to the shoulders, length, and how easily you can move. If you are between sizes, think about the look you want and the fabric details listed with the item.\n\nMost importantly, choose the fit that lets you feel comfortable throughout your day.",
    imageUrl: "https://picsum.photos/seed/zstore-finding-your-fit/1200/800",
    category: "Everyday Wear",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Care Tips for Everyday Clothing",
    excerpt:
      "A few simple habits can help your favorite pieces stay in good shape for longer.",
    content:
      "Always check the care instructions on a garment before washing it. Sorting by color and fabric type can help avoid unexpected wear, and using a gentle cycle is a good option for delicate items.\n\nAir-drying when appropriate can reduce heat exposure. Store knitwear folded and give garments room to breathe between wears.\n\nSmall, consistent care habits can help you enjoy the clothes already in your wardrobe.",
    imageUrl: "https://picsum.photos/seed/zstore-clothing-care/1200/800",
    category: "Care & Materials",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Three Ways to Style a Classic Shirt",
    excerpt:
      "One familiar wardrobe staple can work for casual plans, layered looks, and more polished moments.",
    content:
      "For a relaxed outfit, wear a classic shirt with your favorite everyday bottoms and leave the collar open. For a layered look, try it open over a simple top or under a lightweight outer layer.\n\nWhen you want something more polished, button the shirt and pair it with clean, simple pieces. A small change in sleeves, layering, or accessories can give the same shirt a different feel.\n\nExperiment with what you already own and make each combination your own.",
    imageUrl: "https://picsum.photos/seed/zstore-classic-shirt/1200/800",
    category: "Outfit Ideas",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Making Color Pairing Feel Effortless",
    excerpt:
      "Use a simple color palette as a starting point for outfits that feel balanced without feeling predictable.",
    content:
      "If choosing colors feels tricky, start with a neutral base and add one color you enjoy wearing. Repeating a color in a small detail can help an outfit feel intentional.\n\nYou can also experiment with shades that sit close together, or pair a deeper tone with a lighter one for contrast. There is no single right answer: the most useful palette is one you feel good in.\n\nTry a new combination with pieces you already own before deciding what to add next.",
    imageUrl: "https://picsum.photos/seed/zstore-color-pairing/1200/800",
    category: "Style Guide",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Meet the ZStore Edit: Pieces for Every Day",
    excerpt:
      "Discover an easy place to start when you are looking for comfortable pieces and fresh outfit inspiration.",
    content:
      "A good everyday outfit starts with pieces that feel right for your routine. ZStore brings clothing together across familiar categories, so you can explore different looks and find details that suit your personal style.\n\nBrowse the Men and Women collections, or start with Top Wear and Bottom Wear. Each product page includes details such as available sizes, colors, images, and stock information to help you make a considered choice.\n\nReady to find your next favorite? Explore the collection and save the pieces you like in your cart.",
    imageUrl: "https://picsum.photos/seed/zstore-edit-everyday/1200/800",
    category: "ZStore Edit",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Refresh Your Everyday Rotation",
    excerpt:
      "Small styling changes can make familiar wardrobe pieces feel new again. Find inspiration and explore the ZStore catalog.",
    content:
      "Refreshing your wardrobe can begin with what you already own. Try a new color combination, layer a familiar shirt differently, or build an outfit around a piece you have not worn in a while.\n\nWhen you are ready to explore something new, browse ZStore by collection or use search and filters to narrow down the catalog. Product pages make it easy to compare available options before you decide.\n\nTake a look through the latest pieces and find something that works for your own everyday rotation.",
    imageUrl: "https://picsum.photos/seed/zstore-refresh-rotation/1200/800",
    category: "Shop ZStore",
    author: "ZStore Editorial",
    isPublished: true,
  },
  {
    title: "Your Next Outfit Starts at ZStore",
    excerpt:
      "From browsing collections to reviewing product details, ZStore gives you a straightforward way to explore your next look.",
    content:
      "Finding an outfit should leave room for your own point of view. Start with a category you enjoy, browse the available pieces, and open a product page to check its description, images, sizes, and colors.\n\nYou can add your selections to a cart as you explore. When you sign in, your guest cart can be brought into your account, making it easier to continue shopping and manage your orders in one place.\n\nExplore ZStore today and put together a look that feels like you.",
    imageUrl: "https://picsum.photos/seed/zstore-next-outfit/1200/800",
    category: "Discover ZStore",
    author: "ZStore Editorial",
    isPublished: true,
  },
];

const seedArticles = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to seed articles");
  }

  await mongoose.connect(process.env.MONGO_URI);
  let created = 0;
  for (const article of articles) {
    const slug = article.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const existingArticle = await Article.findOne({ slug });
    if (!existingArticle) {
      await Article.create({ ...article, slug, publishedAt: new Date() });
      created += 1;
    }
  }
  console.log(`Seeded ${created} new articles.`);
};

seedArticles()
  .catch((error) => {
    console.error("Error seeding articles:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
