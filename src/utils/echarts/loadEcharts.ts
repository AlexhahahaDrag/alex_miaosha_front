import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart, HeatmapChart, GraphChart } from 'echarts/charts';
import {
	TitleComponent,
	TooltipComponent,
	GridComponent,
	LegendComponent,
	DatasetComponent,
	TransformComponent,
	CalendarComponent,
	VisualMapComponent,
} from 'echarts/components';
import { LabelLayout, UniversalTransition, LegacyGridContainLabel } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsType } from 'echarts/core';

echarts.use([
	TitleComponent,
	TooltipComponent,
	GridComponent,
	LegendComponent,
	DatasetComponent,
	TransformComponent,
	CalendarComponent,
	VisualMapComponent,
	BarChart,
	LineChart,
	PieChart,
	HeatmapChart,
	GraphChart,
	LabelLayout,
	UniversalTransition,
	LegacyGridContainLabel,
	CanvasRenderer,
]);

export function loadEcharts(): Promise<typeof echarts> {
	return Promise.resolve(echarts);
}

export type { EChartsType };

/** echarts tooltip formatter 回调参数的最小形态（未知字段以 unknown 兜底，与官方 CallbackDataParams 双向兼容） */
export interface ChartFormatterItem {
	name?: string;
	seriesName?: string;
	marker?: string;
	percent?: number;
	value?: unknown;
	axisValue?: unknown;
	data?: unknown;
	dataType?: string;
}

/** tooltip formatter 参数：trigger 为 item 时是单项，为 axis 时是数组 */
export type ChartFormatterParams = ChartFormatterItem | ChartFormatterItem[];
