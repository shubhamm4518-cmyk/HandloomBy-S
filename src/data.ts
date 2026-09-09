import { Product, Category, FAQ, Coupon, Review, HeroSlide } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'keychains',
    name: 'Bespoke Keychains & Charms',
    slug: 'keychains',
    image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'hair-accessories',
    name: 'Artisanal Hair Accessories',
    slug: 'hair-accessories',
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'bouquets-decor',
    name: 'Evergreen Bouquets & Decor',
    slug: 'bouquets-decor',
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'wearables',
    name: 'Crochet Wearables',
    slug: 'wearables',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80'
  }
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    title: 'Aura Crochet Sunflower Bouquet',
    description: 'An evergreen, hand-knitted vibrant yellow sunflower wrapped elegantly in premium protective kraft paper with a rustic twine bow. Lovingly handcrafted using ultra-soft milk cotton yarn, featuring a sturdy adjustable stem and delicate green leaves. It makes a beautiful everlasting gift that never fades, perfect for desk decor, study tables, or special surprises.',
    price: 349,
    discount: 5,
    rating: 4.9,
    reviewCount: 42,
    category: 'bouquets-decor',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 12,
    specifications: {
      'Material': 'Premium Milk Cotton Yarn',
      'Stem Support': 'Flexible Rust-resistant Metal Wire Core',
      'Height': '30 cm',
      'Flower Diameter': '10.5 cm',
      'Inclusions': '1 Hand-knitted Sunflower Stalk + Kraft Gift Wrapping + Bow'
    },
    isFeatured: true,
    isBestSeller: true,
    createdAt: '2026-06-01T10:00:00Z'
  },
  {
    id: 'prod-2',
    title: 'Gilded Daisy Crochet Hair Clips (Set of 3)',
    description: 'Add a touch of pure floral grace to your hair. This set of three delicate hand-crocheted daisy flower clips features pristine white petals and is elegantly centered with a shimmering metallic gold bead. Slipped onto secure, rust-resistant alligator clasps, they hold firmly to any hair type without causing damage or tugging.',
    price: 199,
    discount: 10,
    rating: 4.8,
    reviewCount: 26,
    category: 'hair-accessories',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 35,
    specifications: {
      'Material': '100% Organic Soft Cotton Yarn & Gilded Beads',
      'Clasp Type': 'Stainless Steel Non-slip Alligator Clip',
      'Quantity': 'Set of 3 hair clips',
      'Flower Size': '3.2 cm each'
    },
    isFeatured: true,
    isNewArrival: true,
    createdAt: '2026-06-15T12:00:00Z'
  },
  {
    id: 'prod-3',
    title: 'Jasmine Bloom Ruffled Scrunchie',
    description: 'An adorable sky-blue ruffled crochet scrunchie embellished with an attached delicate white jasmine blossom. Crafted with a premium elastic band that maintains high stretchability while being incredibly gentle, reducing hair breakage and creases compared to standard ties.',
    price: 149,
    discount: 0,
    rating: 4.7,
    reviewCount: 18,
    category: 'hair-accessories',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 25,
    specifications: {
      'Material': 'Ultra-soft Baby Acrylic & Cotton Blend Yarn',
      'Inner Core': 'High-stretch Durable Elastic Band',
      'Accent Blossom': 'Attached white jasmine flower with yellow center',
      'Care': 'Hand wash gently with mild detergent'
    },
    isNewArrival: true,
    createdAt: '2026-06-20T15:45:00Z'
  },
  {
    id: 'prod-4',
    title: 'Blossom Harmony Floral Wristlet / Bracelet',
    description: 'Adorn your wrist with a garden of everlasting flowers. This handcrafted floral wristlet is stitched with a cluster of vibrant pink and deep crimson crocheted roses set along a flexible, comfortable leaf-green bands. Perfect for bridesmaid corsages, cottagecore aesthetic outfits, or a cute hand-knitted accent.',
    price: 249,
    discount: 15,
    rating: 4.9,
    reviewCount: 15,
    category: 'wearables',
    images: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 15,
    specifications: {
      'Material': 'Bespoke Premium Combed Cotton Yarn',
      'Band Design': 'Highly elastic leaf-stitch crochet base fits all wrist sizes',
      'Flowers': '5 miniature 3D crocheted roses (pink & crimson red)',
      'Theme': 'Cottagecore & Floral elegance'
    },
    isFeatured: true,
    isBestSeller: true,
    createdAt: '2026-05-20T09:30:00Z'
  },
  {
    id: 'prod-5',
    title: 'Acro-Spider Crochet Superhero Keychain',
    description: 'Keep your keys guarded with this adorable, hand-knitted amigurumi superhero in a classic black and red suit (inspired by Miles Morales Spider-man). Handcrafted with meticulous precision, complete with custom-stitched eyes and red spider emblem. Attached to a robust metal split-ring.',
    price: 179,
    discount: 5,
    rating: 5.0,
    reviewCount: 29,
    category: 'keychains',
    images: [
      'https://images.unsplash.com/photo-1554050857-c84a8abdb5e2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 20,
    specifications: {
      'Material': '100% Combed Milk Cotton Yarn',
      'Filling': 'Premium Hypoallergenic Polyfill Stuffing',
      'Hardware': 'Sturdy silver-finished split ring with chain connector',
      'Height': '8.5 cm (excluding chain)'
    },
    isFeatured: true,
    createdAt: '2026-05-10T08:15:00Z'
  },
  {
    id: 'prod-6',
    title: 'Chiquito Avocado Happy Keychain',
    description: 'An incredibly happy, smiling mini avocado amigurumi keychain! Features a vibrant dual-tone design (rich forest green outer rind and a creamy light-yellow face), completed with a cute hand-stitched happy smile, tiny pink cheeks, and a dark chocolate brown seed center. Adds instant joy to your backpack, handbag, or vehicle keys.',
    price: 149,
    discount: 10,
    rating: 4.9,
    reviewCount: 31,
    category: 'keychains',
    images: [
      'https://images.unsplash.com/photo-1566854188448-f62629b392ee?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 40,
    specifications: {
      'Material': 'Plush Cotton & Acrylic Blended Yarn',
      'Filling': 'Premium Soft Fiberfill',
      'Hardware': 'Durable steel split-ring',
      'Dimensions': '6.5 cm x 5.0 cm'
    },
    isBestSeller: true,
    createdAt: '2026-06-05T14:30:00Z'
  },
  {
    id: 'prod-7',
    title: 'Nazar Protection Evil Eye Keychain',
    description: 'Bring luck and ward off negative energies with our beautifully crocheted circular Nazar (Evil Eye) protection charm. Features rich, vibrant concentric rings of royal blue, white, powder blue, and black. Compact, sturdy, double-sided, and lightweight, making it an excellent protective charm for your keys or car rearview mirror.',
    price: 129,
    discount: 0,
    rating: 4.8,
    reviewCount: 22,
    category: 'keychains',
    images: [
      'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 50,
    specifications: {
      'Material': 'High-tensile Mercerized Cotton Yarn',
      'Design': 'Double-sided symmetric crochet pattern',
      'Diameter': '5.5 cm',
      'Hardware': 'Heavy-duty silver split-ring and chain connector'
    },
    isNewArrival: true,
    createdAt: '2026-06-25T10:00:00Z'
  },
  {
    id: 'prod-8',
    title: 'Twin Cherry Amigurumi Bag Charm',
    description: 'Double the sweetness with these adorable twin red cherries! Beautifully hand-crocheted in high-grade plush red cotton yarn, connected by a green leaf stalk and completed with a gorgeous hand-knitted bow. Perfect for accessorizing your tote bags, backpacks, purses, or keys with an aesthetic pop of color.',
    price: 139,
    discount: 5,
    rating: 5.0,
    reviewCount: 14,
    category: 'keychains',
    images: [
      'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 18,
    specifications: {
      'Material': 'Premium Soft Cotton Yarn',
      'Stuffing': 'Elastic Poly-Fiber Fill',
      'Hardware': 'Silver metal split ring with lobster clasp',
      'Cherry Diameter': '3.0 cm each'
    },
    isFeatured: true,
    createdAt: '2026-06-28T16:10:00Z'
  }
];

export const DEFAULT_FAQS: FAQ[] = [
  {
    question: 'How long does it take to make and ship my crochet order?',
    answer: 'We dispatch all ready-to-ship items (like our stock keychains and hair accessories) within 24 to 48 hours. Custom orders or larger crochet bouquets take 3-5 days to meticulously hand-knit before dispatch. Standard domestic shipping then takes 3-6 business days.'
  },
  {
    question: 'Are all your products 100% handmade?',
    answer: 'Yes, absolutely! Every single item on HandloomByShravani is carefully hand-knitted stitch-by-stitch by local artisans using premium quality, skin-friendly cotton and acrylic yarns. We do not use any machine-knit shortcuts, preserving authentic craftsmanship.'
  },
  {
    question: 'Can I wash my crocheted accessories?',
    answer: 'Yes! Most of our keychains, hair clips, and scrunchies can be gently hand-washed. We recommend soaking them in cold water with a drop of mild baby shampoo, rinsing gently without twisting or wringing, and letting them air-dry flat in the shade to maintain their perfect shape and texture.'
  },
  {
    question: 'Do you accept custom colors, bulk orders, or personalized designs?',
    answer: 'We love custom projects! Whether you want a customized flower bouquet with a specific color scheme, custom characters, or bulk party favors for birthdays/weddings, we are here to help. Tap the floating WhatsApp button to chat with us directly and discuss your ideas!'
  }
];

export const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'cp-1',
    code: 'CROCHET10',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 300,
    isActive: true
  },
  {
    id: 'cp-2',
    code: 'YARNLOVE50',
    discountType: 'fixed',
    discountValue: 50,
    minPurchase: 500,
    isActive: true
  }
];

export const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    userId: 'user-1',
    userName: 'Aanya Sharma',
    rating: 5,
    comment: 'This sunflower is incredibly beautiful! The wrapping is so neat and premium. It sits on my office desk and never fails to make me smile. Excellent quality yarn and stitching!',
    createdAt: '2026-06-12T14:22:00Z'
  },
  {
    id: 'rev-2',
    productId: 'prod-6',
    userId: 'user-2',
    userName: 'Rohan Deshmukh',
    rating: 5,
    comment: 'The avocado keychain is adorable! Stitched to perfection. I put it on my backpack and everyone keeps asking where I got it. Highly recommended!',
    createdAt: '2026-06-18T08:11:00Z'
  },
  {
    id: 'rev-3',
    productId: 'prod-2',
    userId: 'user-3',
    userName: 'Sneha Patel',
    rating: 5,
    comment: 'Super cute daisy clips! The gold beads in the center look extremely elegant. They hold my hair securely and look very classy. Loved the tiny eco-friendly packaging as well.',
    createdAt: '2026-06-20T11:45:00Z'
  },
  {
    id: 'rev-4',
    productId: 'prod-5',
    userId: 'user-4',
    userName: 'Priya Iyer',
    rating: 5,
    comment: 'Bought the superhero keychain for my keys. The quality of the stitch is top-notch, robust and firm. It doesn\'t lose shape even inside a tight pocket. Very happy!',
    createdAt: '2026-06-02T16:05:00Z'
  }
];

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    title: "Charming Handcrafted Crochet Keychains & Charms",
    subtitle: "Stitched with Love & Whimsical Detail",
    description: "Add instant warmth and personality to your everyday essentials. Discover our hand-knitted amigurumi keychains, including smiling avocados, protective Nazar charms, and cute mini superheroes.",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1200&q=80",
    cta: "Shop Keychains & Charms",
    link: "/products?category=keychains"
  },
  {
    id: 'slide-2',
    title: "Everlasting Crochet Flower Bouquets",
    subtitle: "The Perfect Floral Surprises That Never Fade",
    description: "Brighten your study desk, room, or study tables with our adorable handcrafted yarn sunflowers, floral wristlets, and beautiful evergreen stalks that never wilt.",
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80",
    cta: "Browse Crochet Bouquets",
    link: "/products?category=bouquets-decor"
  },
  {
    id: 'slide-3',
    title: "Adorable Hand-Knitted Hair Accessories",
    subtitle: "Soft, Crease-free & Beautifully Detailed",
    description: "Discover our delicate daisy flower clips with gilded central beads and jasmine ruffled scrunchies designed to be incredibly gentle on your hair and high on aesthetics.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80",
    cta: "Explore Hair Accessories",
    link: "/products?category=hair-accessories"
  }
];

