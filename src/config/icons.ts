import type { Component } from 'vue';

import IconHome from '~icons/my-menu-svg/home';
import IconAccountRecordInfo from '~icons/my-menu-svg/accountRecordInfo';
import IconDict from '~icons/my-menu-svg/dict';
import IconFinance from '~icons/my-menu-svg/finance';
import IconFinanceAnalysis from '~icons/my-menu-svg/financeAnalysis';
import IconFinanceManager from '~icons/my-menu-svg/financeManager';
import IconGoodsManager from '~icons/my-menu-svg/goodsManager';
import IconHomepage from '~icons/my-menu-svg/homepage';
import IconOrder from '~icons/my-menu-svg/order';
import IconOrderManager from '~icons/my-menu-svg/orderManager';
import IconProduct from '~icons/my-menu-svg/product';
import IconPromotion from '~icons/my-menu-svg/promotion';
import IconShopFinance from '~icons/my-menu-svg/shopFinance';
import IconShopFinanceAnalysis from '~icons/my-menu-svg/shopFinanceAnalysis';
import IconUser from '~icons/my-menu-svg/user';
import IconUserManager from '~icons/my-menu-svg/userManager';

import IconHuabei from '~icons/my-soft-svg/huabei';
import IconJingdong from '~icons/my-soft-svg/jingdong';
import IconMeituan from '~icons/my-soft-svg/meituan';
import IconRedPacket from '~icons/my-soft-svg/redPacket';
import IconTaobao from '~icons/my-soft-svg/taobao';
import IconWeChat from '~icons/my-soft-svg/weChat';
import IconWhiteBar from '~icons/my-soft-svg/whiteBar';
import IconZhifubao from '~icons/my-soft-svg/zhifubao';

import IconXj from '~icons/my-finance-svg/cash';
import IconYhk from '~icons/my-finance-svg/card';
import IconMt from '~icons/my-soft-svg/meituan';
import IconHb from '~icons/my-soft-svg/huabei';
import IconBt from '~icons/my-soft-svg/whiteBar';
import IconHf from '~icons/my-finance-svg/telCharge';
import IconRqf from '~icons/my-finance-svg/gasCharge';
import IconSf from '~icons/my-finance-svg/waterCharge';
import IconDf from '~icons/my-finance-svg/electricCharge';

// 创建图标组件映射表;
export const iconComponentMap: Record<string, Component> = {
	// 菜单图标
	'menu-home': IconHome,
	'menu-accountRecordInfo': IconAccountRecordInfo,
	'menu-dict': IconDict,
	'menu-finance': IconFinance,
	'menu-financeAnalysis': IconFinanceAnalysis,
	'menu-financeManager': IconFinanceManager,
	'menu-goodsManager': IconGoodsManager,
	'menu-homepage': IconHomepage,
	'menu-order': IconOrder,
	'menu-orderManager': IconOrderManager,
	'menu-product': IconProduct,
	'menu-promotion': IconPromotion,
	'menu-shopFinance': IconShopFinance,
	'menu-shopFinanceAnalysis': IconShopFinanceAnalysis,
	'menu-user': IconUser,
	'menu-userManager': IconUserManager,
	// 软件图标
	'soft-huabei': IconHuabei,
	'soft-jingdong': IconJingdong,
	'soft-meituan': IconMeituan,
	'soft-redPacket': IconRedPacket,
	'soft-taobao': IconTaobao,
	'soft-weChat': IconWeChat,
	'soft-whiteBar': IconWhiteBar,
	'soft-zhifubao': IconZhifubao,

	'finance-xj': IconXj,
	'finance-yhk': IconYhk,
	'finance-zfb': IconZhifubao,
	'finance-wx': IconWeChat,
	'finance-mt': IconMt,
	'finance-hb': IconHb,
	'finance-bt': IconBt,
	'finance-hf': IconHf,
	// 话费衍生渠道图标精确映射（仅作用于获取图标）
	'finance-hfw': IconHf,
	'finance-hfm': IconHf,
	'finance-hfmj': IconHf,
	'finance-rqf': IconRqf,
	'finance-sf': IconSf,
	'finance-df': IconDf,
	// 电费衍生渠道图标精确映射（仅作用于获取图标）
	'finance-dfw': IconDf,
	'finance-dfm': IconDf,
	'finance-jd': IconJingdong,
};

/**
 * 常用菜单 icon 与 route.name 的别名规范映射表
 */
const MENU_ICON_ALIAS: Record<string, Component> = {
	home: IconHome,
	dashboard: IconHome,
	homeDashboard: IconHome,
	user: IconUser,
	userManager: IconUserManager,
	userManagerIcon: IconUserManager,
	org: IconUser,
	orgManager: IconUser,
	orgInfo: IconUser,
	role: IconUser,
	roleInfo: IconUser,
	menuInfo: IconDict,
	finance: IconFinance,
	financeManager: IconFinanceManager,
	financeAnalysis: IconFinanceAnalysis,
	accountRecordInfo: IconAccountRecordInfo,
	selfFinance: IconFinanceManager,
	gift: IconRedPacket,
	giftManager: IconRedPacket,
	giftDashboard: IconFinanceAnalysis,
	giftPerson: IconUser,
	giftEvent: IconDict,
	giftRecord: IconRedPacket,
	giftAnalysis: IconFinanceAnalysis,
	cpnCoupon: IconPromotion,
	cpnCouponManager: IconPromotion,
	promotion: IconPromotion,
	goodsManager: IconGoodsManager,
	product: IconProduct,
	order: IconOrder,
	orderManager: IconOrderManager,
	dict: IconDict,
	dictInfo: IconDict,
	system: IconDict,
	message: IconHomepage,
	messageManager: IconHomepage,
	shopFinance: IconShopFinance,
	shopFinanceAnalysis: IconShopFinanceAnalysis,
	prepaidCardInfoT: IconAccountRecordInfo,
	prepaidCardInfo: IconAccountRecordInfo,
	prepaidConsumeRecordT: IconFinanceManager,
	prepaidConsumeRecord: IconFinanceManager,
};

/**
 * 根据菜单项的 icon 或 name/key 智能解析对应的图标组件
 */
export const resolveMenuIcon = (
	iconName?: string,
	menuKeyOrName?: string,
): Component | null => {
	// 1. 若提供了 iconName，先从别名表查找
	if (iconName) {
		const cleanIcon = iconName.trim();
		if (MENU_ICON_ALIAS[cleanIcon]) {
			return MENU_ICON_ALIAS[cleanIcon];
		}
		if (iconComponentMap[cleanIcon]) {
			return iconComponentMap[cleanIcon];
		}
		if (iconComponentMap[`menu-${cleanIcon}`]) {
			return iconComponentMap[`menu-${cleanIcon}`];
		}
		if (iconComponentMap[`soft-${cleanIcon}`]) {
			return iconComponentMap[`soft-${cleanIcon}`];
		}
		if (iconComponentMap[`finance-${cleanIcon}`]) {
			return iconComponentMap[`finance-${cleanIcon}`];
		}
	}

	// 2. 尝试从 menuKeyOrName 查找
	if (menuKeyOrName) {
		const cleanKey = menuKeyOrName.trim();
		if (MENU_ICON_ALIAS[cleanKey]) {
			return MENU_ICON_ALIAS[cleanKey];
		}
		if (iconComponentMap[cleanKey]) {
			return iconComponentMap[cleanKey];
		}
		if (iconComponentMap[`menu-${cleanKey}`]) {
			return iconComponentMap[`menu-${cleanKey}`];
		}
	}

	return null;
};
