
import bcrypt from 'bcryptjs';
import {prisma} from './index'

async function main() 
{
  
  const hashedPassword = await bcrypt.hash("password123", 10);
  const user = await prisma.profiles.create({
    data: {
      full_name: "Test User",
      email: "test@example.com",
      password: hashedPassword,
      pan_number: "TEST1234Q",
      wallets: {
        create: [{ balance: 100000 }],
      },
    },
    include: { wallets: true },
  });

  await prisma.products.createMany({
    data: [
      { name: "HDFC Bank Ltd", symbol: "HDFCBANK", category: "stock", price_per_unit: 1598.40 },
      { name: "ICICI Prudential Technology Fund", symbol: "ICITECHF", category: "mutual_fund", price_per_unit: 243.67 },
      { name: "Reliance Industries Ltd", symbol: "RELIANCE", category: "stock", price_per_unit: 2456.75 },
      { name: "SBI Large Cap Fund", symbol: "SBILCF", category: "mutual_fund", price_per_unit: 156.89 },
      { name: "Tata Consultancy Services", symbol: "TCS", category: "stock", price_per_unit: 3890.20 },
    ],
  });
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
