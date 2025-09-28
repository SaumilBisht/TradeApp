"use client";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  symbol: string;
  category: string;
  price_per_unit: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    fetch("http://localhost:3001/products")
      .then(res => res.json())
      .then(setProducts);
  }, []);

  const filtered = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter ? product.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  const handleBuy = async (productId: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please sign in to buy a product.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/buy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ productId }),
      });
      if (response.ok) {
        alert("Purchase successful!");
      } else {
        alert("Failed to buy product.");
      }
    } catch (error) {
      console.error("Buy request error:", error);
      alert("Error occurred while buying product.");
    }
  };

  const handleAddToWatchlist = async (productId: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please sign in to add product to watchlist.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/watchlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ productId }),
      });
      if (response.ok) {
        alert("Added to watchlist!");
      } else {
        alert("Failed to add to watchlist.");
      }
    } catch (error) {
      console.error("Watchlist request error:", error);
      alert("Error occurred while adding to watchlist.");
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Investment Products</h1>
      <div className="flex gap-4 mb-8">
        <input
          type="text"
          className="px-4 py-2 border border-gray-300 rounded shadow w-80 text-black"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="px-4 py-2 border border-gray-300 rounded shadow w-60 text-black"
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="stock">Stock</option>
          <option value="mutual_fund">Mutual Fund</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8">
        {filtered.map(product => (
          <div key={product.id} className="bg-white rounded-lg shadow flex flex-col p-6 border border-gray-100">
            <div className="flex items-center mb-3 justify-between">
              <div>
                <span className="font-semibold text-lg text-gray-900">{product.name}</span>
                <span className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs text-black">{product.symbol}</span>
                <span className="ml-2 px-2 py-1 bg-gray-200 rounded text-xs text-black">{product.category}</span>
              </div>
              <button
                className="text-gray-500 hover:text-gray-700"
                aria-label="Add to Watchlist"
                onClick={() => handleAddToWatchlist(product.id)}
              >
                <svg width="20" height="20" fill="currentColor" aria-hidden="true">
                  <path d="M10 3C5 3 1.73 7.11 1 10c.73 2.89 4 7 9 7s8.27-4.11 9-7c-.73-2.89-4-7-9-7zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
                </svg>
              </button>
            </div>

            <div className="mb-2">
              <div className="text-xl font-bold text-gray-900">
                ₹{product.price_per_unit.toLocaleString()}
              </div>
              <div className="text-gray-700 text-sm mt-2">
                <span>P/E Ratio: <span className="font-semibold">18.7</span></span>
                <br />
                <span>Market Cap: <span className="font-semibold">₹1,23,000.00 Cr</span></span>
                <br />
                <span>Sector: <span className="font-semibold">Banking</span></span>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={() => handleBuy(product.id)}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2 font-medium"
              >
                Buy
              </button>
              <button className="bg-white text-black border border-gray-300 rounded px-4 py-2 font-medium hover:bg-gray-100">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
