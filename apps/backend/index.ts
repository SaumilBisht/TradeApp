import express from "express"
const JWT_SECRET=process.env.JWT_SECRET!;
import {CreateUserSchema,SignInSchema} from "common/types"
import {prisma} from "db/prisma"
import jwt from "jsonwebtoken"
import { middleware } from "./middleware.ts"
import bcrypt from "bcrypt"
import cors from "cors"
const app=express();
app.use(express.json())
app.use(cors())


app.post("/signup", async (req,res) => {
  const parseResult = CreateUserSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ message: "Incorrect Inputs" });
  }
  const { full_name, email, password, pan_number } = parseResult.data;

  try {
    // Check if user already exists
    const existingUser = await prisma.profiles.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.profiles.create({
      data: {
        full_name,
        email,
        pan_number: pan_number ?? null,
        password: hashedPassword,
        wallets: {
          create: [{ balance: 100000 }],
        }
      },
    });

    res.json({ message: "User created successfully" });
  } catch (e) {
    console.error("Signup error:", e);
    res.status(500).json({ message: "Signup failed" });
  }
});

app.post("/signin", async (req,res) => {
  const parseResult = SignInSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ message: "Incorrect Inputs" });
  }
  const { email, password } = parseResult.data;

  try {
    const user = await prisma.profiles.findUnique({
      where: { email },
    });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user.user_id }, JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token });
  } catch (e) {
    console.error("Signin error:", e);
    res.status(500).json({ message: "Signin failed" });
  }
});

app.get("/dashboard", middleware, async (req, res) => {
  try {
    // Get current user's wallet, portfolios, etc.
    const user = await prisma.profiles.findUnique({//@ts-ignore
      where: { user_id: req.userId },
      include: {
        wallets: true,
        portfolio: {
          include: { product: true }
        }
      }
    });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const wallet = user.wallets[0];
    const invested = user.portfolio.reduce(
      (total, pf) => total + pf.total_units * pf.average_price, 0
    );
    const currentValue = user.portfolio.reduce(
      (total, pf) => total + pf.total_units * pf.product.price_per_unit, 0
    );
    const returns = currentValue - invested;

    res.json({//@ts-ignore
      walletBalance: wallet.balance,
      totalInvested: invested,
      currentValue,
      returns,
      portfolio: user.portfolio.map(pf => ({
        id: pf.id,
        product: pf.product,
        total_units: pf.total_units,
        average_price: pf.average_price
      }))
    });
  } catch (e) {
    res.status(500).json({ message: "Dashboard fetch failed" });
  }
});
app.get("/products", async (req, res) => {
  const products = await prisma.products.findMany();
  res.json(products);
});

app.post("/buy", middleware, async (req, res) => {//@ts-ignore
  const userId = req.userId;
  const { productId } = req.body;

  if (!productId) return res.status(400).json({ message: "Missing productId" });

  try {
    // Find user wallet and product info
    const wallet = await prisma.wallets.findFirst({ where: { user_id: userId } });
    const product = await prisma.products.findUnique({ where: { id: productId } });

    if (!wallet || !product) return res.status(404).json({ message: "User wallet or product not found" });

    if (wallet.balance < product.price_per_unit) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Deduct product price from wallet balance
    await prisma.wallets.update({
      where: { id: wallet.id },
      data: { balance: wallet.balance - product.price_per_unit },
    });

    // Add product to user's portfolio or increment units
    const existingPortfolio = await prisma.portfolio.findFirst({
      where: { user_id: userId, product_id: productId },
    });

    if (existingPortfolio) {
      await prisma.portfolio.update({
        where: { id: existingPortfolio.id },
        data: {
          total_units: existingPortfolio.total_units + 1,
          // Update average price etc if needed
        },
      });
    } else {
      await prisma.portfolio.create({
        data: {
          user_id: userId,
          product_id: productId,
          total_units: 1,
          average_price: product.price_per_unit,
        },
      });
    }

    res.json({ message: "Product purchased successfully" });
  } catch (error) {
    console.error("Buy error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/watchlist", middleware, async (req, res) => {//@ts-ignore
  const userId = req.userId;
  const { productId } = req.body;

  if (!productId) return res.status(400).json({ message: "Missing productId" });

  try {
    const existing = await prisma.watchlist.findFirst({
      where: { user_id: userId, product_id: productId },
    });
    if (existing) return res.status(409).json({ message: "Product already in watchlist" });

    // Add to watchlist
    await prisma.watchlist.create({
      data: {
        user_id: userId,
        product_id: productId,
      },
    });

    res.json({ message: "Added to watchlist" });
  } catch (error) {
    console.error("Watchlist error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/watchlist", middleware, async (req, res) => {//@ts-ignore
  const userId = req.userId;
  const watchlistItems = await prisma.watchlist.findMany({
    where: { user_id: userId },
    include: { product: true },
  });
  res.json(watchlistItems);
});

app.listen(3001, () => {
  console.log("Server listening on port 3001");
});