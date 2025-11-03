import React, { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { addInvoice, updateInvoice } from "../invoicesSlice";
import { useNavigate, useLocation } from "react-router-dom";

export default function ReduxRegister() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [customerName, setCustomerName] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [tempItem, setTempItem] = useState({ name: "", qty: 1, price: 0 });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (location.state && location.state.invoice) {
      const inv = location.state.invoice;
      setCustomerName(inv.customerName || "");
      setCartItems((inv.items || []).map((it) => ({ ...it, qty: Number(it.qty), price: Number(it.price) })));
      setEditingId(inv._id);
    }
  }, [location.state]);

  const calcTotal = (items) => items.reduce((sum, it) => sum + Number(it.qty) * Number(it.price), 0);

  const clearForm = () => {
    setCustomerName("");
    setCartItems([]);
    setTempItem({ name: "", qty: 1, price: 0 });
    setEditingId(null);
  };

  const addTempItemToCart = () => {
    if (!tempItem.name) return;
    setCartItems((s) => [...s, { ...tempItem, qty: Number(tempItem.qty), price: Number(tempItem.price) }]);
    setTempItem({ name: "", qty: 1, price: 0 });
  };

  const removeCartItem = (idx) => setCartItems((s) => s.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName || cartItems.length === 0) return;
    const payload = { customerName, items: cartItems, totalAmount: calcTotal(cartItems) };
    if (editingId) {
      await dispatch(updateInvoice({ id: editingId, invoice: payload }));
    } else {
      await dispatch(addInvoice(payload));
    }
    clearForm();
    navigate('/redux');
  };

  const fmt = (v) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(v);

  return (
    <div className="container my-3">
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h5 className="card-title mb-0">Create / Edit Invoice</h5>
            <small className="text-muted">Redux</small>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label">Customer</label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-7">
                <label className="form-label">Add Item</label>
                <div className="input-group">
                  <input className="form-control" placeholder="Item or service" value={tempItem.name}
                    onChange={(e) => setTempItem({ ...tempItem, name: e.target.value })} />
                  <input type="number" min="1" className="form-control" style={{ maxWidth: '110px' }} value={tempItem.qty}
                    onChange={(e) => setTempItem({ ...tempItem, qty: Number(e.target.value) })} />
                  <input type="number" min="0" className="form-control" style={{ maxWidth: '140px' }} value={tempItem.price}
                    onChange={(e) => setTempItem({ ...tempItem, price: Number(e.target.value) })} />
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setTempItem({ name: '', qty: 1, price: 0 })}>Clear</button>
                  <button type="button" className="btn btn-success" onClick={addTempItemToCart}>+ Add Item</button>
                </div>
              </div>

              <div className="col-12">
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-2">
                    <thead className="table-light"><tr><th>Item</th><th className="text-end">Qty</th><th className="text-end">Price</th><th className="text-end">Subtotal</th><th></th></tr></thead>
                    <tbody>
                      {cartItems.length === 0 && (
                        <tr><td colSpan="5" className="text-muted">No items added</td></tr>
                      )}
                      {cartItems.map((it, idx) => (
                        <tr key={idx}>
                          <td>{it.name}</td>
                          <td className="text-end">{it.qty}</td>
                          <td className="text-end">{fmt(it.price)}</td>
                          <td className="text-end fw-bold">{fmt(it.qty * it.price)}</td>
                          <td className="text-end"><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeCartItem(idx)}>Remove</button></td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr><td colSpan="3" className="text-end">Total</td><td className="text-end fw-bold">{fmt(calcTotal(cartItems))}</td><td></td></tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="col-12 d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-secondary" onClick={clearForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Invoice' : 'Finalize & Save Invoice'}</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
