/** ID 安全护城河：递归把后端返回的所有 *Id 字段转成 string（纯模块，便于 Node 单测直测）。 */
const ID_KEY_RE = /Id$/;

export function shouldNormalizeReceiptId(key: string): boolean {
	return key === 'id' || ID_KEY_RE.test(key);
}

export function normalizeReceiptIds<T>(value: T): T {
	if (value === null || value === undefined) return value;
	if (Array.isArray(value)) {
		return value.map((item) => normalizeReceiptIds(item)) as unknown as T;
	}
	if (typeof value === 'object' && !(value instanceof Date)) {
		const out: Record<string, unknown> = {};
		Object.entries(value as Record<string, unknown>).forEach(([key, val]) => {
			out[key] = shouldNormalizeReceiptId(key) && val !== null && val !== undefined
				? String(val)
				: normalizeReceiptIds(val);
		});
		return out as T;
	}
	return value;
}
