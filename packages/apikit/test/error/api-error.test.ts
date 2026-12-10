import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error/api-error';

const ORDER_LOCKED_STATUS = 423;

class OrderLockedError extends ApiError {
  public get orderId(): string {
    return 'order-1';
  }
}

describe('ApiError', () => {
  it('keeps the prototype of a subclass', () => {
    const error = new OrderLockedError({
      code: 'ORDER_LOCKED',
      message: 'Order locked.',
      statusCode: ORDER_LOCKED_STATUS,
    });

    expect(error).toBeInstanceOf(OrderLockedError);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.orderId).toBe('order-1');
  });

  it('wraps string details under one key', () => {
    const single = new ApiError({ code: 'BAD_REQUEST', message: 'Bad request.', statusCode: 400, details: 'One.' });
    const list = new ApiError({
      code: 'BAD_REQUEST',
      message: 'Bad request.',
      statusCode: 400,
      details: ['One.', 'Two.'],
    });

    expect(single.toJSON().details).toEqual({ _errors: ['One.'] });
    expect(list.toJSON().details).toEqual({ _errors: ['One.', 'Two.'] });
  });
});
