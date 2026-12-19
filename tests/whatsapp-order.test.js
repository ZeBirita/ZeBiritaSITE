import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

function loadModule(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  }).outputText;
  const module = { exports: {} };
  new Function('exports', 'require', 'module', output)(
    module.exports,
    (name) => {
      if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
      return dependencies[name];
    },
    module,
  );
  return module.exports;
}

const { formatWhatsAppOrder } = loadModule('../src/app/utils/whatsappOrder.ts', {
  './price': loadModule('../src/app/utils/price.ts'),
});

function exampleOrder() {
  return {
    orderCode: 'ZB-7692',
    items: [
      ['Sagres - 25cl', 0.9],
      ['Somersby - 20cl', 1],
      ['Super Bock - 25cl', 0.9],
      ['Super Bock - 1L', 2.8],
      ['Coca-Cola - 1L', 2.5],
      ['Monster Black - 50cl', 2.5],
      ['Combo 15x Heineken - 25cl', 15],
      ['Combo 15x Super Bock - 25cl', 13.5],
    ].map(([name, unitPrice], index) => ({ id: String(index), name, unitPrice, quantity: 1 })),
    minimumOrderFee: 0,
    totalAmount: 40.1,
    paymentMethod: 'cash',
    address: {
      street: 'Rua Agosto Azul, Apto 1207, Clube Praia Mar',
      number: '',
      complement: null,
      city: 'Portimão',
      postalCode: '',
      coordinates: null,
    },
    userPhone: '+351 910 512 171',
    notes: 'Teste *teste* TESTE - *123456789*',
  };
}

test('formats a named customer order using the requested WhatsApp layout', () => {
  const message = formatWhatsAppOrder(exampleOrder(), {
    customerName: 'Maria', deliveryFeeText: '1,00 €', needChange: true, payingAmount: 51,
  });
  assert.equal(message, `Olá! *Maria* Gostaria de fazer um pedido:

CÓDIGO DO PEDIDO: ZB-7692

PRODUTOS:

* 1 x Sagres - 25cl - 0,90 € cada (0,90 €)

* 1 x Somersby - 20cl - 1,00 € cada (1,00 €)

* 1 x Super Bock - 25cl - 0,90 € cada (0,90 €)

* 1 x Super Bock - 1L - 2,80 € cada (2,80 €)

* 1 x Coca-Cola - 1L - 2,50 € cada (2,50 €)

* 1 x Monster Black - 50cl - 2,50 € cada (2,50 €)

* 1 x Combo 15x Heineken - 25cl - 15,00 € cada (15,00 €)

* 1 x Combo 15x Super Bock - 25cl - 13,50 € cada (13,50 €)

Taxa de entrega: 1,00 €

TOTAL: 40,10 €

Forma de pagamento: Dinheiro
Valor que irá pagar: 51,00 €
Troco a devolver: 10,90 €

ENDEREÇO DE ENTREGA:
Rua Agosto Azul, Apto 1207, Clube Praia Mar
Cidade: Portimão
Telefone / WhatsApp: +351 910 512 171

OBSERVAÇÕES:
Teste *teste* TESTE - *123456789*`);
});

test('handles guests, optional address details, minimum fee and non-cash payments', () => {
  const order = exampleOrder();
  order.items = [{ id: '1', name: 'Água', unitPrice: 3, quantity: 2 }];
  order.minimumOrderFee = 4;
  order.totalAmount = 11;
  order.paymentMethod = 'mbway';
  order.address = {
    street: 'Rua Teste', number: '2', complement: 'Apto 3', city: 'Outras localidades',
    postalCode: '8500-000', coordinates: { lat: 37.1, lng: -8.5 },
  };
  order.notes = '';
  const message = formatWhatsAppOrder(order, {
    customerName: '', deliveryFeeText: '1,00 € (a confirmar)', needChange: true, payingAmount: 0,
  });
  assert.match(message, /^Olá! Gostaria de fazer um pedido:/);
  assert.match(message, /\* 2 x Água - 3,00 € cada \(6,00 €\)/);
  assert.match(message, /Valor de taxa mínima pago pelo cliente: 4,00 €\nTaxa de entrega: 1,00 € \(a confirmar\)\n\nTOTAL: 11,00 €/);
  assert.match(message, /Forma de pagamento: MB Way\n\nENDEREÇO DE ENTREGA:\nRua Teste, 2, Apto 3\nCidade: Outras localidades\nCódigo Postal: 8500-000/);
  assert.match(message, /Localização \(Google Maps\): https:\/\/www\.google\.com\/maps\?q=37\.1,-8\.5$/);
  assert.doesNotMatch(message, /Troco|OBSERVAÇÕES/);
});

test('cash without change is explicit and names cannot break bold formatting', () => {
  const message = formatWhatsAppOrder(exampleOrder(), {
    customerName: ' Ana *Silva*\n', deliveryFeeText: '1,00 €', needChange: false, payingAmount: 0,
  });
  assert.match(message, /^Olá! \*Ana Silva\* Gostaria de fazer um pedido:/);
  assert.match(message, /Forma de pagamento: Dinheiro\nTroco: Não necessário/);
  assert.doesNotMatch(message, /Valor que irá pagar|Troco a devolver/);
});
