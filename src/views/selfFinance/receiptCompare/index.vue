<template>
	<div class="receipt-compare-screen" data-testid="receipt-compare-page">
		<header class="screen-header">
			<div class="header-left">
				<div class="header-icon-box"><ShoppingOutlined /></div>
				<div>
					<div class="title-row">
						<h1 class="page-title">小票比价与超市购物卡</h1>
						<span class="stat-pill">超市卡 <strong>{{ cards.length }}</strong> 张</span>
						<span class="stat-pill stat-pill-blue">
							卡内余额合计 <strong>¥{{ formatAmount(totalCardBalance) }}</strong>
						</span>
					</div>
					<p class="page-subtitle">
						上传小票或价签照片自动识别入库，按同品牌同规格比价，并按超市核销购物卡余额
					</p>
				</div>
			</div>
			<div class="header-actions">
				<a-button :loading="loadingAny" @click="refreshCurrentTab">
					<template #icon><ReloadOutlined /></template>刷新
				</a-button>
			</div>
		</header>

		<a-tabs v-model:active-key="activeTab" class="receipt-tabs" data-testid="receipt-tabs">
			<!-- 1. 上传录入 -->
			<a-tab-pane key="upload" tab="上传录入">
				<section class="panel-card upload-panel">
					<div class="panel-heading">
						<CameraOutlined />
						<span>上传小票 / 价签照片</span>
					</div>
					<a-form layout="vertical" class="upload-form">
						<a-row :gutter="16">
							<a-col :span="8">
								<a-form-item label="照片类型">
									<a-radio-group v-model:value="uploadType" data-testid="upload-type">
										<a-radio value="PAPER">纸质小票</a-radio>
										<a-radio value="ELEC">电子小票</a-radio>
										<a-radio value="TAKEOUT">外卖订单</a-radio>
										<a-radio value="PRICE_TAG">价签（未购买）</a-radio>
									</a-radio-group>
								</a-form-item>
							</a-col>
							<a-col :span="8">
								<a-form-item label="指定超市（选填，留空由识别结果自动归一）">
									<a-select
										v-model:value="uploadCardId"
										placeholder="自动识别超市"
										allow-clear
										:options="cardOptions"
										data-testid="upload-card-select"
									/>
								</a-form-item>
							</a-col>
							<a-col :span="8">
								<a-form-item label="选择照片">
									<a-upload
										:before-upload="handleBeforeUpload"
										:show-upload-list="false"
										accept="image/*"
										data-testid="upload-input"
									>
										<a-button :loading="uploading" type="primary" block>
											<template #icon><UploadOutlined /></template>
											{{ uploading ? '正在识别入库…' : '选择图片并识别' }}
										</a-button>
									</a-upload>
								</a-form-item>
							</a-col>
						</a-row>
					</a-form>
					<a-alert
						type="info"
						show-icon
						message="同一张图片重复上传会自动定位到已有小票，不会重复入库或重复扣卡；价签只记录价格与时间点，不参与消费统计与卡扣款。"
					/>
				</section>
			</a-tab-pane>

			<!-- 2. 小票列表 / 详情 / 待归一 -->
			<a-tab-pane key="list" tab="小票列表与详情">
				<a-tabs v-model:active-key="listSubTab" size="small">
					<a-tab-pane key="receipts" tab="小票记录">
						<section class="panel-card">
							<div class="filter-bar">
								<a-input
									v-model:value="query.keyword"
									placeholder="超市名 / 备注"
									allow-clear
									style="width: 190px"
									data-testid="receipt-keyword"
									@press-enter="loadReceipts"
								/>
								<a-select
									v-model:value="query.receiptType"
									placeholder="全部类型"
									allow-clear
									style="width: 130px"
									:options="receiptTypeOptions"
								/>
								<a-select
									v-model:value="query.checkStatus"
									placeholder="全部状态"
									allow-clear
									style="width: 140px"
									:options="checkStatusOptions"
								/>
								<a-select
									v-model:value="query.marketCardId"
									placeholder="全部超市"
									allow-clear
									style="width: 160px"
									:options="cardOptions"
								/>
								<a-button type="primary" @click="loadReceipts" data-testid="receipt-search">查询</a-button>
							</div>
							<a-table
								:columns="receiptColumns"
								:data-source="receipts"
								:loading="receiptsLoading"
								:pagination="pagination"
								row-key="id"
								:scroll="{ x: 1160 }"
								data-testid="receipt-table"
								@change="handleTableChange"
							>
								<template #bodyCell="{ column, record }">
									<template v-if="column.key === 'receiptType'">
										{{ RECEIPT_TYPE_LABEL[String(record.receiptType)] || record.receiptType }}
									</template>
									<template v-else-if="column.key === 'payWay'">
										{{ PAY_WAY_LABEL[String(record.payWay)] || '—' }}
									</template>
									<template v-else-if="column.key === 'checkStatus'">
										<a-tag :color="CHECK_STATUS_COLOR[String(record.checkStatus)] || 'default'">
											{{ CHECK_STATUS_LABEL[String(record.checkStatus)] || record.checkStatus }}
										</a-tag>
									</template>
									<template v-else-if="column.key === 'action'">
										<a-button type="link" size="small" @click="openDetail(String(record.id), true)">
											查看
										</a-button>
										<a-button type="link" size="small" @click="openDetail(String(record.id), false)">
											纠错
										</a-button>
									</template>
								</template>
							</a-table>
						</section>
					</a-tab-pane>
					<a-tab-pane key="pending" tab="待归一商品">
						<section class="panel-card">
							<div class="filter-bar">
								<span class="panel-hint">未命中商品别名与标准商品库的原文名，确认归一并沉淀别名后才参与比价</span>
								<a-button size="small" @click="loadPending">刷新</a-button>
							</div>
							<a-table
								:columns="pendingColumns"
								:data-source="pendingItems"
								:loading="pendingLoading"
								:pagination="false"
								row-key="itemId"
								:row-selection="{ selectedRowKeys: selectedPendingIds, onChange: onPendingSelect }"
							>
								<template #bodyCell="{ column, record }">
									<template v-if="column.key === 'action'">
										<a-button type="link" size="small" @click="openConfirmModal([String(record.itemId)])">
											确认归一
										</a-button>
									</template>
								</template>
							</a-table>
							<div v-if="selectedPendingIds.length" class="batch-bar">
								<span>已选 {{ selectedPendingIds.length }} 项</span>
								<a-button type="primary" size="small" @click="openConfirmModal(selectedPendingIds)">
									批量确认归一
								</a-button>
							</div>
						</section>
					</a-tab-pane>
				</a-tabs>
			</a-tab-pane>

			<!-- 3. 商品比价 -->
			<a-tab-pane key="compare" tab="商品比价">
				<section class="panel-card">
					<div class="filter-bar">
						<a-select
							v-model:value="selectedProductId"
							show-search
							placeholder="搜索标准商品（品牌 + 名称 + 规格）"
							:filter-option="false"
							:options="productOptions"
							style="width: 360px"
							:loading="productSearching"
							data-testid="product-select"
							@search="handleProductSearch"
							@change="loadProductCompare"
						/>
						<a-button type="primary" @click="loadProducts('')">刷新商品库</a-button>
					</div>
					<div v-if="selectedProductId" class="compare-body">
						<div class="chart-box">
							<div class="sub-heading">历史价格走势（每次购买一个点，空心点为价签，颜色按超市区分）</div>
							<svg v-if="trendPoints.length" viewBox="0 0 760 240" class="trend-svg" data-testid="price-trend-svg">
								<line x1="40" y1="20" x2="40" y2="205" stroke="#d9d9d9" />
								<line x1="40" y1="205" x2="740" y2="205" stroke="#d9d9d9" />
								<text x="8" y="26" font-size="11" fill="#8c8c8c">{{ maxPrice }}</text>
								<text x="8" y="208" font-size="11" fill="#8c8c8c">{{ minPrice }}</text>
								<polyline
									v-if="trendPoints.length > 1"
									:points="trendPolyline"
									fill="none"
									stroke="#91caff"
									stroke-width="2"
								/>
								<circle
									v-for="(pt, idx) in trendPoints"
									:key="idx"
									:cx="pt.x"
									:cy="pt.y"
									r="6"
									:fill="pt.isPurchased === 0 ? '#ffffff' : pt.color"
									:stroke="pt.color"
									stroke-width="2"
								>
									<title>{{ pt.marketName }} · ¥{{ pt.unitPrice }} · {{ pt.purchaseTime }}</title>
								</circle>
							</svg>
							<a-empty v-else description="该商品暂无价格记录" />
							<div class="legend-row">
								<span v-for="(color, market) in marketColors" :key="market" class="legend-item">
									<i :style="{ background: color }" />{{ market }}
								</span>
							</div>
						</div>
						<div class="best-price-box">
							<div class="sub-heading">各超市最近价 / 最低价榜（仅已购买记录）</div>
							<a-table
								:columns="bestPriceColumns"
								:data-source="bestPrices"
								:pagination="false"
								row-key="marketName"
								size="small"
							/>
						</div>
					</div>
					<a-empty v-else description="请先选择或新建一个标准商品" />
				</section>
			</a-tab-pane>

			<!-- 4. 超市购物卡 -->
			<a-tab-pane key="cards" tab="超市购物卡">
				<section class="panel-card">
					<div class="filter-bar">
						<span class="panel-hint">一个超市一张卡；有卡超市默认刷卡扣减，现金超市不扣卡</span>
						<a-button type="primary" @click="openCardModal('create')" data-testid="card-create-btn">
							<template #icon><PlusOutlined /></template>新增超市 / 卡
						</a-button>
					</div>
					<a-table
						:columns="cardColumns"
						:data-source="cards"
						:loading="cardsLoading"
						:pagination="false"
						row-key="id"
					>
						<template #bodyCell="{ column, record }">
							<template v-if="column.key === 'hasCard'">
								<a-tag :color="record.hasCard === 1 ? 'blue' : 'default'">
									{{ record.hasCard === 1 ? '储值卡' : '现金超市' }}
								</a-tag>
							</template>
							<template v-else-if="column.key === 'currentBalance'">
								{{ record.hasCard === 1 ? '¥' + formatAmount(record.currentBalance || 0) : '—' }}
							</template>
							<template v-else-if="column.key === 'action'">
								<template v-if="record.hasCard === 1">
									<a-button type="link" size="small" @click="openCardModal('recharge', record)">充值</a-button>
									<a-button type="link" size="small" @click="openCardModal('adjust', record)">校正</a-button>
								</template>
								<a-button type="link" size="small" @click="openTxnsDrawer(String(record.id))">流水</a-button>
							</template>
						</template>
					</a-table>
				</section>
			</a-tab-pane>

			<!-- 5. 月度统计 -->
			<a-tab-pane key="stats" tab="月度统计">
				<section class="panel-card">
					<div class="filter-bar">
						<a-range-picker
							:placeholder="['开始月份', '结束月份']"
							picker="month"
							format="YYYY-MM"
							style="width: 240px"
							@change="onMonthRangeChange"
						/>
						<a-button type="primary" @click="loadMonthlyStats">统计</a-button>
					</div>
					<a-table
						:columns="monthlyColumns"
						:data-source="monthlyStats"
						:loading="statsLoading"
						:pagination="false"
						row-key="(r: MonthlyStatData) => String(r.month) + '_' + String(r.marketName)"
					/>
				</section>
			</a-tab-pane>
		</a-tabs>

		<!-- 小票详情 / 纠错抽屉：detailLoading 全生命周期受控 + 骨架屏防穿透 -->
		<a-drawer
			v-model:open="detailOpen"
			:title="readonlyDetail ? '小票详情' : '小票纠错与补扣'"
			width="760"
			:mask-closable="true"
			destroy-on-close
			data-testid="receipt-detail-drawer"
		>
			<a-skeleton v-if="detailLoading" active :paragraph="{ rows: 8 }" data-testid="detail-skeleton" />
			<div v-else-if="detailData" class="detail-body">
				<a-alert
					v-if="detailData.duplicate"
					type="warning"
					show-icon
					message="该图片已入库，已自动定位到已有小票，未重复扣卡"
				/>
				<a-descriptions :column="3" size="small" bordered class="detail-desc">
					<a-descriptions-item label="超市">{{ detailData.receipt.marketName || '未绑定' }}</a-descriptions-item>
					<a-descriptions-item label="购买时间">{{ formatTime(detailData.receipt.purchaseTime) }}</a-descriptions-item>
					<a-descriptions-item label="校验状态">
						<a-tag :color="CHECK_STATUS_COLOR[String(detailData.receipt.checkStatus)] || 'default'">
							{{ CHECK_STATUS_LABEL[String(detailData.receipt.checkStatus)] }}
						</a-tag>
					</a-descriptions-item>
					<a-descriptions-item label="折前总额">¥{{ formatAmount(detailData.receipt.totalAmount || 0) }}</a-descriptions-item>
					<a-descriptions-item label="整单优惠">¥{{ formatAmount(detailData.receipt.orderDiscount || 0) }}</a-descriptions-item>
					<a-descriptions-item label="实付">¥{{ formatAmount(detailData.receipt.payAmount || 0) }}</a-descriptions-item>
				</a-descriptions>

				<div v-if="detailData.receipt.imageUrl" class="image-box">
					<div class="sub-heading">小票原图（时效签名直链）</div>
					<a-image :src="detailData.receipt.imageUrl" :width="240" />
				</div>

				<div class="sub-heading">商品明细</div>
				<a-table
					:columns="itemColumns"
					:data-source="detailData.items"
					:pagination="false"
					row-key="id"
					size="small"
				>
					<template #bodyCell="{ column, record }">
						<template v-if="column.key === 'productName'">
							<a-tag v-if="record.productId" color="green">{{ record.productName || '已归一' }}</a-tag>
							<a-tag v-else color="orange">待归一</a-tag>
						</template>
					</template>
				</a-table>

				<div v-if="!readonlyDetail" class="edit-panel">
					<div class="sub-heading">纠错 / 绑定超市 / 补扣</div>
					<a-form layout="vertical">
						<a-row :gutter="12">
							<a-col :span="12">
								<a-form-item label="绑定超市">
									<a-select
										v-model:value="editForm.marketCardId"
										:options="cardOptions"
										allow-clear
										placeholder="选择超市"
										data-testid="edit-card-select"
									/>
								</a-form-item>
							</a-col>
							<a-col :span="12">
								<a-form-item label="支付方式">
									<a-select
										v-model:value="editForm.payWay"
										:options="payWayOptions"
										allow-clear
										placeholder="自动判定"
									/>
								</a-form-item>
							</a-col>
							<a-col :span="8">
								<a-form-item label="整单优惠">
									<a-input-number v-model:value="editForm.orderDiscount" :min="0" :precision="2" style="width: 100%" />
								</a-form-item>
							</a-col>
							<a-col :span="8">
								<a-form-item label="实付金额">
									<a-input-number v-model:value="editForm.payAmount" :min="0" :precision="2" style="width: 100%" data-testid="edit-pay-amount" />
								</a-form-item>
							</a-col>
							<a-col :span="8">
								<a-form-item label="备注">
									<a-input v-model:value="editForm.remark" />
								</a-form-item>
							</a-col>
						</a-row>
					</a-form>
				</div>
			</div>
			<template #footer>
				<div v-if="!detailLoading" class="drawer-footer">
					<a-popconfirm
						title="作废该小票？已扣卡余额将自动冲正退回，且支持同图重传。"
						ok-text="确认作废"
						cancel-text="取消"
						@confirm="handleDeleteReceipt"
					>
						<a-button danger data-testid="receipt-delete-btn">作废删除</a-button>
					</a-popconfirm>
					<div class="footer-right">
						<a-button @click="detailOpen = false">关闭</a-button>
						<a-button
							v-if="!readonlyDetail"
							type="primary"
							:loading="savingDetail"
							data-testid="receipt-save-btn"
							@click="handleSaveDetail"
						>
							保存并重新校验
						</a-button>
					</div>
				</div>
			</template>
		</a-drawer>

		<!-- 待归一确认弹窗 -->
		<a-modal
			v-model:open="confirmOpen"
			title="确认商品归一"
			:confirm-loading="confirming"
			@ok="handleConfirmPending"
		>
			<a-form layout="vertical">
				<a-form-item label="选择已有标准商品">
					<a-select
						v-model:value="confirmProductId"
						show-search
						:filter-option="false"
						:options="productOptions"
						placeholder="选择标准商品"
						@search="handleProductSearch"
					/>
				</a-form-item>
				<a-divider>或新建标准商品（不自动新建，仅在人工确认时创建）</a-divider>
				<a-row :gutter="8">
					<a-col :span="8"><a-input v-model:value="newProduct.brand" placeholder="品牌" /></a-col>
					<a-col :span="8"><a-input v-model:value="newProduct.name" placeholder="商品名" /></a-col>
					<a-col :span="8"><a-input v-model:value="newProduct.spec" placeholder="规格" /></a-col>
				</a-row>
			</a-form>
		</a-modal>

		<!-- 超市卡创建 / 充值 / 校正弹窗 -->
		<a-modal
			v-model:open="cardModalOpen"
			:title="cardModalMode === 'create' ? '新增超市 / 卡' : cardModalMode === 'recharge' ? '超市卡充值' : '超市卡余额校正'"
			:confirm-loading="cardSubmitting"
			@ok="handleCardSubmit"
		>
			<a-form layout="vertical">
				<template v-if="cardModalMode === 'create'">
					<a-form-item label="超市名"><a-input v-model:value="cardForm.marketName" /></a-form-item>
					<a-form-item label="别名（逗号分隔）"><a-input v-model:value="cardForm.aliases" /></a-form-item>
					<a-form-item label="是否有储值卡">
						<a-radio-group v-model:value="cardForm.hasCard">
							<a-radio :value="1">有储值卡</a-radio>
							<a-radio :value="0">现金超市（不扣卡）</a-radio>
						</a-radio-group>
					</a-form-item>
					<a-form-item v-if="cardForm.hasCard === 1" label="初始余额">
						<a-input-number v-model:value="cardForm.amount" :min="0" :precision="2" style="width: 100%" />
					</a-form-item>
				</template>
				<template v-else>
					<p>
						{{ activeCard?.marketName }} · 当前余额 ¥{{ formatAmount(activeCard?.currentBalance || 0) }}
					</p>
					<a-form-item :label="cardModalMode === 'recharge' ? '充值金额' : '校正后目标余额'">
						<a-input-number v-model:value="cardForm.amount" :min="0" :precision="2" style="width: 100%" />
					</a-form-item>
				</template>
				<a-form-item label="备注"><a-input v-model:value="cardForm.remark" /></a-form-item>
			</a-form>
		</a-modal>

		<!-- 超市卡流水抽屉 -->
		<a-drawer v-model:open="txnsDrawerOpen" title="超市卡流水" width="720">
			<a-skeleton v-if="txnsLoading" active :paragraph="{ rows: 6 }" />
			<a-table v-else :columns="txnColumns" :data-source="cardTxns" :pagination="false" row-key="id" size="small">
				<template #bodyCell="{ column, record }">
					<template v-if="column.key === 'txnType'">
						<a-tag :color="record.txnType === 'REVERSE' ? 'orange' : 'blue'">
							{{ TXN_TYPE_LABEL[String(record.txnType)] || record.txnType }}
						</a-tag>
					</template>
				</template>
			</a-table>
		</a-drawer>
	</div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue';
import {
	CameraOutlined,
	PlusOutlined,
	ReloadOutlined,
	ShoppingOutlined,
	UploadOutlined,
} from '@ant-design/icons-vue';
import type { Dayjs } from '@/utils/dayjs';
import { formatTime } from '@/utils/dayjs';

import { formatAmount } from '@/utils/amountInfo';
import {
	uploadReceipt,
	getReceiptPage,
	getReceiptDetail,
	updateReceipt,
	deleteReceipt,
	getMonthlyStats,
	getPendingItems,
	confirmPendingItems,
	searchProducts,
	getPriceTrend,
	getBestPrice,
	getMarketCards,
	createMarketCard,
	rechargeMarketCard,
	adjustMarketCard,
	getMarketCardTxns,
} from '@/views/selfFinance/receiptCompare/api';
import {
	receiptColumns,
	itemColumns,
	cardColumns,
	txnColumns,
	pendingColumns,
	bestPriceColumns,
	monthlyColumns,
	CHECK_STATUS_LABEL,
	CHECK_STATUS_COLOR,
	PAY_WAY_LABEL,
	RECEIPT_TYPE_LABEL,
	TXN_TYPE_LABEL,
	type BestPriceData,
	type MarketCardData,
	type MarketCardTxnData,
	type MonthlyStatData,
	type PendingItemData,
	type ProductData,
	type ReceiptDetailData,
	type ReceiptInfoData,
	type ReceiptQueryData,
	type ReceiptUpdateData,
} from '@/views/selfFinance/receiptCompare/config';

const CHART_COLORS = ['#1677ff', '#52c41a', '#fa8c16', '#722ed1', '#eb2f96', '#13c2c2'];
const SUCCESS_CODE = '200';

const activeTab = ref('upload');
const listSubTab = ref('receipts');

// ── 上传 ──
const uploadType = ref('PAPER');
const uploadCardId = ref<string | undefined>(undefined);
const uploading = ref(false);

// ── 小票列表 ──
const query = reactive<ReceiptQueryData>({});
const receipts = ref<ReceiptInfoData[]>([]);
const receiptsLoading = ref(false);
const { pagination, handleTableChange, setTotal } = usePagination({
	showTotal: (total: number) => `共 ${total} 张小票`,
	onChange: () => loadReceipts(),
});

// ── 详情抽屉 ──
const detailOpen = ref(false);
const detailLoading = ref(false);
const readonlyDetail = ref(true);
const detailData = ref<ReceiptDetailData | null>(null);
const savingDetail = ref(false);
const editForm = reactive<ReceiptUpdateData>({});

// ── 待归一 ──
const pendingItems = ref<PendingItemData[]>([]);
const pendingLoading = ref(false);
const selectedPendingIds = ref<string[]>([]);
const confirmOpen = ref(false);
const confirming = ref(false);
const confirmProductId = ref<string | undefined>(undefined);
const newProduct = reactive<{ brand?: string; name?: string; spec?: string }>({});

// ── 商品比价 ──
const selectedProductId = ref<string | undefined>(undefined);
const products = ref<ProductData[]>([]);
const productOptions = ref<Array<{ label: string; value: string }>>([]);
const productSearching = ref(false);
const trendPoints = ref<Array<{ x: number; y: number; color: string; marketName: string; unitPrice: number | string; purchaseTime?: string; isPurchased?: number }>>([]);
const bestPrices = ref<BestPriceData[]>([]);
const marketColors = ref<Record<string, string>>({});

// ── 超市购物卡 ──
const cards = ref<MarketCardData[]>([]);
const cardsLoading = ref(false);
const cardModalOpen = ref(false);
const cardModalMode = ref<'create' | 'recharge' | 'adjust'>('create');
const activeCard = ref<MarketCardData | null>(null);
const cardSubmitting = ref(false);
const cardForm = reactive<{
	marketName?: string;
	aliases?: string;
	hasCard?: number;
	amount?: number;
	remark?: string;
}>({ hasCard: 1 });
const txnsDrawerOpen = ref(false);
const txnsLoading = ref(false);
const cardTxns = ref<MarketCardTxnData[]>([]);

// ── 月度统计 ──
const monthRange = ref<[string, string] | undefined>(undefined);
const monthlyStats = ref<MonthlyStatData[]>([]);
const statsLoading = ref(false);

// ── 选项 ──
const receiptTypeOptions = Object.entries(RECEIPT_TYPE_LABEL).map(([value, label]) => ({ value, label }));
const checkStatusOptions = Object.entries(CHECK_STATUS_LABEL).map(([value, label]) => ({ value, label }));
const payWayOptions = Object.entries(PAY_WAY_LABEL).map(([value, label]) => ({ value, label }));
const cardOptions = computed(() => cards.value.map((c) => ({ label: c.marketName || '', value: String(c.id) })));
const totalCardBalance = computed(() => cards.value.reduce(
	(sum, c) => sum + (Number(c.currentBalance) || 0), 0));
const loadingAny = computed(() => receiptsLoading.value || cardsLoading.value || statsLoading.value);

const maxPrice = computed(() => Math.max(0, ...trendPoints.value.map((p) => Number(p.unitPrice) || 0)));
const minPrice = computed(() => Math.min(
	maxPrice.value || 1,
	...trendPoints.value.map((p) => Number(p.unitPrice) || 0),
));
const trendPolyline = computed(() => trendPoints.value.map((p) => `${p.x},${p.y}`).join(' '));

// ── 数据加载 ──
async function loadCards() {
	cardsLoading.value = true;
	try {
		const { code, data, message: msg } = await getMarketCards();
		if (String(code) === SUCCESS_CODE) cards.value = data || [];
		else message.error(msg || '加载超市卡失败');
	} finally {
		cardsLoading.value = false;
	}
}

async function loadReceipts() {
	receiptsLoading.value = true;
	try {
		const { code, data, message: msg } = await getReceiptPage(
			query,
			pagination.current,
			pagination.pageSize,
		);
		if (String(code) === SUCCESS_CODE && data) {
			receipts.value = data.records || [];
			setTotal(Number(data.total || 0));
		} else {
			message.error(msg || '加载小票列表失败');
		}
	} finally {
		receiptsLoading.value = false;
	}
}

async function loadPending() {
	pendingLoading.value = true;
	try {
		const { code, data, message: msg } = await getPendingItems();
		if (String(code) === SUCCESS_CODE) pendingItems.value = data || [];
		else message.error(msg || '加载待归一明细失败');
	} finally {
		pendingLoading.value = false;
	}
}

async function loadProducts(keyword?: string) {
	productSearching.value = true;
	try {
		const { code, data, message: msg } = await searchProducts(keyword);
		if (String(code) === SUCCESS_CODE) {
			products.value = data || [];
			productOptions.value = products.value.map((p) => ({
				label: [p.brand, p.name, p.spec].filter(Boolean).join(' · '),
				value: String(p.id),
			}));
		} else {
			message.error(msg || '搜索商品失败');
		}
	} finally {
		productSearching.value = false;
	}
}

function handleProductSearch(keyword: string) {
	void loadProducts(keyword);
}

async function loadProductCompare() {
	const id = selectedProductId.value;
	if (!id) return;
	const [{ code: tCode, data: trend, message: tMsg }, { code: bCode, data: best, message: bMsg }] =
		await Promise.all([getPriceTrend(id), getBestPrice(id)]);
	if (String(tCode) !== SUCCESS_CODE) {
		message.error(tMsg || '加载价格走势失败');
		return;
	}
	bestPrices.value = String(bCode) === SUCCESS_CODE ? (best || []) : [];
	if (bCode !== SUCCESS_CODE && bMsg) message.error(bMsg);

	const colorMap: Record<string, string> = {};
	const points = trend || [];
	points.forEach((pt) => {
		const market = pt.marketName || '未绑定超市';
		if (!colorMap[market]) colorMap[market] = CHART_COLORS[Object.keys(colorMap).length % CHART_COLORS.length];
	});
	marketColors.value = colorMap;

	const hi = maxPrice.value || 1;
	const lo = minPrice.value;
	const span = Math.max(hi - lo, 0.01);
	trendPoints.value = points.map((pt, idx) => ({
		x: points.length === 1 ? 390 : 50 + (690 * idx) / (points.length - 1),
		y: 200 - ((Number(pt.unitPrice) || 0) - lo) / span * 165,
		color: colorMap[pt.marketName || '未绑定超市'] || CHART_COLORS[0],
		marketName: pt.marketName || '未绑定超市',
		unitPrice: pt.unitPrice || 0,
		purchaseTime: pt.purchaseTime,
		isPurchased: pt.isPurchased,
	}));
}

function onMonthRangeChange(dates: unknown) {
	const range = dates as [Dayjs, Dayjs] | null;
	monthRange.value = range?.[0] && range?.[1]
		? [
			formatTime(range[0].startOf('month'), 'YYYY-MM-DD HH:mm:ss'),
			formatTime(range[1].endOf('month'), 'YYYY-MM-DD HH:mm:ss'),
		]
		: undefined;
	void loadMonthlyStats();
}

async function loadMonthlyStats() {
	statsLoading.value = true;
	try {
		const { code, data, message: msg } = await getMonthlyStats(
			monthRange.value?.[0],
			monthRange.value?.[1],
		);
		if (String(code) === SUCCESS_CODE) monthlyStats.value = data || [];
		else message.error(msg || '加载月度统计失败');
	} finally {
		statsLoading.value = false;
	}
}

function refreshCurrentTab() {
	if (activeTab.value === 'upload') void loadCards();
	else if (activeTab.value === 'list') {
		if (listSubTab.value === 'receipts') void loadReceipts();
		else void loadPending();
	} else if (activeTab.value === 'compare') void loadProducts('');
	else if (activeTab.value === 'cards') void loadCards();
	else if (activeTab.value === 'stats') void loadMonthlyStats();
}

// ── 上传 ──
async function handleBeforeUpload(file: File) {
	uploading.value = true;
	try {
		const formData = new FormData();
		formData.append('file', file);
		formData.append('receiptType', uploadType.value);
		if (uploadCardId.value) formData.append('marketCardId', uploadCardId.value);
		const { code, data, message: msg } = await uploadReceipt(formData);
		if (String(code) === SUCCESS_CODE && data) {
			if (data.duplicate) message.warning('该图片已入库，已定位到已有小票');
			else message.success('识别入库成功');
			await loadCards();
			await loadReceipts();
			await openDetail(String(data.receipt?.id), true);
			activeTab.value = 'list';
			listSubTab.value = 'receipts';
		} else {
			message.error(msg || '识别入库失败');
		}
	} finally {
		uploading.value = false;
	}
	return false;
}

// ── 详情 / 纠错 ──
async function openDetail(id: string, readonly: boolean) {
	detailLoading.value = true;
	detailData.value = null;
	readonlyDetail.value = readonly;
	Object.keys(editForm).forEach((k) => delete (editForm as Record<string, unknown>)[k]);
	detailOpen.value = true;
	try {
		const { code, data, message: msg } = await getReceiptDetail(id);
		if (String(code) === SUCCESS_CODE && data) {
			detailData.value = data;
			editForm.marketCardId = data.receipt.marketCardId;
			editForm.payWay = data.receipt.payWay;
			editForm.orderDiscount = Number(data.receipt.orderDiscount || 0);
			editForm.payAmount = Number(data.receipt.payAmount || 0);
			editForm.remark = data.receipt.remark;
		} else {
			message.error(msg || '加载小票详情失败');
		}
	} finally {
		detailLoading.value = false;
	}
}

async function handleSaveDetail() {
	const id = detailData.value?.receipt.id;
	if (!id) return;
	savingDetail.value = true;
	try {
		const { code, message: msg } = await updateReceipt(id, editForm);
		if (String(code) === SUCCESS_CODE) {
			message.success('保存成功，金额校验与卡账务已同步更新');
			await openDetail(id, true);
			await Promise.all([loadReceipts(), loadCards()]);
		} else {
			message.error(msg || '保存失败');
		}
	} finally {
		savingDetail.value = false;
	}
}

async function handleDeleteReceipt() {
	const id = detailData.value?.receipt.id;
	if (!id) return;
	const { code, message: msg } = await deleteReceipt(id);
	if (String(code) === SUCCESS_CODE) {
		message.success('小票已作废，已扣卡余额已冲正退回');
		detailOpen.value = false;
		await Promise.all([loadReceipts(), loadCards()]);
	} else {
		message.error(msg || '作废失败');
	}
}

// ── 待归一 ──
function onPendingSelect(keys: (string | number)[]) {
	selectedPendingIds.value = keys.map(String);
}

function openConfirmModal(itemIds: string[]) {
	selectedPendingIds.value = itemIds;
	confirmProductId.value = undefined;
	newProduct.brand = '';
	newProduct.name = '';
	newProduct.spec = '';
	confirmOpen.value = true;
	void loadProducts('');
}

async function handleConfirmPending() {
	if (!selectedPendingIds.value.length) return;
	if (!confirmProductId.value && !newProduct.name) {
		message.warning('请选择已有标准商品或填写新商品名');
		return;
	}
	confirming.value = true;
	try {
		const payload: { itemIds: string[]; productId?: string; newProduct?: ProductData } = {
			itemIds: selectedPendingIds.value,
		};
		if (confirmProductId.value) payload.productId = confirmProductId.value;
		else payload.newProduct = { ...newProduct };
		const { code, data, message: msg } = await confirmPendingItems(payload);
		if (String(code) === SUCCESS_CODE) {
			message.success(`已确认归一 ${data || 0} 条明细`);
			confirmOpen.value = false;
			selectedPendingIds.value = [];
			await loadPending();
		} else {
			message.error(msg || '确认归一失败');
		}
	} finally {
		confirming.value = false;
	}
}

// ── 超市卡 ──
function openCardModal(mode: 'create' | 'recharge' | 'adjust', record?: MarketCardData) {
	cardModalMode.value = mode;
	activeCard.value = record || null;
	cardForm.marketName = '';
	cardForm.aliases = '';
	cardForm.hasCard = 1;
	cardForm.amount = undefined;
	cardForm.remark = '';
	cardModalOpen.value = true;
}

async function handleCardSubmit() {
	if (cardModalMode.value === 'create' && !cardForm.marketName) {
		message.warning('请填写超市名');
		return;
	}
	if (cardModalMode.value !== 'create' && cardForm.amount === undefined) {
		message.warning('请填写金额');
		return;
	}
	cardSubmitting.value = true;
	try {
		let code = '';
		let msg = '';
		if (cardModalMode.value === 'create') {
			const res = await createMarketCard({ ...cardForm, marketName: cardForm.marketName || '' });
			code = String(res.code);
			msg = res.message;
		} else {
			const cardId = String(activeCard.value?.id);
			const res = cardModalMode.value === 'recharge'
				? await rechargeMarketCard(cardId, cardForm.amount!, cardForm.remark)
				: await adjustMarketCard(cardId, cardForm.amount!, cardForm.remark);
			code = String(res.code);
			msg = res.message;
		}
		if (code === SUCCESS_CODE) {
			message.success('保存成功');
			cardModalOpen.value = false;
			await loadCards();
		} else {
			message.error(msg || '保存失败');
		}
	} finally {
		cardSubmitting.value = false;
	}
}

async function openTxnsDrawer(cardId: string) {
	txnsDrawerOpen.value = true;
	txnsLoading.value = true;
	try {
		const { code, data, message: msg } = await getMarketCardTxns(cardId);
		if (String(code) === SUCCESS_CODE) cardTxns.value = data || [];
		else message.error(msg || '加载流水失败');
	} finally {
		txnsLoading.value = false;
	}
}

onMounted(() => {
	void Promise.all([loadCards(), loadReceipts(), loadProducts('')]);
});
</script>

<style scoped lang="less">
.receipt-compare-screen {
	padding: 20px 24px 32px;
	min-height: 100vh;
	background: #f5f7fa;
}
.screen-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 16px;
	margin-bottom: 18px;
}
.header-left {
	display: flex;
	align-items: center;
	gap: 14px;
}
.header-icon-box {
	width: 48px;
	height: 48px;
	border-radius: 12px;
	background: linear-gradient(135deg, #1677ff, #69b1ff);
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24px;
}
.title-row {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-wrap: wrap;
}
.page-title {
	margin: 0;
	font-size: 20px;
	font-weight: 700;
	color: #1f1f1f;
}
.page-subtitle {
	margin: 4px 0 0;
	color: #8c8c8c;
	font-size: 12px;
}
.stat-pill {
	padding: 2px 10px;
	border-radius: 999px;
	background: #f0f5ff;
	color: #1677ff;
	font-size: 12px;
}
.stat-pill-blue {
	background: #e6f7ff;
}
.panel-card {
	background: #fff;
	border-radius: 10px;
	padding: 18px 20px;
	box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.panel-heading,
.sub-heading {
	display: flex;
	align-items: center;
	gap: 8px;
	font-weight: 600;
	font-size: 14px;
	color: #262626;
	margin-bottom: 14px;
}
.sub-heading {
	margin: 16px 0 10px;
}
.filter-bar {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-wrap: wrap;
	margin-bottom: 14px;
}
.panel-hint {
	color: #8c8c8c;
	font-size: 12px;
	flex: 1;
}
.upload-form {
	margin: 8px 0 16px;
}
.compare-body {
	display: grid;
	grid-template-columns: 1.35fr 1fr;
	gap: 20px;
}
.trend-svg {
	width: 100%;
	height: auto;
	border: 1px solid #f0f0f0;
	border-radius: 8px;
}
.legend-row {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	margin-top: 8px;
	font-size: 12px;
	color: #595959;
}
.legend-item {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	i {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		display: inline-block;
	}
}
.batch-bar {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-top: 12px;
}
.detail-desc {
	margin-bottom: 8px;
}
.image-box {
	margin: 12px 0;
}
.edit-panel {
	margin-top: 18px;
	padding: 14px;
	background: #fafafa;
	border-radius: 8px;
}
.drawer-footer {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.footer-right {
	display: flex;
	gap: 8px;
}
</style>
