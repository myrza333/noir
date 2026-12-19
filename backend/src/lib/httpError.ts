/** Ошибка с HTTP-кодом. Бросаем в сервисах/контроллерах — middleware превратит её в ответ. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string>,
  ) {
    super(message);
  }
}
