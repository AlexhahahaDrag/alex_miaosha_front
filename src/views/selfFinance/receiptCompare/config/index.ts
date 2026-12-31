import type { TableColumnsType } from 'ant-design-vue';

/** 所有 ID 一律保持 string，避免 JS number 精度丢失（后端 Long → String）。 */
export interface ReceiptInfoData {
	id?: string;
	orgId?: string;
	userId?: string;
	marketCardId?: string;
	marketName?: string;
	receiptType?: string;
	purchaseTime?: string;
	totalAmount?: number | string;
	orderDiscount?: number | string;
	payAmount?: number | string;
	payWay?: string;
	payWaySource?: string;
	checkStatus?: string;
	fileInfoId?: string;
	imageUrl?: string;
	imageHash?: string;
	ocrRaw?: string;
	remark?: string;
}

export interface ReceiptItemData {
	id?: string;
	orgId?: string;
	userId?: string;
	receiptId?: string;
	productId?: string;
	productName?: string;
	rawName?: string;
	unitPrice?: number | string;
	quantity?: number | string;
	discount?: number | string;
	amount?: number | string;
	actualAmount?: number | string;
	isPurchased?: number;
}

export interface ReceiptDetailData {
	receipt: ReceiptInfoData;
	items: ReceiptItemData[];
	duplicate: boolean;
}

export interface ReceiptQueryData {
	marketCardId?: string;
	receiptType?: string;
	checkStatus?: string;
	startTime?: string;
	endTime?: string;
	keyword?: string;
}

export interface ReceiptUpdateData {
	marketCardId?: string;
	receiptType?: string;
	purchaseTime?: string;
	totalAmount?: number | string;
	orderDiscount?: number | string;
	payAmount?: number | string;
	payWay?: string;
	payWaySource?: string;
	remark?: string;
	items?: Array<{
		id?: string;
		productId?: string;
		rawName?: string;
		unitPrice?: number | string;
		quantity?: number | string;
		discount?: number | string;
		amount?: number | string;
		isPurchased?: number;
	}>;
}

export interface MarketCardData {
	id?: string;
	orgId?: string;
	userId?: string;
	marketName?: string;
	aliases?: string;
	hasCard?: number;
	currentBalance?: number | string;
	status?: string;
	remark?: string;
}

export interface MarketCardTxnData {
	id?: string;
	marketCardId?: string;
	txnType?: string;
	amount?: number | string;
	balanceAfter?: number | string;
	receiptId?: string;
	txnTime?: string;
	remark?: string;
}

export interface ProductData {
	id?: string;
	brand?: string;
	name?: string;
	spec?: string;
	category?: string;
	unit?: string;
	remark?: string;
}

export interface PriceTrendPointData {
	purchaseTime?: string;
	marketName?: string;
	unitPrice?: number | string;
	isPurchased?: number;
	receiptId?: string;
}

export interface BestPriceData {
	productId?: string;
	marketName?: string;
	minPrice?: number | string;
	latestPrice?: number | string;
	latestTime?: string;
}

export interface MonthlyStatData {
	month?: string;
	marketName?: string;
	totalPayAmount?: number | string;
	receiptCount?: number;
}

export interface PendingItemData {
	receiptId?: string;
	itemId?: string;
	rawName?: string;
	unitPrice?: number | string;
	receiptType?: string;
	purchaseTime?: string;
}

export const RECEIPT_TYPE_LABEL: Record<string, string> = {
	PAPER: '纸质小票',
	ELEC: '电子小票',
	TAKEOUT: '外卖订单',
	PRICE_TAG: '价签',
};

export const CHECK_STATUS_LABEL: Record<string, string> = {
	OK: '校验通过',
	DIFF: '金额有差异',
	PENDING: '待绑定/待补扣',
};

export const CHECK_STATUS_COLOR: Record<string, string> = {
	OK: 'green',
	DIFF: 'red',
	PENDING: 'orange',
};

export const PAY_WAY_LABEL: Record<string, string> = {
	CARD: '超市卡',
	CASH: '现金',
	OTHER: '其他',
};

export const TXN_TYPE_LABEL: Record<string, string> = {
	INIT: '初始余额',
	RECHARGE: '充值',
	CONSUME: '消费扣减',
	REVERSE: '冲正退回',
	ADJUST: '余额校正',
};

export const receiptColumns: TableColumnsType = [
	{ title: '购买时间', dataIndex: 'purchaseTime', key: 'purchaseTime', width: 165 },
	{ title: '超市', dataIndex: 'marketName', key: 'marketName', width: 140, ellipsis: true },
	{ title: '类型', dataIndex: 'receiptType', key: 'receiptType', width: 100, align: 'center' },
	{ title: '折前总额', dataIndex: 'totalAmount', key: 'totalAmount', width: 110, align: 'right' },
	{ title: '整单优惠', dataIndex: 'orderDiscount', key: 'orderDiscount', width: 100, align: 'right' },
	{ title: '实付', dataIndex: 'payAmount', key: 'payAmount', width: 100, align: 'right' },
	{ title: '支付方式', dataIndex: 'payWay', key: 'payWay', width: 95, align: 'center' },
	{ title: '校验状态', dataIndex: 'checkStatus', key: 'checkStatus', width: 130, align: 'center' },
	{ title: '操作', key: 'action', width: 130, align: 'center', fixed: 'right' },
];

export const itemColumns: TableColumnsType = [
	{ title: '小票原文名', dataIndex: 'rawName', key: 'rawName', minWidth: 180, ellipsis: true },
	{ title: '标准商品', dataIndex: 'productName', key: 'productName', minWidth: 160, ellipsis: true },
	{ title: '单价', dataIndex: 'unitPrice', key: 'unitPrice', width: 95, align: 'right' },
	{ title: '数量', dataIndex: 'quantity', key: 'quantity', width: 85, align: 'right' },
	{ title: '逐项折扣', dataIndex: 'discount', key: 'discount', width: 95, align: 'right' },
	{ title: '折前小计', dataIndex: 'amount', key: 'amount', width: 100, align: 'right' },
	{ title: '折后小计', dataIndex: 'actualAmount', key: 'actualAmount', width: 100, align: 'right' },
];

export const cardColumns: TableColumnsType = [
	{ title: '超市名', dataIndex: 'marketName', key: 'marketName', width: 160 },
	{ title: '别名', dataIndex: 'aliases', key: 'aliases', minWidth: 180, ellipsis: true },
	{ title: '类型', dataIndex: 'hasCard', key: 'hasCard', width: 110, align: 'center' },
	{ title: '当前余额', dataIndex: 'currentBalance', key: 'currentBalance', width: 120, align: 'right' },
	{ title: '备注', dataIndex: 'remark', key: 'remark', minWidth: 150, ellipsis: true },
	{ title: '操作', key: 'action', width: 180, align: 'center', fixed: 'right' },
];

export const txnColumns: TableColumnsType = [
	{ title: '交易时间', dataIndex: 'txnTime', key: 'txnTime', width: 165 },
	{ title: '类型', dataIndex: 'txnType', key: 'txnType', width: 110, align: 'center' },
	{ title: '变动金额', dataIndex: 'amount', key: 'amount', width: 110, align: 'right' },
	{ title: '变动后余额', dataIndex: 'balanceAfter', key: 'balanceAfter', width: 120, align: 'right' },
	{ title: '关联小票', dataIndex: 'receiptId', key: 'receiptId', width: 120 },
	{ title: '备注', dataIndex: 'remark', key: 'remark', minWidth: 160, ellipsis: true },
];

export const pendingColumns: TableColumnsType = [
	{ title: '原文名', dataIndex: 'rawName', key: 'rawName', minWidth: 200, ellipsis: true },
	{ title: '单价', dataIndex: 'unitPrice', key: 'unitPrice', width: 100, align: 'right' },
	{ title: '购买时间', dataIndex: 'purchaseTime', key: 'purchaseTime', width: 165 },
	{ title: '小票ID', dataIndex: 'receiptId', key: 'receiptId', width: 130 },
	{ title: '操作', key: 'action', width: 140, align: 'center' },
];

export const bestPriceColumns: TableColumnsType = [
	{ title: '超市', dataIndex: 'marketName', key: 'marketName', width: 160 },
	{ title: '最低单价', dataIndex: 'minPrice', key: 'minPrice', width: 120, align: 'right' },
	{ title: '最近单价', dataIndex: 'latestPrice', key: 'latestPrice', width: 120, align: 'right' },
	{ title: '最近时间', dataIndex: 'latestTime', key: 'latestTime', width: 170 },
];

export const monthlyColumns: TableColumnsType = [
	{ title: '月份', dataIndex: 'month', key: 'month', width: 120 },
	{ title: '超市', dataIndex: 'marketName', key: 'marketName', width: 180 },
	{ title: '实付合计', dataIndex: 'totalPayAmount', key: 'totalPayAmount', width: 140, align: 'right' },
	{ title: '小票数', dataIndex: 'receiptCount', key: 'receiptCount', width: 100, align: 'right' },
];
