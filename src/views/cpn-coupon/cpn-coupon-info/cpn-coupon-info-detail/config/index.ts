import type { Rule } from 'ant-design-vue/es/form/interface';

export const rulesRef: Record<string, Rule[]> = {
	couponName: [
		{
			required: true,
			message: '名称不能为空！',
		},
	],
	totalQuantity: [
		{
			required: true,
			message: '总数量不能为空！',
		},
	],
	endDate: [
		{
			required: true,
			message: '有效期不能为空！',
		},
	],
};
