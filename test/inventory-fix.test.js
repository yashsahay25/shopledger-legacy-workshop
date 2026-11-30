var test = require('node:test');
var assert = require('node:assert/strict');

var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('allows an order for exactly the remaining sellable stock', function () {
  var products = [
    { id: 1, name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 },
    { id: 2, name: 'Byadgi Chilli Powder', stock: 4, reserved: 3 }
  ];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 2, qty: 1 }]), { ok: true });
});

test('cancelling an order restores its committed physical stock', function () {
  var db = {
    products: [
      { id: 6, name: 'A2 Gir Cow Ghee 500ml', stock: 2, reserved: 0 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', stock: 5, reserved: 3 }
    ],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 6, qty: 2 }, { id: 4, qty: 2 }]
    }]
  };

  var result = orders.cancel(db, 1007, 'fixture cancellation');

  assert.equal(result.ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.equal(db.products[0].stock, 4);
  assert.equal(db.products[1].stock, 7);
  assert.equal(db.products[1].reserved, 3);
});
