import { useEffect, useState } from "react";

interface Order {
  id: string;
  customerName: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: "Pending" | "Completed" | "Cancelled";
  createdAt: string;
}

const emptyForm = {
  customerName: "",
  productName: "",
  quantity: "",
  unitPrice: "",
};

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setOrders(data))
      .catch(() => setError("Could not load orders"))
      .finally(() => setLoading(false));
  }, []);

  async function showError(res: Response) {
    const data = await res.json().catch(() => null);
    setError(data?.message ?? "Something went wrong");
  }

  async function addOrder() {
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
      }),
    });
    if (!res.ok) return showError(res);
    const data = await res.json();
    setOrders([...orders, data]);
    setForm(emptyForm);
  }

  async function patchOrder(id: string, status: Order["status"]) {
    setError("");
    const res = await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return showError(res);
    const data = await res.json();
    setOrders(orders.map((o) => (o.id === id ? data : o)));
  }

  async function deleteOrder(id: string) {
    setError("");
    const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
    if (!res.ok) return showError(res);
    setOrders(orders.filter((o) => o.id !== id));
  }

  const pending = orders.filter((o) => o.status === "Pending");
  const completed = orders.filter((o) => o.status === "Completed");
  const revenue = completed.reduce((sum, o) => sum + o.totalAmount, 0);
  const visible =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Order Management</h1>

      {error && <p className="text-red-600">{error}</p>}

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          addOrder();
        }}
      >
        <input
          className="border p-2"
          placeholder="Customer Name"
          value={form.customerName}
          onChange={(e) => setForm({ ...form, customerName: e.target.value })}
        />
        <input
          className="border p-2"
          placeholder="Product Name"
          value={form.productName}
          onChange={(e) => setForm({ ...form, productName: e.target.value })}
        />
        <input
          className="border p-2"
          placeholder="Quantity"
          type="number"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />
        <input
          className="border p-2"
          placeholder="Unit Price"
          type="number"
          step="any"
          value={form.unitPrice}
          onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
        />
        <button className="bg-blue-600 px-4 py-2 text-white">Submit</button>
      </form>

      <p>
        Total: {orders.length} | Pending: {pending.length} | Completed:{" "}
        {completed.length} | Revenue: ₹{revenue}
      </p>

      <select
        className="border p-2"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option>All</option>
        <option>Pending</option>
        <option>Completed</option>
        <option>Cancelled</option>
      </select>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th>Customer</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((order) => (
              <tr key={order.id} className="border-b">
                <td>{order.customerName}</td>
                <td>{order.productName}</td>
                <td>{order.quantity}</td>
                <td>₹{order.totalAmount}</td>
                <td>{order.status}</td>
                <td className="space-x-2 py-2">
                  {order.status === "Pending" && (
                    <>
                      <button
                        className="text-green-600"
                        onClick={() => patchOrder(order.id, "Completed")}
                      >
                        Complete
                      </button>
                      <button
                        className="text-orange-600"
                        onClick={() => patchOrder(order.id, "Cancelled")}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button
                    className="text-red-600"
                    onClick={() => deleteOrder(order.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
