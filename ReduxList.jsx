import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchInvoices, deleteInvoice } from "../invoicesSlice";
import { useNavigate } from "react-router-dom";

export default function ReduxList() {
  const { items } = useSelector((s) => s.invoices);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => { dispatch(fetchInvoices()); }, [dispatch]);

  const handleEdit = (inv) => navigate('/redux/register', { state: { invoice: inv } });
  const handleDelete = async (id) => { await dispatch(deleteInvoice(id)); dispatch(fetchInvoices()); };

  const filtered = items.filter((inv) => {
    const matchSearch =
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.items.some((it) => it.name.toLowerCase().includes(search.toLowerCase()));

    const invDate = new Date(inv.createdAt);
    let matchDate = true;
    const now = new Date();
    if (startDate && endDate) {
      const s = new Date(startDate); const e = new Date(endDate); matchDate = invDate >= s && invDate <= e;
    } else if (dateFilter === "today") {
      matchDate = invDate.toDateString() === now.toDateString();
    } else if (dateFilter === "week") {
      const start = new Date(now); start.setDate(now.getDate() - 7); matchDate = invDate >= start && invDate <= now;
    } else if (dateFilter === "month") {
      matchDate = invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
    }
    return matchSearch && matchDate;
  });

  const fmt = (v) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(v);

  return (
    <div className="container my-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Invoices (Redux)</h3>
        <div>
          <button className="btn btn-primary" onClick={() => navigate('/redux/register')}>Create Invoice</button>
        </div>
      </div>

      <div className="d-flex gap-2 mb-3 align-items-center">
        <input type="text" placeholder="Search by customer or item..." className="form-control me-2" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-select w-auto" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
        <div className="d-flex align-items-center ms-2">
          <input type="date" className="form-control form-control-sm me-1" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <span className="mx-1">—</span>
          <input type="date" className="form-control form-control-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <table className="table table-hover align-middle">
        <thead className="table-light"><tr><th>Customer</th><th>Items</th><th className="text-end">Total</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No invoices found</td></tr>}
          {filtered.map((inv) => (
            <tr key={inv._id}>
              <td>{inv.customerName}</td>
              <td>{inv.items.map((it, idx) => <div key={idx}>{it.name} <small className="text-muted">({it.qty} × {fmt(it.price)})</small></div>)}</td>
              <td className="text-end fw-bold">{fmt(inv.totalAmount)}</td>
              <td>{new Date(inv.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
              <td>
                <div className="btn-group btn-group-sm" role="group">
                  <button className="btn btn-outline-secondary" onClick={() => handleEdit(inv)}>✏️</button>
                  <button className="btn btn-outline-danger" onClick={() => handleDelete(inv._id)}>🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
