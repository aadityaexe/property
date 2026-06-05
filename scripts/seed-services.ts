import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const services = [
    {
      slug: "land-verification",
      title: "Land Verification",
      description: "Thorough physical and digital verification of land records to ensure your investment is secure and authentic.",
      icon: "ShieldCheck",
      features: ["Physical Site Inspection", "Digital Record Verification", "Encumbrance Certificate Check", "Ownership Title Search"],
      href: "/services/land-verification",
      color: "bg-emerald-500/10 text-emerald-600"
    },
    {
      slug: "government-services",
      title: "Government Services",
      description: "Hassle-free facilitation of all property-related government documentation and processes.",
      icon: "Landmark",
      features: ["Property Tax Registration", "Mutation / Name Transfer", "Building Plan Approval", "Khata Certificate"],
      href: "/services/government-services",
      color: "bg-blue-500/10 text-blue-600"
    },
    {
      slug: "buy-sell-property",
      title: "Buy / Sell Property",
      description: "End-to-end assistance in buying or selling your property with maximum transparency and verified listings.",
      icon: "Home",
      features: ["Verified Buyer/Seller Matching", "Price Negotiation", "Legal Agreement Drafting", "Registration Assistance"],
      href: "/services/buy-sell-property",
      color: "bg-violet-500/10 text-violet-600"
    }
  ]

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s
    })
  }
  console.log("Services seeded successfully")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
