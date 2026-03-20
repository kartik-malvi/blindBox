import bcrypt from "bcryptjs";
import { PrismaClient, UserRole, type PoolItemType } from "@prisma/client";

const prisma = new PrismaClient();

const collectibles = [
  {
    code: "OBS-PHANTOM",
    slug: "obsidian-phantom",
    name: "Obsidian Phantom",
    collection: "Noir Archive",
    accent: "#f4ca64",
    image: "/products/obsidian-phantom.svg",
    stock: 8,
    retailPrice: "96.00",
    description:
      "Mirror-black resin and gold leaf detailing inspired by museum-grade chase pieces.",
    fixed: true,
    random: true,
    weight: 1
  },
  {
    code: "GLD-ONI",
    slug: "gilded-oni",
    name: "Gilded Oni",
    collection: "Midnight Court",
    accent: "#e7ab37",
    image: "/products/gilded-oni.svg",
    stock: 6,
    retailPrice: "104.00",
    description:
      "A ceremonial mask figure with burnished gold trim and cathedral-red inner glow.",
    fixed: true,
    random: true,
    weight: 2
  },
  {
    code: "CRM-SERAPH",
    slug: "chrome-seraph",
    name: "Chrome Seraph",
    collection: "Neon Reliquary",
    accent: "#d0d5dd",
    image: "/products/chrome-seraph.svg",
    stock: 5,
    retailPrice: "112.00",
    description:
      "Winged armor plating rendered like a concept collectible from a cyber opera.",
    fixed: true,
    random: false,
    weight: 0
  },
  {
    code: "SOL-MARAUDER",
    slug: "solar-marauder",
    name: "Solar Marauder",
    collection: "Vault Raiders",
    accent: "#ff8a3d",
    image: "/products/solar-marauder.svg",
    stock: 4,
    retailPrice: "119.00",
    description:
      "A trophy-grade raider silhouette with orange furnace accents under smoked lacquer.",
    fixed: true,
    random: false,
    weight: 0
  },
  {
    code: "NOI-VALKYRIE",
    slug: "noir-valkyrie",
    name: "Noir Valkyrie",
    collection: "Shadow Procession",
    accent: "#9d8cff",
    image: "/products/noir-valkyrie.svg",
    stock: 10,
    retailPrice: "88.00",
    description:
      "High-volume pool favorite with luminous trim and a lacquered violet halo.",
    fixed: false,
    random: true,
    weight: 5
  },
  {
    code: "QTM-TIGER",
    slug: "quantum-tiger",
    name: "Quantum Tiger",
    collection: "Chrome Menagerie",
    accent: "#44d1ff",
    image: "/products/quantum-tiger.svg",
    stock: 7,
    retailPrice: "92.00",
    description:
      "Striped chrome plating and light-pipe accents that feel part collectible, part machine.",
    fixed: false,
    random: true,
    weight: 3
  },
  {
    code: "VLT-REAPER",
    slug: "velvet-reaper",
    name: "Velvet Reaper",
    collection: "Midnight Court",
    accent: "#d36a9c",
    image: "/products/velvet-reaper.svg",
    stock: 5,
    retailPrice: "99.00",
    description:
      "A deep crimson executioner silhouette with velvet matte finish and gold pinstripes.",
    fixed: false,
    random: true,
    weight: 2
  },
  {
    code: "CEL-ATLAS",
    slug: "celestial-atlas",
    name: "Celestial Atlas",
    collection: "Astral Index",
    accent: "#f6e8c3",
    image: "/products/celestial-atlas.svg",
    stock: 3,
    retailPrice: "129.00",
    description:
      "A low-drop map keeper variant intended to read like a premium surprise pull.",
    fixed: false,
    random: true,
    weight: 1
  }
] satisfies Array<{
  code: string;
  slug: string;
  name: string;
  collection: string;
  accent: string;
  image: string;
  stock: number;
  retailPrice: string;
  description: string;
  fixed: boolean;
  random: boolean;
  weight: number;
}>;

async function resetData() {
  await prisma.stripeWebhookEvent.deleteMany();
  await prisma.skuAssignment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.poolItem.deleteMany();
  await prisma.sku.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
}

async function seedUsers() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@shopline.example";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe12345!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.create({
    data: {
      email: adminEmail.toLowerCase(),
      name: "Blind Box Curator",
      passwordHash,
      role: UserRole.ADMIN
    }
  });
}

async function seedCollectibles() {
  for (const [index, collectible] of collectibles.entries()) {
    const product = await prisma.product.create({
      data: {
        name: collectible.name,
        slug: collectible.slug,
        description: collectible.description,
        collection: collectible.collection,
        heroImage: collectible.image,
        accent: collectible.accent
      }
    });

    const sku = await prisma.sku.create({
      data: {
        productId: product.id,
        code: collectible.code,
        name: collectible.name,
        description: collectible.description,
        image: collectible.image,
        retailPrice: collectible.retailPrice,
        stock: collectible.stock
      }
    });

    const poolEntries: Array<{ type: PoolItemType; weight: number }> = [];

    if (collectible.fixed) {
      poolEntries.push({ type: "FIXED", weight: 1 });
    }

    if (collectible.random) {
      poolEntries.push({ type: "RANDOM", weight: collectible.weight });
    }

    if (poolEntries.length > 0) {
      await prisma.poolItem.createMany({
        data: poolEntries.map((entry) => ({
          skuId: sku.id,
          type: entry.type,
          weight: entry.weight,
          displayOrder: index
        }))
      });
    }
  }
}

async function main() {
  await resetData();
  await seedUsers();
  await seedCollectibles();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
