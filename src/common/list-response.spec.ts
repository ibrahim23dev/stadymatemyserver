import { listResponse } from './list-response';

describe('listResponse', () => {
  it('returns bounded pagination metadata', () => {
    expect(listResponse(['a'], 21, 2, 10)).toEqual({ data: ['a'], meta: { total: 21, page: 2, pageSize: 10, pageCount: 3 } });
  });
});
