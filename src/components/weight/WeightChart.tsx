'use client';

import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { WeightRecord } from '@/types';

interface WeightChartProps {
  records: WeightRecord[];
  targetWeight?: number;
}

export default function WeightChart({ records, targetWeight }: WeightChartProps) {
  const option = useMemo(() => {
    const dates = records.map((r) => {
      const [, m, d] = r.date.split('-');
      return `${+m}/${+d}`;
    });
    const weights = records.map((r) => r.weight);

    const series: any[] = [
      {
        name: '体重',
        type: 'line',
        data: weights,
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: '#007AFF', width: 2.5 },
        itemStyle: { color: '#007AFF', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 122, 255, 0.15)' },
              { offset: 1, color: 'rgba(0, 122, 255, 0)' },
            ],
          } as any,
        },
      },
    ];

    if (targetWeight && records.length > 0) {
      series.push({
        name: '目标',
        type: 'line',
        data: Array(dates.length).fill(targetWeight),
        lineStyle: { color: '#FF9500', width: 1.5, type: 'dashed' },
        symbol: 'none',
      });
    }

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderRadius: 8,
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 13 },
        formatter: (params: any) => `${params[0].name}<br/><b style="color:#007AFF">${params[0].value} kg</b>`,
      },
      grid: { top: 15, right: 15, bottom: 25, left: 40 },
      xAxis: {
        type: 'category', data: dates,
        axisLine: { lineStyle: { color: 'rgba(0,0,0,0.08)' } },
        axisLabel: { color: '#8E8E93', fontSize: 11 },
      },
      yAxis: {
        type: 'value', scale: true,
        splitLine: { lineStyle: { color: 'rgba(0,0,0,0.04)' } },
        axisLabel: { color: '#8E8E93', fontSize: 11 },
      },
      series,
    };
  }, [records, targetWeight]);

  if (records.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-[15px]" style={{ color: 'var(--ios-gray)' }}>
        暂无记录
      </div>
    );
  }

  return <ReactECharts option={option} style={{ height: 240 }} />;
}
