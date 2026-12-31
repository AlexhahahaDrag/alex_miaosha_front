import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	normalizeReceiptIds,
	shouldNormalizeReceiptId,
} from '../../src/views/selfFinance/receiptCompare/api/normalize.ts';

/** 小票比价模块 ID 安全契约锁：所有 *Id 字段一律 string，防 Long 精度丢失。 */
describe('shouldNormalizeReceiptId', () => {
	it('命中所有 *Id 后缀', () => {
		assert.equal(shouldNormalizeReceiptId('id'), true);
		assert.equal(shouldNormalizeReceiptId('marketCardId'), true);
		assert.equal(shouldNormalizeReceiptId('fileInfoId'), true);
		assert.equal(shouldNormalizeReceiptId('receiptId'), true);
	});

	it('不误伤普通字段', () => {
		assert.equal(shouldNormalizeReceiptId('unitPrice'), false);
		assert.equal(shouldNormalizeReceiptId('identity'), false);
	});
});

describe('normalizeReceiptIds', () => {
	it('递归转换小票详情中的全部 ID（字符串 ID 原样保留，防止精度丢失）', () => {
		const result = normalizeReceiptIds({
			receipt: { id: '2026123100000000001', marketCardId: 12345, fileInfoId: 67890, payAmount: 88.5 },
			items: [{ id: 111, receiptId: '2026123100000000001', productId: 999, quantity: 1.5 }],
			duplicate: false,
		});
		assert.equal(result.receipt.id, '2026123100000000001');
		assert.equal(result.receipt.marketCardId, '12345');
		assert.equal(result.receipt.fileInfoId, '67890');
		assert.equal(result.receipt.payAmount, 88.5);
		assert.equal(result.items[0].receiptId, '2026123100000000001');
		assert.equal(result.items[0].productId, '999');
		assert.equal(result.duplicate, false);
	});

	it('null / undefined / Date 保持原样', () => {
		const now = new Date();
		assert.equal(normalizeReceiptIds(null), null);
		assert.equal(normalizeReceiptIds(undefined), undefined);
		assert.equal(normalizeReceiptIds(now), now);
	});
});
