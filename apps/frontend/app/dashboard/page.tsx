"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("http://localhost:3001/dashboard", {
      headers: { Authorization: token }, 
    })
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/signin");
  };

  if (loading) return <div>Loading Dashboard...</div>;
  if (!data) return <div>No Data</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">TradingApp Dashboard</h1>

        <div className="flex gap-4">
          <button
            onClick={() => router.push("/products")}
            className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100 text-black"
          >
            Browse Products
          </button>

          <button
            onClick={() => router.push("/watchlist")}
            className="rounded border text-black border-gray-300 bg-white p-2 hover:bg-gray-100"
            aria-label="Watchlist"
          >
            <Eye className="h-5 w-5 text-gray-700" />
          </button>

          <button
            onClick={handleLogout}
            className="rounded border border-red-600 bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="rounded-lg border p-6 bg-white">
          <strong className="text-gray-800">Wallet Balance</strong>
          <div className="text-2xl font-bold mt-2 text-gray-900">₹{data.walletBalance.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border p-6 bg-white">
          <strong className="text-gray-800">Total Invested</strong>
          <div className="text-2xl font-bold mt-2 text-gray-900">₹{data.totalInvested.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border p-6 bg-white">
          <strong className="text-gray-800">Current Value</strong>
          <div className="text-2xl font-bold mt-2 text-gray-900">₹{data.currentValue.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border p-6 bg-white">
          <strong className="text-gray-800">Returns</strong>
          <div className="text-2xl mt-2 font-bold text-green-600">₹{data.returns.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4 text-black">Your Portfolio</h2>
        <div className="space-y-6">
          {data.portfolio.map((p: any) => (
            <div key={p.id} className="flex text-black justify-between items-center border-b pb-4 last:border-b-0">
              <div>
                <strong>{p.product.name}</strong>
                <span className="ml-2 px-2 py-1 bg-gray-100 rounded">{p.product.symbol}</span>
                <span className="ml-2 px-2 py-1 bg-gray-200 rounded text-xs">{p.product.category}</span>
                <div className="text-gray-500 text-sm">
                  {p.total_units.toFixed(2)} units @ ₹{p.average_price}
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">₹{(p.total_units * p.product.price_per_unit).toLocaleString()}</div>
                <div
                  className={`text-xs ${
                    p.product.price_per_unit - p.average_price >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {((p.product.price_per_unit - p.average_price) * p.total_units >= 0 ? "+" : "")}
                  ₹{((p.product.price_per_unit - p.average_price) * p.total_units).toFixed(2)} (
                  {((p.product.price_per_unit - p.average_price) / p.average_price * 100).toFixed(2)}%)
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
