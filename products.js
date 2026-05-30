const products = [
  {
    id: "aero-tune-max",
    name: "AeroTune Max Headphones",
    category: "Audio",
    price: 299,
    oldPrice: 349,
    rating: 4.8,
    reviewsCount: 142,
    description: "Experience absolute audio purity. Engineered with hybrid active noise cancellation, custom dynamic drivers, and 45 hours of ultra-low latency playback.",
    features: [
      "Hybrid Active Noise Cancelling (ANC) up to 40dB",
      "Custom 40mm beryllium-coated dynamic drivers",
      "High-res audio certified over LDAC and AAC",
      "Premium memory foam cushions with premium eco-leather cover",
      "Sleek metal controls and dual-device multipoint connection"
    ],
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Obsidian Black", code: "#1a1a1a" },
      { name: "Platinum Silver", code: "#e5e5e5" },
      { name: "Nordic Blue", code: "#2b4560" }
    ],
    sizes: [],
    inStock: true,
    featured: true
  },
  {
    id: "cyberboard-v2",
    name: "CyberBoard V2 Mechanical Keyboard",
    category: "Keyboards",
    price: 189,
    oldPrice: 219,
    rating: 4.9,
    reviewsCount: 88,
    description: "The ultimate weapon for developers and gamers alike. Featuring a solid CNC-milled aluminum chassis, hot-swappable tactile switches, and addressable per-key RGB lighting.",
    features: [
      "CNC-milled solid aluminum enclosure",
      "Hot-swappable Kailh Box Brown tactile switches",
      "Double-shot PBT keycaps with cherry profile",
      "Wireless tri-mode: 2.4Ghz, Bluetooth 5.1, and USB-C",
      "Poron plate foam & silicone dampening pads pre-installed"
    ],
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Neon Cyberpunk", code: "#ff007f" },
      { name: "Space Grey", code: "#5a5a5a" }
    ],
    sizes: [
      { name: "75% Layout", value: "75" },
      { name: "100% Full size", value: "100" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: "lumira-smart-light",
    name: "Lumira Ambient Light Bar",
    category: "Smart Home",
    price: 79,
    oldPrice: 99,
    rating: 4.6,
    reviewsCount: 204,
    description: "Paint your room with light. Synchronize these high-fidelity LED smart bars with your desktop media or music to create an immersive entertainment experience.",
    features: [
      "16.8 million colors with addressable zones",
      "Camera-free screen and audio sync capabilities",
      "Sleek brushed aluminum housing with base stand",
      "Fully compatible with Alexa, Google Home, and Apple HomeKit",
      "Smart App controls with schedules and lighting scenes"
    ],
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Carbon Black", code: "#242424" }
    ],
    sizes: [
      { name: "Single Bar", value: "1pack" },
      { name: "Dual Pack", value: "2pack" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: "apex-chair",
    name: "Apex Ergonomic Workspace Chair",
    category: "Furniture",
    price: 449,
    oldPrice: 499,
    rating: 4.7,
    reviewsCount: 65,
    description: "Engineered to keep you supported and focused through long working hours. The Apex Chair self-adjusts to your body weight and spine alignment automatically.",
    features: [
      "Weight-sensitive auto-recline mechanism",
      "4D multidirectional adjustable armrests",
      "Ultra-breathable premium Korean mesh backrest",
      "Integrated adaptive dynamic lumbar support",
      "Reinforced aluminum wheelbase with quiet roller-blade wheels"
    ],
    image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Stealth Grey", code: "#3a3b3c" },
      { name: "Alpine White", code: "#f0f2f5" }
    ],
    sizes: [],
    inStock: true,
    featured: true
  },
  {
    id: "nomad-sleeve",
    name: "Nomad Leather Laptop Sleeve",
    category: "Accessories",
    price: 95,
    oldPrice: 110,
    rating: 4.5,
    reviewsCount: 42,
    description: "Handcrafted from Horween full-grain leather, this minimalist sleeve develops a beautiful unique patina over time while keeping your laptop protected with micro-fiber lining.",
    features: [
      "Full-grain Horween vegetable-tanned leather",
      "Soft protective microfiber internal lining",
      "Magnetic secure clasp closure",
      "Rear storage slot for notebooks and documents",
      "Heavy-duty waxed stitching for lifelong durability"
    ],
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Rustic Tan", code: "#8b5a2b" },
      { name: "Midnight Black", code: "#0f0f0f" }
    ],
    sizes: [
      { name: "MacBook Pro 14\"", value: "14" },
      { name: "MacBook Pro 16\"", value: "16" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: "veloce-chrono-watch",
    name: "Veloce Chrono Smartwatch",
    category: "Accessories",
    price: 249,
    oldPrice: 279,
    rating: 4.7,
    reviewsCount: 112,
    description: "The intersection of luxury watchmaking and next-generation fitness tracking. Features an always-on AMOLED display encased in durable space-grade titanium.",
    features: [
      "1.43-inch high-resolution Always-On AMOLED screen",
      "Space-grade lightweight titanium alloy frame",
      "Dual-frequency multi-satellite GPS navigation",
      "Advanced biometrics: Heart rate, HRV, SpO2, and Sleep tracking",
      "Up to 14 days of battery life on a single charge"
    ],
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Titanium Silver", code: "#d3d3d3" },
      { name: "Matte Black", code: "#111111" }
    ],
    sizes: [],
    inStock: true,
    featured: true
  },
  {
    id: "sonicbar-studio",
    name: "SonicBar Studio Audio Hub",
    category: "Audio",
    price: 379,
    oldPrice: 429,
    rating: 4.8,
    reviewsCount: 75,
    description: "Transform your television or desk setup into a personal cinema. Our multi-driver soundbar outputs deep virtual Dolby Atmos sound without requiring satellite speakers.",
    features: [
      "Virtual 5.1.2 surround sound with Dolby Atmos support",
      "Dual built-in subwoofers for impactful bass response",
      "HDMI eARC, optical, and optical connections",
      "Chromecast and AirPlay 2 streaming over Wi-Fi",
      "Calibrated room tuning for automated audio optimization"
    ],
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Graphite Black", code: "#181818" }
    ],
    sizes: [],
    inStock: false,
    featured: false
  },
  {
    id: "zendes-riser",
    name: "ZenDesk Bamboo Monitor Stand",
    category: "Furniture",
    price: 65,
    oldPrice: 75,
    rating: 4.4,
    reviewsCount: 129,
    description: "Elevate your monitor and tidy your desk. Crafted from sustainable organic bamboo with integrated charging hubs and slots for phones, pens, and accessories.",
    features: [
      "Sustainable premium organic moso bamboo",
      "Heavy-duty construction supporting up to 50 lbs",
      "Built-in 3-port USB charging hub",
      "Sleek carved slots for phone, tablet, and stationery",
      "Ample keyboard storage underneath to clear workspace"
    ],
    image: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&auto=format&fit=crop&q=80",
    colors: [
      { name: "Natural Bamboo", code: "#dfb074" },
      { name: "Walnut Stain", code: "#5c4033" }
    ],
    sizes: [],
    inStock: true,
    featured: false
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = products;
}
