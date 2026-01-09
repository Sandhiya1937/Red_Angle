import { PrismaClient } from '@prisma/client';
import "dotenv/config";
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');
  const packageServices = [
    {
      packageId: 1,
      packageTitle: 'Basic Photography Package',
      packageType: 'Photography',
      price: 15000.00,
    },
    {
      packageId: 2,
      packageTitle: 'Premium Photography Package',
      packageType: 'Photography',
      price: 35000.00,
    },
    {
      packageId: 3,
      packageTitle: 'Luxury Photography Package',
      packageType: 'Photography',
      price: 75000.00,
    },
    {
      packageId: 4,
      packageTitle: 'Basic Videography Package',
      packageType: 'Videography',
      price: 25000.00,
    },
    {
      packageId: 5,
      packageTitle: 'Premium Videography Package',
      packageType: 'Videography',
      price: 50000.00,
    },
    {
      packageId: 6,
      packageTitle: 'Cinematic Videography Package',
      packageType: 'Videography',
      price: 100000.00,
    },
    {
      packageId: 7,
      packageTitle: 'Basic Photo + Video Combo',
      packageType: 'Combo',
      price: 35000.00,
    },
    {
      packageId: 8,
      packageTitle: 'Premium Photo + Video Combo',
      packageType: 'Combo',
      price: 75000.00,
    },
    {
      packageId: 9,
      packageTitle: 'Complete Wedding Coverage',
      packageType: 'Combo',
      price: 150000.00,
    },
    {
      packageId: 10,
      packageTitle: 'Drone Photography Package',
      packageType: 'Aerial',
      price: 20000.00,
    },
    {
      packageId: 11,
      packageTitle: 'Pre-Wedding Shoot',
      packageType: 'Photography',
      price: 30000.00,
    },
    {
      packageId: 12,
      packageTitle: 'Engagement Photography',
      packageType: 'Photography',
      price: 18000.00,
    },
    {
      packageId: 13,
      packageTitle: 'Corporate Event Package',
      packageType: 'Photography',
      price: 40000.00,
    },
    {
      packageId: 14,
      packageTitle: 'Birthday Party Package',
      packageType: 'Combo',
      price: 25000.00,
    },
    {
      packageId: 15,
      packageTitle: 'Anniversary Photo Shoot',
      packageType: 'Photography',
      price: 15000.00,
    },
    {
      packageId: 16,
      packageTitle: 'Professional Photoshoot',
      packageType: 'Photography',
      price: 12000.00,
    },
    {
      packageId: 17,
      packageTitle: 'Product Photography',
      packageType: 'Photography',
      price: 10000.00,
    },
    {
      packageId: 18,
      packageTitle: 'Real Estate Photography',
      packageType: 'Photography',
      price: 8000.00,
    },
    {
      packageId: 19,
      packageTitle: 'Fashion Photoshoot',
      packageType: 'Photography',
      price: 45000.00,
    },
    {
      packageId: 20,
      packageTitle: 'Documentary Videography',
      packageType: 'Videography',
      price: 60000.00,
    },
  ];

  for (const pkg of packageServices) {
    const created = await prisma.packageServices.upsert({
      where: { id: pkg.packageId },
      update: {},
      create: {
        id: pkg.packageId,
        packageTitle: pkg.packageTitle,
        packageType: pkg.packageType,
        price: pkg.price,
      },
    });
    console.log(`Upserted package service: ${created.packageTitle}`);
  }

  // Seed Combo Events
  const comboEvents = [
    {
      id: 1,
      comboName: 'Photo + Video Essentials',
      description: 'Core coverage for events with both photography and videography.',
    },
    {
      id: 2,
      comboName: 'Premium Wedding Story',
      description: 'Extended hours, creative edits, and premium deliverables.',
    },
    {
      id: 3,
      comboName: 'Corporate Highlight',
      description: 'Coverage tailored for corporate launches and conferences.',
    },
  ];

  for (const combo of comboEvents) {
    const created = await prisma.comboEvent.upsert({
      where: { id: combo.id },
      update: {},
      create: {
        id: combo.id,
        comboName: combo.comboName,
        description: combo.description,
      },
    });
    console.log(`Upserted combo: ${created.comboName}`);
  }

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
   
  });
