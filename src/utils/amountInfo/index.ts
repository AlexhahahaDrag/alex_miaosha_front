// 金额展示格式化底座（千分位 + 可配置小数位，不含币种符号）
type NumericInput = number | string | { toNumber(): number } | null | undefined;

function toNumeric(value: NumericInput): number {
	if (value === undefined || value === null || value === '') return NaN;
	if (typeof value === 'number') return value;
	if (typeof value === 'string') return Number(value);
	return value.toNumber();
}

export function formatAmount(
	amount: NumericInput,
	decimals = 2,
	emptyText = '0.00',
): string {
	const num = toNumeric(amount);
	if (isNaN(num)) return emptyText;
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	});
}
