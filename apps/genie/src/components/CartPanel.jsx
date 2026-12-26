function CartPanel({ cart, onRefresh }) {
  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;

  return (
    <div className="cart-panel">
      <div className="cart-header">
        <h2>Your Cart</h2>
        <button onClick={onRefresh}>Refresh</button>
      </div>

      {items.length === 0 ? (
        <p className="empty-cart">Your cart is empty.</p>
      ) : (
        <>
          {items.map((item) => (
            <div className="cart-item" key={item.dish_id}>
              <div>
                <strong>{item.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>

              <span>₹{item.unit_price * item.quantity}</span>
            </div>
          ))}

          <div className="cart-total">
            <strong>Subtotal</strong>
            <strong>₹{subtotal}</strong>
          </div>
        </>
      )}
    </div>
  );
}

export default CartPanel;
