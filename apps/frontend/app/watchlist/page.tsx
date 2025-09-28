"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface WatchlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    symbol: string;
    category: string;
    price_per_unit: number;
  };
}

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/signin");
      return;
    }
    fetch("http://localhost:3001/watchlist", {
      headers: { Authorization: token },
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch watchlist");
        return res.json();
      })
      .then(setWatchlist)
      .catch(err => {
        console.error(err);
        router.push("/signin");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div>Loading Watchlist...</div>;
  if (watchlist.length === 0) return <div>You have no products in your watchlist.</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">My Watchlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {watchlist.map(item => (
          <div key={item.id} className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.product.name}</h3>
            <div className="text-sm uppercase text-gray-600 mb-2">
              <span className="mr-2 px-2 py-1 bg-gray-100 rounded">{item.product.symbol}</span>
              <span className="px-2 py-1 bg-gray-200 rounded">{item.product.category}</span>
            </div>
            <div className="text-gray-800 font-bold mb-4">₹{item.product.price_per_unit.toLocaleString()}</div>
            {/* Add more info/details/buttons here if you want */}
          </div>
        ))}
      </div>
    </div>
  );
}
