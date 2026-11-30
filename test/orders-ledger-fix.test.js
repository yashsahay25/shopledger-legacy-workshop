var test = require('node:test');
var assert = require('node:assert/strict');

var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

function order(id, date) {
  return { id: id, date: date, customer: 'Fixture', status: 'completed' };
}

test('lists DD/MM/YYYY orders newest first', function () {
  var db = {
    orders: [
      order(1001, '28/12/2021'),
      order(1004, '30/01/2022'),
      order(1008, '15/03/2022')
    ]
  };

  var list = orders.list(db, { status: 'all' });

  assert.deepEqual(list.map(function (item) { return item.id; }), [1008, 1004, 1001]);
});

test('filters DD/MM/YYYY orders using browser date-input boundaries', function () {
  var db = {
    orders: [
      order(1001, '28/12/2021'),
      order(1004, '30/01/2022'),
      order(1008, '15/03/2022')
    ]
  };

  var list = orders.list(db, {
    status: 'all',
    from: '2022-01-01',
    to: '2022-01-31'
  });

  assert.deepEqual(list.map(function (item) { return item.id; }), [1004]);
});

test('records a string payment amount as a numeric Khata settlement', function () {
  var db = {
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      creditLimit: 5000
    }],
    settlements: [],
    nextSettlementId: 501
  };

  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'fixture only');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});
