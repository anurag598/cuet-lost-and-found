/**
 * The single success envelope. Controllers call these so the client only ever
 * has to understand one response shape.
 */
export function sendSuccess(res, { status = 200, data = null, message, meta } = {}) {
  const body = { success: true, data };
  if (message) body.message = message;
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

export function sendCreated(res, { data, message = 'Created', meta } = {}) {
  return sendSuccess(res, { status: 201, data, message, meta });
}

export function sendNoContent(res) {
  return res.status(204).send();
}

export default { sendSuccess, sendCreated, sendNoContent };
