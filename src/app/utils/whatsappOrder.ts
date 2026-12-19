import type { NewOrder } from '../data/orders';
import { formatPrice } from './price';

export function formatWhatsAppOrder(
  order: NewOrder,
  options: { customerName: string; deliveryFeeText: string; needChange: boolean; payingAmount: number },
) {
  const name = options.customerName.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  let message = `Olá!${name ? ` *${name}*` : ''} Gostaria de fazer um pedido:`;
  message += `\n\nCÓDIGO DO PEDIDO: ${order.orderCode}`;
  message += '\n\nPRODUTOS:';

  for (const item of order.items) {
    message += `\n\n* ${item.quantity} x ${item.name} - ${formatPrice(item.unitPrice)} cada (${formatPrice(item.unitPrice * item.quantity)})`;
  }

  message += '\n\n';
  if (order.minimumOrderFee > 0) {
    message += `Valor de taxa mínima pago pelo cliente: ${formatPrice(order.minimumOrderFee)}\n`;
  }
  message += `Taxa de entrega: ${options.deliveryFeeText}`;
  message += `\n\nTOTAL: ${formatPrice(order.totalAmount)}`;

  const paymentText = order.paymentMethod === 'mbway' ? 'MB Way'
    : order.paymentMethod === 'multibanco' ? 'Multibanco' : 'Dinheiro';
  message += `\n\nForma de pagamento: ${paymentText}`;
  if (order.paymentMethod === 'cash') {
    if (options.needChange) {
      message += `\nValor que irá pagar: ${formatPrice(options.payingAmount)}`;
      message += `\nTroco a devolver: ${formatPrice(options.payingAmount - order.totalAmount)}`;
    } else {
      message += '\nTroco: Não necessário';
    }
  }

  const address = [order.address.street, order.address.number, order.address.complement]
    .map((part) => part?.trim()).filter(Boolean).join(', ');
  message += `\n\nENDEREÇO DE ENTREGA:\n${address}`;
  message += `\nCidade: ${order.address.city.trim()}`;
  if (order.address.postalCode?.trim()) message += `\nCódigo Postal: ${order.address.postalCode.trim()}`;
  message += `\nTelefone / WhatsApp: ${order.userPhone.trim()}`;
  if (order.address.coordinates) {
    message += `\nLocalização (Google Maps): https://www.google.com/maps?q=${order.address.coordinates.lat},${order.address.coordinates.lng}`;
  }
  if (order.notes.trim()) message += `\n\nOBSERVAÇÕES:\n${order.notes.trim()}`;

  return message;
}
