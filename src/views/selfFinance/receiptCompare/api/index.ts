import {
	getData,
	postData,
	putData,
	deleteData,
	postFileData,
	baseService,
} from '@/utils/request';
import type { CommonPageResult, ResponseBody } from '@/types/api';
import type {
	BestPriceData,
	MarketCardData,
	MarketCardTxnData,
	MonthlyStatData,
	PendingItemData,
	PriceTrendPointData,
	ProductData,
	ReceiptDetailData,
	ReceiptInfoData,
	ReceiptQueryData,
	ReceiptUpdateData,
} from '@/views/selfFinance/receiptCompare/config';

const RECEIPT_API = '/receipt';
const ITEM_API = '/receipt-item';
const PRODUCT_API = '/receipt-product';
const CARD_API = '/receipt-market-card';

import { normalizeReceiptIds } from '@/views/selfFinance/receiptCompare/api/normalize';

export { normalizeReceiptIds } from '@/views/selfFinance/receiptCompare/api/normalize';

async function unwrap<T>(promise: Promise<ResponseBody<T>>): Promise<ResponseBody<T>> {
	const { code, data, message } = await promise;
	return { code, data: normalizeReceiptIds(data), message } as ResponseBody<T>;
}

export function uploadReceipt(formData: FormData): Promise<ResponseBody<ReceiptDetailData>> {
	return unwrap(postFileData<ReceiptDetailData>(
		baseService.finance + RECEIPT_API + '/upload',
		formData,
	));
}

export function getReceiptPage(
	query: ReceiptQueryData,
	pageNum = 1,
	pageSize = 15,
): Promise<ResponseBody<CommonPageResult<ReceiptInfoData>>> {
	return unwrap(postData<CommonPageResult<ReceiptInfoData>>(
		baseService.finance + RECEIPT_API + '/page',
		query,
		{ pageNum, pageSize },
	));
}

export function getReceiptDetail(id: string): Promise<ResponseBody<ReceiptDetailData>> {
	return unwrap(getData<ReceiptDetailData>(
		baseService.finance + RECEIPT_API + '/' + encodeURIComponent(id),
	));
}

export function updateReceipt(
	id: string,
	payload: ReceiptUpdateData,
): Promise<ResponseBody<ReceiptDetailData>> {
	return unwrap(putData<ReceiptDetailData>(
		baseService.finance + RECEIPT_API + '/' + encodeURIComponent(id),
		payload,
	));
}

export function deleteReceipt(id: string): Promise<ResponseBody<boolean>> {
	return unwrap(deleteData<boolean>(
		baseService.finance + RECEIPT_API + '/' + encodeURIComponent(id),
	));
}

export function getMonthlyStats(
	startTime?: string,
	endTime?: string,
): Promise<ResponseBody<MonthlyStatData[]>> {
	return unwrap(getData<MonthlyStatData[]>(
		baseService.finance + RECEIPT_API + '/stats/monthly',
		{ startTime, endTime },
	));
}

export function getPendingItems(limit = 200): Promise<ResponseBody<PendingItemData[]>> {
	return unwrap(getData<PendingItemData[]>(
		baseService.finance + ITEM_API + '/pending',
		{ limit },
	));
}

export function confirmPendingItems(payload: {
	itemIds: string[];
	productId?: string;
	newProduct?: ProductData;
}): Promise<ResponseBody<number>> {
	return unwrap(postData<number>(
		baseService.finance + ITEM_API + '/confirm',
		payload,
	));
}

export function searchProducts(keyword?: string): Promise<ResponseBody<ProductData[]>> {
	return unwrap(getData<ProductData[]>(
		baseService.finance + PRODUCT_API + '/search',
		{ keyword },
	));
}

export function createProduct(payload: ProductData): Promise<ResponseBody<ProductData>> {
	return unwrap(postData<ProductData>(
		baseService.finance + PRODUCT_API,
		payload,
	));
}

export function getPriceTrend(productId: string): Promise<ResponseBody<PriceTrendPointData[]>> {
	return unwrap(getData<PriceTrendPointData[]>(
		baseService.finance + PRODUCT_API + '/' + encodeURIComponent(productId) + '/price-trend',
	));
}

export function getBestPrice(productId: string): Promise<ResponseBody<BestPriceData[]>> {
	return unwrap(getData<BestPriceData[]>(
		baseService.finance + PRODUCT_API + '/' + encodeURIComponent(productId) + '/best-price',
	));
}

export function getMarketCards(keyword?: string): Promise<ResponseBody<MarketCardData[]>> {
	return unwrap(getData<MarketCardData[]>(
		baseService.finance + CARD_API + '/list',
		{ keyword },
	));
}

export function createMarketCard(payload: {
	marketName: string;
	aliases?: string;
	hasCard?: number;
	amount?: number | string;
	remark?: string;
}): Promise<ResponseBody<MarketCardData>> {
	return unwrap(postData<MarketCardData>(
		baseService.finance + CARD_API,
		payload,
	));
}

export function rechargeMarketCard(
	cardId: string,
	amount: number | string,
	remark?: string,
): Promise<ResponseBody<MarketCardData>> {
	return unwrap(postData<MarketCardData>(
		baseService.finance + CARD_API + '/recharge',
		{ amount, remark },
		{ cardId },
	));
}

export function adjustMarketCard(
	cardId: string,
	amount: number | string,
	remark?: string,
): Promise<ResponseBody<MarketCardData>> {
	return unwrap(postData<MarketCardData>(
		baseService.finance + CARD_API + '/adjust',
		{ amount, remark },
		{ cardId },
	));
}

export function getMarketCardTxns(cardId: string): Promise<ResponseBody<MarketCardTxnData[]>> {
	return unwrap(getData<MarketCardTxnData[]>(
		baseService.finance + CARD_API + '/' + encodeURIComponent(cardId) + '/txns',
	));
}
