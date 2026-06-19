<template>
  <div class="area-dashboard">
    <!-- 总体统计 -->
    <div class="stats-overview">
      <h3 class="section-title">生产区域总览</h3>
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-label">区域总数</div>
          <div class="stat-value text-cyan-400">{{ summaries.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">正常运行</div>
          <div class="stat-value text-green-400">{{ normalCount }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">异常区域</div>
          <div class="stat-value text-red-400">{{ abnormalCount }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">运行设备</div>
          <div class="stat-value text-emerald-400">{{ runningDevices }}/{{ summaries.length }}</div>
        </div>
      </div>
    </div>

    <!-- 区域汇总卡片 -->
    <div class="areas-section">
      <h3 class="section-title">区域数据对比</h3>
      <div class="area-cards-grid">
        <div
          v-for="area in summaries"
          :key="area.areaId"
          class="area-card"
          :class="{ 'area-card-abnormal': area.isAbnormal }"
        >
          <div class="area-card-header">
            <div class="area-title-group">
              <span class="area-name">{{ area.areaName }}</span>
              <el-tag
                v-if="area.isAbnormal"
                type="danger"
                size="small"
                effect="dark"
                class="abnormal-tag"
              >
                <el-icon><WarningFilled /></el-icon>
                异常
              </el-tag>
              <el-tag v-else type="success" size="small" effect="dark">正常</el-tag>
            </div>
            <div class="area-desc">{{ area.description }}</div>
          </div>

          <div class="area-metrics">
            <div
              class="metric-item"
              :class="{ 'metric-abnormal': area.abnormalFields.includes('temperature') || area.abnormalFields.includes('temperatureQuality') }"
            >
              <div class="metric-header">
                <el-icon class="metric-icon"><Sunny /></el-icon>
                <span class="metric-label">温度</span>
                <span class="quality-dot" :class="getQualityClass(area.temperatureQuality)"></span>
              </div>
              <div class="metric-value" :class="getTempClass(area.temperature)">
                {{ area.temperature.toFixed(1) }}
                <span class="metric-unit">°C</span>
              </div>
              <el-progress
                :percentage="Math.min((area.temperature / tempMax) * 100, 100)"
                :color="getTempColor(area.temperature)"
                :stroke-width="4"
              />
            </div>

            <div
              class="metric-item"
              :class="{ 'metric-abnormal': area.abnormalFields.includes('pressure') || area.abnormalFields.includes('pressureQuality') }"
            >
              <div class="metric-header">
                <el-icon class="metric-icon"><Odometer /></el-icon>
                <span class="metric-label">压力</span>
                <span class="quality-dot" :class="getQualityClass(area.pressureQuality)"></span>
              </div>
              <div class="metric-value" :class="getPressureClass(area.pressure)">
                {{ area.pressure.toFixed(2) }}
                <span class="metric-unit">MPa</span>
              </div>
              <el-progress
                :percentage="Math.min((area.pressure / pressureMax) * 100, 100)"
                :color="getPressureColor(area.pressure)"
                :stroke-width="4"
              />
            </div>

            <div
              class="metric-item"
              :class="{ 'metric-abnormal': area.abnormalFields.includes('flow') || area.abnormalFields.includes('flowQuality') }"
            >
              <div class="metric-header">
                <el-icon class="metric-icon"><DataLine /></el-icon>
                <span class="metric-label">流量</span>
                <span class="quality-dot" :class="getQualityClass(area.flowQuality)"></span>
              </div>
              <div class="metric-value" :class="getFlowClass(area.flow)">
                {{ area.flow.toFixed(1) }}
                <span class="metric-unit">L/min</span>
              </div>
              <el-progress
                :percentage="Math.min((area.flow / flowMax) * 100, 100)"
                :color="getFlowColor(area.flow)"
                :stroke-width="4"
              />
            </div>

            <div
              class="metric-item"
              :class="{ 'metric-abnormal': area.abnormalFields.includes('deviceStatus') || area.abnormalFields.includes('deviceQuality') }"
            >
              <div class="metric-header">
                <el-icon class="metric-icon"><Monitor /></el-icon>
                <span class="metric-label">设备状态</span>
                <span class="quality-dot" :class="getQualityClass(area.deviceQuality)"></span>
              </div>
              <div class="metric-value" :class="area.deviceStatus ? 'text-green-400' : 'text-red-400'">
                {{ area.deviceStatus ? '运行' : '停机' }}
              </div>
              <div class="device-indicator">
                <el-icon :size="24" :class="area.deviceStatus ? 'text-green-400' : 'text-red-400'">
                  <CircleCheckFilled v-if="area.deviceStatus" />
                  <CircleCloseFilled v-else />
                </el-icon>
              </div>
            </div>
          </div>

          <div v-if="area.isAbnormal" class="abnormal-detail">
            <div class="abnormal-title">异常项:</div>
            <div class="abnormal-tags">
              <el-tag
                v-for="field in getAbnormalLabels(area.abnormalFields)"
                :key="field"
                type="danger"
                size="small"
              >
                {{ field }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 对比图表 -->
    <div class="charts-section">
      <h3 class="section-title">多区域参数对比</h3>
      <div class="charts-grid">
        <div class="chart-card">
          <v-chart :option="tempBarOption" autoresize class="chart" />
        </div>
        <div class="chart-card">
          <v-chart :option="pressureBarOption" autoresize class="chart" />
        </div>
        <div class="chart-card">
          <v-chart :option="flowBarOption" autoresize class="chart" />
        </div>
      </div>
    </div>

    <!-- 雷达图综合对比 -->
    <div class="radar-section">
      <h3 class="section-title">区域综合运行状态对比</h3>
      <div class="radar-card">
        <v-chart :option="radarOption" autoresize class="radar-chart" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, RadarChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  RadarComponent
} from 'echarts/components'
import {
  WarningFilled,
  Sunny,
  Odometer,
  DataLine,
  Monitor,
  CircleCheckFilled,
  CircleCloseFilled
} from '@element-plus/icons-vue'
import { useOpcuaStore } from '../store/opcua'
import type { AreaSummary } from '../types'

use([
  CanvasRenderer,
  BarChart,
  RadarChart,
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  RadarComponent
])

const store = useOpcuaStore()

const tick = ref(0)
watch(
  () => store.realTimeData.size,
  () => {
    tick.value++
  }
)

const summaries = computed<AreaSummary[]>(() => {
  tick.value
  return store.getAreaSummaries()
})

const tempMin = computed(() => store.thresholdConfig.tempMin)
const tempMax = computed(() => store.thresholdConfig.tempMax)
const pressureMin = computed(() => store.thresholdConfig.pressureMin)
const pressureMax = computed(() => store.thresholdConfig.pressureMax)
const flowMin = computed(() => store.thresholdConfig.flowMin)
const flowMax = computed(() => store.thresholdConfig.flowMax)

const normalCount = computed(() => summaries.value.filter(s => !s.isAbnormal).length)
const abnormalCount = computed(() => summaries.value.filter(s => s.isAbnormal).length)
const runningDevices = computed(() => summaries.value.filter(s => s.deviceStatus).length)

function getQualityClass(quality: string): string {
  return quality === 'Good' ? 'quality-good' : quality === 'Bad' ? 'quality-bad' : 'quality-uncertain'
}

function getTempClass(val: number) {
  if (val > tempMax.value || val < tempMin.value) return 'text-red-400'
  if (val > tempMax.value - 2 || val < tempMin.value + 2) return 'text-yellow-400'
  return 'text-green-400'
}

function getTempColor(val: number) {
  if (val > tempMax.value || val < tempMin.value) return '#f56c6c'
  if (val > tempMax.value - 2 || val < tempMin.value + 2) return '#e6a23c'
  return '#67c23a'
}

function getPressureClass(val: number) {
  if (val > pressureMax.value || val < pressureMin.value) return 'text-red-400'
  if (val > pressureMax.value - 0.5 || val < pressureMin.value + 0.3) return 'text-yellow-400'
  return 'text-cyan-400'
}

function getPressureColor(val: number) {
  if (val > pressureMax.value || val < pressureMin.value) return '#f56c6c'
  if (val > pressureMax.value - 0.5 || val < pressureMin.value + 0.3) return '#e6a23c'
  return '#06b6d4'
}

function getFlowClass(val: number) {
  if (val > flowMax.value || val < flowMin.value) return 'text-red-400'
  if (val > flowMax.value - 20 || val < flowMin.value + 15) return 'text-yellow-400'
  return 'text-blue-400'
}

function getFlowColor(val: number) {
  if (val > flowMax.value || val < flowMin.value) return '#f56c6c'
  if (val > flowMax.value - 20 || val < flowMin.value + 15) return '#e6a23c'
  return '#60a5fa'
}

function getAbnormalLabels(fields: string[]): string[] {
  const map: Record<string, string> = {
    temperature: '温度异常',
    pressure: '压力异常',
    flow: '流量异常',
    deviceStatus: '设备停机',
    temperatureQuality: '温度传感器故障',
    pressureQuality: '压力传感器故障',
    flowQuality: '流量传感器故障',
    deviceQuality: '设备状态异常'
  }
  return fields.map(f => map[f] || f)
}

const areaColors = ['#06b6d4', '#67c23a', '#f59e0b', '#a78bfa']

function buildBarChartOption(title: string, unit: string, valueKey: keyof AreaSummary, colorIdx: number) {
  const areas = summaries.value.map(s => s.areaName.replace('PLC_', ''))
  const values = summaries.value.map(s => s[valueKey] as number)
  const colors = summaries.value.map((s, i) => {
    if (s.abnormalFields.includes(valueKey as string)) return '#ef4444'
    return areaColors[i % areaColors.length]
  })

  return {
    title: {
      text: title,
      textStyle: { color: '#e0e0e0', fontSize: 14 },
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const p = params[0]
        return `${p.name}<br/>${title}: ${p.value} ${unit}`
      }
    },
    grid: { left: 50, right: 20, top: 50, bottom: 40 },
    xAxis: {
      type: 'category',
      data: areas,
      axisLabel: { color: '#999', fontSize: 11 },
      axisLine: { lineStyle: { color: '#444' } }
    },
    yAxis: {
      type: 'value',
      name: unit,
      nameTextStyle: { color: '#666' },
      axisLabel: { color: '#999' },
      splitLine: { lineStyle: { color: '#333' } }
    },
    series: [{
      type: 'bar',
      data: values.map((v, i) => ({
        value: v,
        itemStyle: { color: colors[i], borderRadius: [4, 4, 0, 0] }
      })),
      barWidth: '50%',
      label: {
        show: true,
        position: 'top',
        color: '#ccc',
        fontSize: 11,
        formatter: `{c} ${unit}`
      }
    }]
  }
}

const tempBarOption = computed(() => buildBarChartOption('温度对比', '°C', 'temperature', 0))
const pressureBarOption = computed(() => buildBarChartOption('压力对比', 'MPa', 'pressure', 1))
const flowBarOption = computed(() => buildBarChartOption('流量对比', 'L/min', 'flow', 2))

const radarOption = computed(() => {
  const areaNames = summaries.value.map(s => s.areaName.replace('PLC_', ''))
  return {
    tooltip: {},
    legend: {
      data: areaNames,
      textStyle: { color: '#ccc' },
      top: 10
    },
    radar: {
      indicator: [
        { name: '温度评分', max: 100 },
        { name: '压力评分', max: 100 },
        { name: '流量评分', max: 100 },
        { name: '设备运行', max: 100 },
        { name: '数据质量', max: 100 }
      ],
      radius: '60%',
      axisName: { color: '#999' },
      splitLine: { lineStyle: { color: '#333' } },
      splitArea: { areaStyle: { color: ['rgba(30,41,59,0.3)', 'rgba(30,41,59,0.6)'] } },
      axisLine: { lineStyle: { color: '#444' } }
    },
    series: [{
      type: 'radar',
      data: summaries.value.map((area, idx) => ({
        value: [
          calcScore(area.temperature, tempMin.value, tempMax.value),
          calcScore(area.pressure, pressureMin.value, pressureMax.value),
          calcScore(area.flow, flowMin.value, flowMax.value),
          area.deviceStatus ? 100 : 0,
          calcQualityScore(area)
        ],
        name: areaNames[idx],
        lineStyle: { color: areaColors[idx % areaColors.length], width: 2 },
        areaStyle: { color: areaColors[idx % areaColors.length] + '30' },
        itemStyle: { color: areaColors[idx % areaColors.length] }
      }))
    }]
  }
})

function calcScore(val: number, min: number, max: number): number {
  const mid = (min + max) / 2
  const range = max - min
  const dist = Math.abs(val - mid)
  const ratio = Math.min(dist / (range / 2), 1)
  return Math.round((1 - ratio) * 100)
}

function calcQualityScore(area: AreaSummary): number {
  const qualities = [area.temperatureQuality, area.pressureQuality, area.flowQuality, area.deviceQuality]
  let score = 0
  qualities.forEach(q => {
    if (q === 'Good') score += 25
    else if (q === 'Uncertain') score += 10
  })
  return score
}
</script>

<style scoped>
.area-dashboard {
  height: 100%;
  overflow-y: auto;
  padding: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #22d3ee;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #06b6d4;
}

.stats-overview {
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.stat-card {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 8px;
  padding: 16px;
  text-align: center;
}

.stat-label {
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
}

.areas-section {
  margin-bottom: 20px;
}

.area-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.area-card {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.area-card-abnormal {
  border: 1px solid rgba(239, 68, 68, 0.6);
  background: rgba(239, 68, 68, 0.06);
  box-shadow: 0 0 12px rgba(239, 68, 68, 0.15);
}

.area-card-header {
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(71, 85, 105, 0.3);
}

.area-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.area-name {
  font-size: 16px;
  font-weight: bold;
  color: #e2e8f0;
}

.abnormal-tag {
  animation: blink 1.5s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.area-desc {
  font-size: 12px;
  color: #64748b;
}

.area-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.metric-item {
  background: rgba(15, 23, 42, 0.6);
  border-radius: 6px;
  padding: 10px;
  border: 1px solid transparent;
  transition: all 0.3s ease;
}

.metric-abnormal {
  border-color: rgba(239, 68, 68, 0.5);
  background: rgba(239, 68, 68, 0.08);
}

.metric-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.metric-icon {
  color: #64748b;
  font-size: 14px;
}

.metric-label {
  font-size: 12px;
  color: #94a3b8;
}

.quality-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
  margin-left: auto;
}

.quality-good { background: #67c23a; }
.quality-bad { background: #f56c6c; }
.quality-uncertain { background: #e6a23c; }

.metric-value {
  font-size: 22px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
  margin-bottom: 6px;
}

.metric-unit {
  font-size: 12px;
  color: #64748b;
  font-weight: normal;
}

.device-indicator {
  display: flex;
  justify-content: center;
  padding: 4px 0;
}

.abnormal-detail {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed rgba(239, 68, 68, 0.3);
}

.abnormal-title {
  font-size: 12px;
  color: #f87171;
  margin-bottom: 6px;
}

.abnormal-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.charts-section {
  margin-bottom: 20px;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.chart-card {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 8px;
  padding: 12px;
}

.chart {
  height: 240px;
  width: 100%;
}

.radar-section {
  margin-bottom: 20px;
}

.radar-card {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 8px;
  padding: 12px;
}

.radar-chart {
  height: 360px;
  width: 100%;
}

@media (max-width: 1400px) {
  .area-cards-grid { grid-template-columns: 1fr; }
  .charts-grid { grid-template-columns: 1fr; }
}

@media (max-width: 900px) {
  .stats-cards { grid-template-columns: repeat(2, 1fr); }
  .area-metrics { grid-template-columns: 1fr; }
}
</style>
