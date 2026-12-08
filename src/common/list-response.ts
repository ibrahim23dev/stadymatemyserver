export function listResponse<T>(data: T[], total: number, page: number, pageSize: number) {
  return { data, meta: { total, page, pageSize, pageCount: Math.ceil(total / pageSize) } };
}
