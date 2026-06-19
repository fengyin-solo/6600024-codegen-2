import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { OPCUANode, DataValue, AlarmEvent, SubscriptionConfig, AreaSummary, ThresholdConfig } from '../types'

export const useOpcuaStore = defineStore('opcua', () => {
  // 状态
  const nodeTree = ref<OPCUANode[]>([])
  const selectedNode = ref<OPCUANode | null>(null)
  const subscriptions = ref<Map<string, SubscriptionConfig>>(new Map())
  const alarms = ref<AlarmEvent[]>([])
  const realTimeData = ref<Map<string, DataValue>>(new Map())
  const isConnected = ref(false)
  const dataHistory = ref<Map<string, Array<{ timestamp: number; value: number }>>>(new Map())

  const thresholdConfig = ref<ThresholdConfig>({
    tempMin: 18,
    tempMax: 28,
    pressureMin: 2.0,
    pressureMax: 4.0,
    flowMin: 80,
    flowMax: 250
  })

  // 初始化模拟节点树
  function initNodeTree() {
    nodeTree.value = [
      {
        id: 'server',
        name: 'Server',
        nodeId: 'ns=0;i=2253',
        type: 'Object',
        description: 'OPC-UA 服务器根节点',
        children: [
          {
            id: 'objects',
            name: 'Objects',
            nodeId: 'ns=0;i=85',
            type: 'Object',
            description: '对象文件夹',
            children: [
              {
                id: 'plc_area1',
                name: 'PLC_Area1',
                nodeId: 'ns=2;i=1001',
                type: 'Object',
                description: '1号生产区域 - 反应釜车间',
                children: [
                  { id: 'area1_temp', name: 'Temperature_Sensor', nodeId: 'ns=2;i=1002', type: 'Variable', dataType: 'Double', value: 24.5, unit: '°C', quality: 'Good', description: '温度传感器' },
                  { id: 'area1_pressure', name: 'Pressure_Transmitter', nodeId: 'ns=2;i=1003', type: 'Variable', dataType: 'Double', value: 3.2, unit: 'MPa', quality: 'Good', description: '压力变送器' },
                  { id: 'area1_flow', name: 'Flow_Meter', nodeId: 'ns=2;i=1004', type: 'Variable', dataType: 'Double', value: 145.0, unit: 'L/min', quality: 'Good', description: '流量计' },
                  { id: 'area1_device', name: 'Reactor_Status', nodeId: 'ns=2;i=1005', type: 'Variable', dataType: 'Boolean', value: true, quality: 'Good', description: '反应釜运行状态' }
                ]
              },
              {
                id: 'plc_area2',
                name: 'PLC_Area2',
                nodeId: 'ns=2;i=2001',
                type: 'Object',
                description: '2号生产区域 - 换热车间',
                children: [
                  { id: 'area2_temp', name: 'Temperature_Sensor', nodeId: 'ns=2;i=2002', type: 'Variable', dataType: 'Double', value: 29.8, unit: '°C', quality: 'Good', description: '温度传感器' },
                  { id: 'area2_pressure', name: 'Pressure_Transmitter', nodeId: 'ns=2;i=2003', type: 'Variable', dataType: 'Double', value: 3.8, unit: 'MPa', quality: 'Good', description: '压力变送器' },
                  { id: 'area2_flow', name: 'Flow_Meter', nodeId: 'ns=2;i=2004', type: 'Variable', dataType: 'Double', value: 180.5, unit: 'L/min', quality: 'Good', description: '流量计' },
                  { id: 'area2_device', name: 'Exchanger_Status', nodeId: 'ns=2;i=2005', type: 'Variable', dataType: 'Boolean', value: true, quality: 'Good', description: '换热器运行状态' }
                ]
              },
              {
                id: 'plc_area3',
                name: 'PLC_Area3',
                nodeId: 'ns=2;i=3001',
                type: 'Object',
                description: '3号生产区域 - 精馏车间',
                children: [
                  { id: 'area3_temp', name: 'Temperature_Sensor', nodeId: 'ns=2;i=3002', type: 'Variable', dataType: 'Double', value: 26.2, unit: '°C', quality: 'Good', description: '温度传感器' },
                  { id: 'area3_pressure', name: 'Pressure_Transmitter', nodeId: 'ns=2;i=3003', type: 'Variable', dataType: 'Double', value: 4.3, unit: 'MPa', quality: 'Good', description: '压力变送器' },
                  { id: 'area3_flow', name: 'Flow_Meter', nodeId: 'ns=2;i=3004', type: 'Variable', dataType: 'Double', value: 95.0, unit: 'L/min', quality: 'Good', description: '流量计' },
                  { id: 'area3_device', name: 'Tower_Status', nodeId: 'ns=2;i=3005', type: 'Variable', dataType: 'Boolean', value: false, quality: 'Good', description: '精馏塔运行状态' }
                ]
              },
              {
                id: 'plc_area4',
                name: 'PLC_Area4',
                nodeId: 'ns=2;i=4001',
                type: 'Object',
                description: '4号生产区域 - 包装车间',
                children: [
                  { id: 'area4_temp', name: 'Temperature_Sensor', nodeId: 'ns=2;i=4002', type: 'Variable', dataType: 'Double', value: 22.8, unit: '°C', quality: 'Good', description: '温度传感器' },
                  { id: 'area4_pressure', name: 'Pressure_Transmitter', nodeId: 'ns=2;i=4003', type: 'Variable', dataType: 'Double', value: 2.8, unit: 'MPa', quality: 'Good', description: '压力变送器' },
                  { id: 'area4_flow', name: 'Flow_Meter', nodeId: 'ns=2;i=4004', type: 'Variable', dataType: 'Double', value: 210.0, unit: 'L/min', quality: 'Good', description: '流量计' },
                  { id: 'area4_device', name: 'Packer_Status', nodeId: 'ns=2;i=4005', type: 'Variable', dataType: 'Boolean', value: true, quality: 'Good', description: '包装机运行状态' }
                ]
              }
            ]
          }
        ]
      }
    ]
  }

  // 获取节点的基准值范围配置
  function getNodeBaseConfig(nodeId: string): { base: number; range: number; min: number; max: number } | null {
    if (nodeId.endsWith('_temp')) {
      return { base: 25, range: 3, min: 18, max: 35 }
    }
    if (nodeId.endsWith('_pressure')) {
      return { base: 3.5, range: 0.5, min: 2.0, max: 5.0 }
    }
    if (nodeId.endsWith('_flow')) {
      return { base: 160, range: 25, min: 80, max: 250 }
    }
    return null
  }

  // 模拟实时数据更新
  function simulateDataUpdate() {
    const nodes = getAllVariableNodes()
    nodes.forEach(node => {
      const currentValue = realTimeData.value.get(node.id)?.value ?? node.value

      let newValue: number | boolean | string
      if (node.dataType === 'Double') {
        const numVal = typeof currentValue === 'number' ? currentValue : parseFloat(String(currentValue))
        const config = getNodeBaseConfig(node.id)

        if (config) {
          const randomWalk = (Math.random() - 0.5) * config.range * 0.6
          const meanReversion = (config.base - numVal) * 0.05
          newValue = numVal + randomWalk + meanReversion
          newValue = Math.max(config.min, Math.min(config.max, newValue))
          newValue = Math.round(newValue * 100) / 100
        } else {
          const variation = (Math.random() - 0.5) * 2
          newValue = Math.round((numVal + variation) * 100) / 100
        }
      } else if (node.dataType === 'Int32') {
        const numVal = typeof currentValue === 'number' ? currentValue : parseInt(String(currentValue))
        const variation = Math.floor((Math.random() - 0.5) * 10)
        newValue = numVal + variation
      } else if (node.dataType === 'Boolean') {
        if (node.id === 'area3_device') {
          newValue = false
        } else {
          newValue = Math.random() > 0.995 ? !currentValue : currentValue
        }
      } else {
        newValue = currentValue
      }

      const dataValue: DataValue = {
        nodeId: node.nodeId,
        value: newValue,
        quality: Math.random() > 0.98 ? 'Uncertain' : 'Good',
        timestamp: Date.now(),
        sourceTimestamp: Date.now(),
        serverTimestamp: Date.now()
      }

      realTimeData.value.set(node.id, dataValue)
      node.value = newValue
      node.quality = dataValue.quality

      // 记录历史数据
      const history = dataHistory.value.get(node.id) || []
      history.push({ timestamp: Date.now(), value: typeof newValue === 'number' ? newValue : 0 })
      if (history.length > 100) history.shift()
      dataHistory.value.set(node.id, history)

      // 检查报警条件
      checkAlarms(node, newValue)
    })
  }

  // 检查报警
  function checkAlarms(node: OPCUANode, value: number | boolean | string) {
    const { tempMax, pressureMax } = thresholdConfig.value

    if (node.id.endsWith('_temp') && typeof value === 'number' && value > tempMax) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'High',
        message: `${node.description} 温度过高: ${value}°C (阈值: ${tempMax}°C)`,
        value,
        threshold: tempMax
      })
    }
    if (node.id.endsWith('_pressure') && typeof value === 'number' && value > pressureMax) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'Critical',
        message: `${node.description} 压力超限: ${value} MPa (阈值: ${pressureMax} MPa)`,
        value,
        threshold: pressureMax
      })
    }
    if (node.id.endsWith('_device') && typeof value === 'boolean' && !value) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'Medium',
        message: `${node.description} 已停机`,
        value,
        threshold: 0
      })
    }
  }

  // 获取所有生产区域节点
  function getAreaNodes(): OPCUANode[] {
    const areas: OPCUANode[] = []
    function traverse(nodes: OPCUANode[]) {
      nodes.forEach(node => {
        if (node.id.startsWith('plc_area')) {
          areas.push(node)
        }
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(nodeTree.value)
    return areas
  }

  // 获取节点值
  function getNodeValueById(nodeId: string): number | boolean {
    const data = realTimeData.value.get(nodeId)
    if (data) return data.value as number | boolean
    function search(nodes: OPCUANode[]): any {
      for (const node of nodes) {
        if (node.id === nodeId) return node.value
        if (node.children) {
          const found = search(node.children)
          if (found !== undefined) return found
        }
      }
      return undefined
    }
    return search(nodeTree.value) ?? 0
  }

  // 获取节点质量
  function getNodeQualityById(nodeId: string): 'Good' | 'Bad' | 'Uncertain' {
    const data = realTimeData.value.get(nodeId)
    if (data) return data.quality
    function search(nodes: OPCUANode[]): any {
      for (const node of nodes) {
        if (node.id === nodeId) return node.quality
        if (node.children) {
          const found = search(node.children)
          if (found !== undefined) return found
        }
      }
      return undefined
    }
    return search(nodeTree.value) ?? 'Uncertain'
  }

  // 判断区域是否异常
  function checkAreaAbnormal(
    temp: number,
    pressure: number,
    flow: number,
    deviceStatus: boolean,
    tempQ: string,
    pressureQ: string,
    flowQ: string,
    deviceQ: string
  ): { isAbnormal: boolean; abnormalFields: string[] } {
    const abnormalFields: string[] = []
    const { tempMin, tempMax, pressureMin, pressureMax, flowMin, flowMax } = thresholdConfig.value

    if (temp < tempMin || temp > tempMax) abnormalFields.push('temperature')
    if (pressure < pressureMin || pressure > pressureMax) abnormalFields.push('pressure')
    if (flow < flowMin || flow > flowMax) abnormalFields.push('flow')
    if (!deviceStatus) abnormalFields.push('deviceStatus')
    if (tempQ !== 'Good') abnormalFields.push('temperatureQuality')
    if (pressureQ !== 'Good') abnormalFields.push('pressureQuality')
    if (flowQ !== 'Good') abnormalFields.push('flowQuality')
    if (deviceQ !== 'Good') abnormalFields.push('deviceQuality')

    return { isAbnormal: abnormalFields.length > 0, abnormalFields }
  }

  // 获取所有区域汇总数据
  function getAreaSummaries(): AreaSummary[] {
    const areaNodes = getAreaNodes()
    const areaNumMatch = (id: string) => id.match(/plc_area(\d+)/)?.[1]

    return areaNodes.map(areaNode => {
      const num = areaNumMatch(areaNode.id) || '1'
      const temp = getNodeValueById(`area${num}_temp`) as number
      const pressure = getNodeValueById(`area${num}_pressure`) as number
      const flow = getNodeValueById(`area${num}_flow`) as number
      const deviceStatus = getNodeValueById(`area${num}_device`) as boolean
      const temperatureQuality = getNodeQualityById(`area${num}_temp`)
      const pressureQuality = getNodeQualityById(`area${num}_pressure`)
      const flowQuality = getNodeQualityById(`area${num}_flow`)
      const deviceQuality = getNodeQualityById(`area${num}_device`)
      const { isAbnormal, abnormalFields } = checkAreaAbnormal(
        temp, pressure, flow, deviceStatus,
        temperatureQuality, pressureQuality, flowQuality, deviceQuality
      )

      return {
        areaId: areaNode.id,
        areaName: areaNode.name,
        description: areaNode.description || '',
        temperature: temp,
        pressure,
        flow,
        deviceStatus,
        temperatureQuality,
        pressureQuality,
        flowQuality,
        deviceQuality,
        isAbnormal,
        abnormalFields
      }
    })
  }

  // 添加报警（去重：同一节点同一严重程度 10 秒内不重复
  function addAlarm(alarm: Omit<AlarmEvent, 'id' | 'timestamp' | 'acknowledged'>) {
    const now = Date.now()
    const recentAlarm = alarms.value.find(
      a => a.nodeId === alarm.nodeId && a.severity === alarm.severity && now - a.timestamp < 10000
    )
    if (recentAlarm) return

    const newAlarm: AlarmEvent = {
      ...alarm,
      id: `alarm_${now}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      acknowledged: false
    }
    alarms.value.unshift(newAlarm)
    if (alarms.value.length > 50) alarms.value.pop()
  }

  // 获取所有变量节点
  function getAllVariableNodes(): OPCUANode[] {
    const variables: OPCUANode[] = []
    function traverse(nodes: OPCUANode[]) {
      nodes.forEach(node => {
        if (node.type === 'Variable') {
          variables.push(node)
        }
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(nodeTree.value)
    return variables
  }

  // 选择节点
  function selectNode(node: OPCUANode) {
    selectedNode.value = node
  }

  // 添加订阅
  function addSubscription(nodeId: string, config: Partial<SubscriptionConfig> = {}) {
    const subscription: SubscriptionConfig = {
      nodeId,
      publishingInterval: config.publishingInterval || 1000,
      samplingInterval: config.samplingInterval || 500,
      queueSize: config.queueSize || 10,
      discardOldest: config.discardOldest ?? true,
      enabled: true
    }
    subscriptions.value.set(nodeId, subscription)
  }

  // 移除订阅
  function removeSubscription(nodeId: string) {
    subscriptions.value.delete(nodeId)
  }

  // 确认报警
  function acknowledgeAlarm(alarmId: string) {
    const alarm = alarms.value.find(a => a.id === alarmId)
    if (alarm) {
      alarm.acknowledged = true
    }
  }

  // 清空报警
  function clearAlarms() {
    alarms.value = []
  }

  // 连接模拟
  function connect() {
    isConnected.value = true
    initNodeTree()
  }

  // 断开连接
  function disconnect() {
    isConnected.value = false
  }

  // 计算属性
  const activeAlarmsCount = computed(() => alarms.value.filter(a => !a.acknowledged).length)
  const criticalAlarmsCount = computed(() => alarms.value.filter(a => a.severity === 'Critical' && !a.acknowledged).length)

  return {
    // 状态
    nodeTree,
    selectedNode,
    subscriptions,
    alarms,
    realTimeData,
    isConnected,
    dataHistory,
    thresholdConfig,
    // 方法
    initNodeTree,
    simulateDataUpdate,
    selectNode,
    addSubscription,
    removeSubscription,
    acknowledgeAlarm,
    clearAlarms,
    connect,
    disconnect,
    getAllVariableNodes,
    getAreaSummaries,
    getNodeValueById,
    getNodeQualityById,
    getAreaNodes,
    // 计算属性
    activeAlarmsCount,
    criticalAlarmsCount
  }
})
