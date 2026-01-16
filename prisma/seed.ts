import { PrismaClient, Role, MatchStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clear existing data
  await prisma.message.deleteMany()
  await prisma.match.deleteMany()
  await prisma.productRequest.deleteMany()
  await prisma.trip.deleteMany()
  await prisma.user.deleteMany()

  // Create test users
  const passwordHash = await bcrypt.hash('password123', 12)

  const traveller = await prisma.user.create({
    data: {
      email: 'traveller@test.com',
      passwordHash,
      role: Role.TRAVELLER,
      name: 'John Traveller',
      phone: '+48 123 456 789',
    },
  })
  console.log('Created traveller:', traveller.email)

  const buyer = await prisma.user.create({
    data: {
      email: 'buyer@test.com',
      passwordHash,
      role: Role.BUYER,
      name: 'Jane Buyer',
      phone: '+48 987 654 321',
    },
  })
  console.log('Created buyer:', buyer.email)

  // Create additional users
  const traveller2 = await prisma.user.create({
    data: {
      email: 'traveller2@test.com',
      passwordHash,
      role: Role.TRAVELLER,
      name: 'Mike Explorer',
    },
  })

  const buyer2 = await prisma.user.create({
    data: {
      email: 'buyer2@test.com',
      passwordHash,
      role: Role.BUYER,
      name: 'Sarah Shopper',
    },
  })

  // Create trips
  const trip1 = await prisma.trip.create({
    data: {
      travellerId: traveller.id,
      originCity: 'Warsaw',
      destinationCity: 'Paris',
      departDate: new Date('2025-02-15'),
      returnDate: new Date('2025-02-20'),
      capacityKg: 10,
      acceptedCategories: ['Electronics', 'Perfume', 'Cosmetics'],
      notes: 'Can bring items up to 10kg. Happy to help with duty-free purchases.',
    },
  })
  console.log('Created trip:', trip1.originCity, '->', trip1.destinationCity)

  const trip2 = await prisma.trip.create({
    data: {
      travellerId: traveller.id,
      originCity: 'Berlin',
      destinationCity: 'Warsaw',
      departDate: new Date('2025-03-01'),
      returnDate: new Date('2025-03-05'),
      capacityKg: 5,
      acceptedCategories: ['Spirits', 'Tobacco'],
      notes: 'Short trip, limited capacity.',
    },
  })

  const trip3 = await prisma.trip.create({
    data: {
      travellerId: traveller2.id,
      originCity: 'London',
      destinationCity: 'Warsaw',
      departDate: new Date('2025-02-25'),
      returnDate: new Date('2025-03-02'),
      capacityKg: 15,
      acceptedCategories: ['Electronics', 'Spirits', 'Perfume', 'Fashion'],
      notes: 'Regular traveller, experienced with customs. Can handle high-value items.',
    },
  })

  // Create product requests
  const request1 = await prisma.productRequest.create({
    data: {
      buyerId: buyer.id,
      title: 'iPhone 15 Pro Max 256GB',
      productUrl: 'https://www.apple.com/shop/buy-iphone/iphone-15-pro',
      storeCountry: 'France',
      quantity: 1,
      budget: 1200,
      currency: 'EUR',
      deliveryCity: 'Warsaw',
      deadlineDate: new Date('2025-02-22'),
      notes: 'Looking for the natural titanium color. Original sealed box please.',
    },
  })
  console.log('Created request:', request1.title)

  const request2 = await prisma.productRequest.create({
    data: {
      buyerId: buyer.id,
      title: 'Chanel No. 5 Eau de Parfum 100ml',
      storeCountry: 'France',
      quantity: 2,
      budget: 150,
      currency: 'EUR',
      deliveryCity: 'Warsaw',
      deadlineDate: new Date('2025-02-20'),
      notes: 'Gift for my mother. Duty-free price preferred.',
    },
  })

  const request3 = await prisma.productRequest.create({
    data: {
      buyerId: buyer2.id,
      title: 'Johnnie Walker Blue Label 750ml',
      storeCountry: 'United Kingdom',
      quantity: 1,
      budget: 180,
      currency: 'EUR',
      deliveryCity: 'Warsaw',
      notes: 'Duty-free bottle with gift box.',
    },
  })

  // Create a match between trip1 and request1
  const match1 = await prisma.match.create({
    data: {
      tripId: trip1.id,
      productRequestId: request1.id,
      status: MatchStatus.PENDING,
    },
  })
  console.log('Created match between trip and request')

  // Create sample messages
  await prisma.message.createMany({
    data: [
      {
        matchId: match1.id,
        senderId: buyer.id,
        body: 'Hi! I saw your trip to Paris. Would you be able to pick up an iPhone for me from the Apple Store?',
      },
      {
        matchId: match1.id,
        senderId: traveller.id,
        body: 'Hello! Yes, I can do that. The Apple Store is near my hotel. What specific model do you need?',
      },
      {
        matchId: match1.id,
        senderId: buyer.id,
        body: 'Great! I need the iPhone 15 Pro Max 256GB in Natural Titanium. My budget is 1200 EUR.',
      },
    ],
  })
  console.log('Created sample messages')

  console.log('\n=== Seed completed successfully! ===\n')
  console.log('Test accounts:')
  console.log('  Traveller: traveller@test.com / password123')
  console.log('  Buyer: buyer@test.com / password123')
  console.log('  Traveller 2: traveller2@test.com / password123')
  console.log('  Buyer 2: buyer2@test.com / password123')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
