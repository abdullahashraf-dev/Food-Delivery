import { OrderSummaryResponseDto } from '../dtos';
import { CartItemResponse } from '../repositories';
import { toCartItemResponse } from './cart.mapper';

const round = (value: number): number => Math.round(value * 100) / 100;
const SERVICE_FEES = 0;

export const toOrderSummary = (lines: CartItemResponse[]): OrderSummaryResponseDto => {
  const items = lines.map(toCartItemResponse);
  const subtotal = round(items.reduce((sum, item) => sum + item.totalPrice, 0));
  const serviceFees = SERVICE_FEES;

  return {
    restaurantId: lines[0].restaurantId,
    items,
    subtotal,
    serviceFees,
    totalAmount: round(subtotal + serviceFees),
  };
};
