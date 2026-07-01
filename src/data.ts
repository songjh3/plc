export interface PLCTag {
  name: string;
  address: string;
  dataType: "BOOL" | "INT" | "REAL" | "WORD";
  value: number | boolean;
  quality: "good" | "bad" | "uncertain";
  timestamp: number;
}

export interface SubDevice {
  id: string;
  name: string;
  type: string;
  status: "running" | "stopped" | "fault";
  ioAddress: string;
  tags: PLCTag[];
}

export interface PLCController {
  id: string;
  name: string;
  model: string;
  ip: string;
  protocol: string;
  rack: string;
  slot: string;
  status: "running" | "stopped" | "fault";
  subDevices: SubDevice[];
  lastUpdate: number;
}

export interface IPDevice {
  id: string;
  name: string;
  type: string;
  ip: string;
  port: number;
  protocol: string;
  vendor: string;
  firmware: string;
  status: "running" | "stopped" | "fault";
  tags: PLCTag[];
  lastUpdate: number;
}

export interface AlarmData {
  id: string;
  deviceId: string;
  deviceName: string;
  level: "emergency" | "important" | "normal" | "info";
  message: string;
  timestamp: number;
  confirmed: boolean;
}

const now = Date.now();

// ==================== PLC 控制器 ====================
export const PLC_CONTROLLERS: PLCController[] = [
  {
    id: "PLC001",
    name: "CNC产线-1号PLC",
    model: "西门子 S7-1500",
    ip: "192.168.1.10",
    protocol: "Profinet",
    rack: "0",
    slot: "1",
    status: "running",
    subDevices: [
      {
        id: "SD001", name: "CNC主轴电机", type: "电机",
        status: "running", ioAddress: "Q0.0",
        tags: [
          { name: "Run_Status", address: "DB1.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 1850.3, quality: "good", timestamp: now },
          { name: "Temperature", address: "DB1.DBD6", dataType: "REAL", value: 62.5, quality: "good", timestamp: now },
          { name: "Spindle_Load", address: "DB2.DBD0", dataType: "REAL", value: 68.7, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD002", name: "伺服进给轴X", type: "伺服",
        status: "running", ioAddress: "Q0.1",
        tags: [
          { name: "Run_Status", address: "DB3.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Feed_Rate", address: "DB3.DBD2", dataType: "REAL", value: 2400.0, quality: "good", timestamp: now },
          { name: "Axis_Position", address: "DB3.DBD6", dataType: "REAL", value: 125.6, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD003", name: "液压夹紧系统", type: "液压",
        status: "running", ioAddress: "Q0.2",
        tags: [
          { name: "Pressure", address: "DB4.DBD0", dataType: "REAL", value: 45.2, quality: "good", timestamp: now },
          { name: "Valve_Status", address: "DB4.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD004", name: "冷却液泵", type: "泵",
        status: "running", ioAddress: "Q0.3",
        tags: [
          { name: "Run_Status", address: "DB5.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Flow_Rate", address: "DB5.DBD2", dataType: "REAL", value: 12.5, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD005", name: "工件计数器", type: "传感器",
        status: "running", ioAddress: "I0.0",
        tags: [
          { name: "Counter", address: "DB6.DBD0", dataType: "INT", value: 3280, quality: "good", timestamp: now },
          { name: "Sensor_Input", address: "I0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC002",
    name: "CNC产线-2号PLC",
    model: "西门子 S7-1500",
    ip: "192.168.1.11",
    protocol: "Profinet",
    rack: "0",
    slot: "1",
    status: "running",
    subDevices: [
      {
        id: "SD006", name: "CNC主轴电机", type: "电机",
        status: "running", ioAddress: "Q0.0",
        tags: [
          { name: "Run_Status", address: "DB1.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 2100.6, quality: "good", timestamp: now },
          { name: "Temperature", address: "DB1.DBD6", dataType: "REAL", value: 58.3, quality: "good", timestamp: now },
          { name: "Spindle_Load", address: "DB2.DBD0", dataType: "REAL", value: 72.1, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD007", name: "伺服进给轴Y", type: "伺服",
        status: "running", ioAddress: "Q0.1",
        tags: [
          { name: "Run_Status", address: "DB3.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Feed_Rate", address: "DB3.DBD2", dataType: "REAL", value: 1800.0, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC003",
    name: "注塑产线-1号PLC",
    model: "三菱 FX5U",
    ip: "192.168.1.20",
    protocol: "Modbus TCP",
    rack: "0",
    slot: "0",
    status: "running",
    subDevices: [
      {
        id: "SD008", name: "注射油缸", type: "液压",
        status: "running", ioAddress: "Y0",
        tags: [
          { name: "Injection_Pressure", address: "D100", dataType: "REAL", value: 120.5, quality: "good", timestamp: now },
          { name: "Injection_Speed", address: "D104", dataType: "REAL", value: 85.3, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD009", name: "模具加热器", type: "加热",
        status: "running", ioAddress: "Y1",
        tags: [
          { name: "Mold_Temp", address: "D200", dataType: "REAL", value: 185.3, quality: "good", timestamp: now },
          { name: "Heater_Status", address: "Y1", dataType: "BOOL", value: true, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD010", name: "合模机构", type: "液压",
        status: "running", ioAddress: "Y2",
        tags: [
          { name: "Clamp_Force", address: "D300", dataType: "REAL", value: 78.6, quality: "good", timestamp: now },
          { name: "Position", address: "D304", dataType: "REAL", value: 320.0, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD011", name: "顶出机构", type: "液压",
        status: "running", ioAddress: "Y3",
        tags: [
          { name: "Ejector_Status", address: "Y3", dataType: "BOOL", value: false, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC004",
    name: "注塑产线-2号PLC",
    model: "三菱 FX5U",
    ip: "192.168.1.21",
    protocol: "Modbus TCP",
    rack: "0",
    slot: "0",
    status: "stopped",
    subDevices: [
      {
        id: "SD012", name: "注射油缸", type: "液压",
        status: "stopped", ioAddress: "Y0",
        tags: [
          { name: "Injection_Pressure", address: "D100", dataType: "REAL", value: 0, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD013", name: "模具加热器", type: "加热",
        status: "stopped", ioAddress: "Y1",
        tags: [
          { name: "Mold_Temp", address: "D200", dataType: "REAL", value: 42.1, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC005",
    name: "输送线-1号PLC",
    model: "西门子 S7-1200",
    ip: "192.168.1.30",
    protocol: "Profinet",
    rack: "0",
    slot: "1",
    status: "running",
    subDevices: [
      {
        id: "SD014", name: "传送带电机", type: "电机",
        status: "running", ioAddress: "Q0.0",
        tags: [
          { name: "Run_Status", address: "DB1.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 320.8, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD015", name: "光电传感器组", type: "传感器",
        status: "running", ioAddress: "I0.0",
        tags: [
          { name: "Sensor1", address: "I0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Sensor2", address: "I0.1", dataType: "BOOL", value: false, quality: "good", timestamp: now },
          { name: "Counter", address: "DB2.DBD0", dataType: "INT", value: 8900, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC006",
    name: "输送线-2号PLC",
    model: "西门子 S7-1200",
    ip: "192.168.1.31",
    protocol: "Profinet",
    rack: "0",
    slot: "1",
    status: "running",
    subDevices: [
      {
        id: "SD016", name: "传送带电机", type: "电机",
        status: "running", ioAddress: "Q0.0",
        tags: [
          { name: "Run_Status", address: "DB1.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 295.3, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD017", name: "分拣气缸", type: "气动",
        status: "running", ioAddress: "Q0.1",
        tags: [
          { name: "Cylinder_Status", address: "Q0.1", dataType: "BOOL", value: false, quality: "good", timestamp: now },
          { name: "Position", address: "DB2.DBD0", dataType: "REAL", value: 0, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC007",
    name: "装配工位-1号PLC",
    model: "欧姆龙 NX",
    ip: "192.168.1.40",
    protocol: "EtherNet/IP",
    rack: "0",
    slot: "0",
    status: "stopped",
    subDevices: [
      {
        id: "SD018", name: "拧紧枪", type: "工具",
        status: "stopped", ioAddress: "100.0",
        tags: [
          { name: "Torque", address: "D100", dataType: "REAL", value: 0, quality: "good", timestamp: now },
          { name: "Angle", address: "D104", dataType: "REAL", value: 0, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD019", name: "压装机构", type: "液压",
        status: "stopped", ioAddress: "100.1",
        tags: [
          { name: "Force", address: "D200", dataType: "REAL", value: 0, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC008",
    name: "装配工位-2号PLC",
    model: "欧姆龙 NX",
    ip: "192.168.1.41",
    protocol: "EtherNet/IP",
    rack: "0",
    slot: "0",
    status: "running",
    subDevices: [
      {
        id: "SD020", name: "拧紧枪", type: "工具",
        status: "running", ioAddress: "100.0",
        tags: [
          { name: "Torque", address: "D100", dataType: "REAL", value: 25.3, quality: "good", timestamp: now },
          { name: "Angle", address: "D104", dataType: "REAL", value: 720.0, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD021", name: "搬运机械手", type: "气动",
        status: "running", ioAddress: "100.2",
        tags: [
          { name: "Position_X", address: "D300", dataType: "REAL", value: 150.2, quality: "good", timestamp: now },
          { name: "Position_Y", address: "D304", dataType: "REAL", value: 80.5, quality: "good", timestamp: now },
          { name: "Gripper", address: "100.2", dataType: "BOOL", value: true, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
  {
    id: "PLC009",
    name: "包装线-PLC",
    model: "西门子 S7-1200",
    ip: "192.168.1.50",
    protocol: "Profinet",
    rack: "0",
    slot: "1",
    status: "running",
    subDevices: [
      {
        id: "SD022", name: "封箱机构", type: "气动",
        status: "running", ioAddress: "Q0.0",
        tags: [
          { name: "Seal_Status", address: "Q0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
          { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 580.2, quality: "good", timestamp: now },
        ],
      },
      {
        id: "SD023", name: "称重传感器", type: "传感器",
        status: "running", ioAddress: "I0.0",
        tags: [
          { name: "Weight", address: "DB2.DBD0", dataType: "REAL", value: 2.35, quality: "good", timestamp: now },
          { name: "Counter", address: "DB2.DBD4", dataType: "INT", value: 3800, quality: "good", timestamp: now },
        ],
      },
    ],
    lastUpdate: now,
  },
];

// ==================== 独立 IP 设备 ====================
export const IP_DEVICES: IPDevice[] = [
  {
    id: "ROB001",
    name: "焊接机器人-R01",
    type: "焊接机器人",
    ip: "192.168.2.10",
    port: 44818,
    protocol: "EtherNet/IP",
    vendor: "FANUC",
    firmware: "R-30iB Plus v9.40",
    status: "running",
    tags: [
      { name: "Run_Status", address: "r[0].status", dataType: "BOOL", value: true, quality: "good", timestamp: now },
      { name: "Speed", address: "r[0].speed", dataType: "REAL", value: 1520.4, quality: "good", timestamp: now },
      { name: "Temperature", address: "r[0].temp", dataType: "REAL", value: 38.7, quality: "good", timestamp: now },
      { name: "Axis1_Angle", address: "r[0].J1", dataType: "REAL", value: 45.6, quality: "good", timestamp: now },
      { name: "Axis2_Angle", address: "r[0].J2", dataType: "REAL", value: -30.2, quality: "good", timestamp: now },
      { name: "Axis3_Angle", address: "r[0].J3", dataType: "REAL", value: 92.1, quality: "good", timestamp: now },
      { name: "Weld_Current", address: "r[0].current", dataType: "REAL", value: 185.0, quality: "good", timestamp: now },
      { name: "Weld_Voltage", address: "r[0].voltage", dataType: "REAL", value: 28.5, quality: "good", timestamp: now },
      { name: "Robot_Error", address: "r[0].alarm", dataType: "WORD", value: 0, quality: "good", timestamp: now },
      { name: "Cycle_Count", address: "r[0].count", dataType: "INT", value: 5200, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
  {
    id: "ROB002",
    name: "焊接机器人-R02",
    type: "焊接机器人",
    ip: "192.168.2.11",
    port: 44818,
    protocol: "EtherNet/IP",
    vendor: "FANUC",
    firmware: "R-30iB Plus v9.40",
    status: "fault",
    tags: [
      { name: "Run_Status", address: "r[0].status", dataType: "BOOL", value: false, quality: "bad", timestamp: now },
      { name: "Speed", address: "r[0].speed", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Temperature", address: "r[0].temp", dataType: "REAL", value: 92.1, quality: "good", timestamp: now },
      { name: "Axis1_Angle", address: "r[0].J1", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Axis2_Angle", address: "r[0].J2", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Axis3_Angle", address: "r[0].J3", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Weld_Current", address: "r[0].current", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Weld_Voltage", address: "r[0].voltage", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Robot_Error", address: "r[0].alarm", dataType: "WORD", value: 103, quality: "good", timestamp: now },
      { name: "Cycle_Count", address: "r[0].count", dataType: "INT", value: 2100, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
  {
    id: "VIS001",
    name: "视觉检测系统-01",
    type: "视觉系统",
    ip: "192.168.2.20",
    port: 5000,
    protocol: "OPC UA",
    vendor: "Cognex",
    firmware: "In-Sight 9000 v4.10",
    status: "running",
    tags: [
      { name: "Run_Status", address: "ns=2;s=Vision.Status", dataType: "BOOL", value: true, quality: "good", timestamp: now },
      { name: "Inspect_Result", address: "ns=2;s=Vision.Result", dataType: "BOOL", value: true, quality: "good", timestamp: now },
      { name: "NG_Count", address: "ns=2;s=Vision.NGCount", dataType: "INT", value: 12, quality: "good", timestamp: now },
      { name: "OK_Count", address: "ns=2;s=Vision.OKCount", dataType: "INT", value: 6188, quality: "good", timestamp: now },
      { name: "Camera_Exposure", address: "ns=2;s=Vision.Exposure", dataType: "REAL", value: 15.2, quality: "good", timestamp: now },
      { name: "Match_Score", address: "ns=2;s=Vision.Score", dataType: "REAL", value: 96.8, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
  {
    id: "AGV001",
    name: "AGV小车-01",
    type: "AGV",
    ip: "192.168.2.30",
    port: 502,
    protocol: "Modbus TCP",
    vendor: "新松",
    firmware: "SG-AGV v3.2",
    status: "running",
    tags: [
      { name: "Run_Status", address: "HR0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
      { name: "Battery_Level", address: "HR1", dataType: "REAL", value: 78.5, quality: "good", timestamp: now },
      { name: "Speed", address: "HR2", dataType: "REAL", value: 1.2, quality: "good", timestamp: now },
      { name: "Position_X", address: "HR10", dataType: "REAL", value: 15.3, quality: "good", timestamp: now },
      { name: "Position_Y", address: "HR14", dataType: "REAL", value: 8.7, quality: "good", timestamp: now },
      { name: "Mission_Status", address: "HR20", dataType: "INT", value: 1, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
  {
    id: "AGV002",
    name: "AGV小车-02",
    type: "AGV",
    ip: "192.168.2.31",
    port: 502,
    protocol: "Modbus TCP",
    vendor: "新松",
    firmware: "SG-AGV v3.2",
    status: "stopped",
    tags: [
      { name: "Run_Status", address: "HR0", dataType: "BOOL", value: false, quality: "good", timestamp: now },
      { name: "Battery_Level", address: "HR1", dataType: "REAL", value: 25.0, quality: "good", timestamp: now },
      { name: "Speed", address: "HR2", dataType: "REAL", value: 0, quality: "good", timestamp: now },
      { name: "Position_X", address: "HR10", dataType: "REAL", value: 3.1, quality: "good", timestamp: now },
      { name: "Position_Y", address: "HR14", dataType: "REAL", value: 12.4, quality: "good", timestamp: now },
      { name: "Mission_Status", address: "HR20", dataType: "INT", value: 0, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
  {
    id: "SCARA001",
    name: "SCARA分拣机械手",
    type: "SCARA机械手",
    ip: "192.168.2.40",
    port: 102,
    protocol: "S7 Protocol",
    vendor: "爱普生",
    firmware: "LS-B series v2.60",
    status: "running",
    tags: [
      { name: "Run_Status", address: "DB1.DBX0.0", dataType: "BOOL", value: true, quality: "good", timestamp: now },
      { name: "Speed", address: "DB1.DBD2", dataType: "REAL", value: 750.0, quality: "good", timestamp: now },
      { name: "Axis1_Angle", address: "DB1.DBD10", dataType: "REAL", value: 45.2, quality: "good", timestamp: now },
      { name: "Axis2_Angle", address: "DB1.DBD14", dataType: "REAL", value: -60.8, quality: "good", timestamp: now },
      { name: "Z_Axis_Height", address: "DB1.DBD18", dataType: "REAL", value: 12.5, quality: "good", timestamp: now },
      { name: "Pick_Count", address: "DB1.DBD22", dataType: "INT", value: 4520, quality: "good", timestamp: now },
      { name: "Error_Code", address: "DB1.DBW26", dataType: "WORD", value: 0, quality: "good", timestamp: now },
    ],
    lastUpdate: now,
  },
];

// ==================== 报警数据 ====================
export const PLC_ALARMS: AlarmData[] = [
  { id: "ALM0001", deviceId: "ROB002", deviceName: "焊接机器人-R02", level: "emergency", message: "伺服驱动器过热保护", timestamp: now - 3600000, confirmed: false },
  { id: "ALM0002", deviceId: "ROB001", deviceName: "焊接机器人-R01", level: "important", message: "焊接电流波动", timestamp: now - 7200000, confirmed: false },
  { id: "ALM0003", deviceId: "PLC001", deviceName: "CNC产线-1号PLC", level: "normal", message: "主轴负载偏高", timestamp: now - 10800000, confirmed: true },
  { id: "ALM0004", deviceId: "PLC003", deviceName: "注塑产线-1号PLC", level: "info", message: "模具温度接近上限", timestamp: now - 14400000, confirmed: true },
  { id: "ALM0005", deviceId: "ROB002", deviceName: "焊接机器人-R02", level: "emergency", message: "急停按钮触发", timestamp: now - 18000000, confirmed: false },
  { id: "ALM0006", deviceId: "PLC002", deviceName: "CNC产线-2号PLC", level: "important", message: "伺服进给轴过载", timestamp: now - 21600000, confirmed: false },
  { id: "ALM0007", deviceId: "PLC005", deviceName: "输送线-1号PLC", level: "normal", message: "光电传感器信号异常", timestamp: now - 25200000, confirmed: true },
  { id: "ALM0008", deviceId: "VIS001", deviceName: "视觉检测系统-01", level: "info", message: "相机曝光时间调整", timestamp: now - 28800000, confirmed: true },
  { id: "ALM0009", deviceId: "ROB001", deviceName: "焊接机器人-R01", level: "emergency", message: "碰撞检测报警", timestamp: now - 32400000, confirmed: false },
  { id: "ALM0010", deviceId: "PLC003", deviceName: "注塑产线-1号PLC", level: "important", message: "注射压力超限", timestamp: now - 36000000, confirmed: false },
  { id: "ALM0011", deviceId: "PLC008", deviceName: "装配工位-2号PLC", level: "normal", message: "拧紧扭矩偏差", timestamp: now - 39600000, confirmed: true },
  { id: "ALM0012", deviceId: "PLC001", deviceName: "CNC产线-1号PLC", level: "info", message: "冷却液流量偏低", timestamp: now - 43200000, confirmed: true },
  { id: "ALM0013", deviceId: "PLC006", deviceName: "输送线-2号PLC", level: "important", message: "分拣气缸超时", timestamp: now - 46800000, confirmed: false },
  { id: "ALM0014", deviceId: "ROB002", deviceName: "焊接机器人-R02", level: "emergency", message: "示教器通信中断", timestamp: now - 50400000, confirmed: true },
  { id: "ALM0015", deviceId: "AGV001", deviceName: "AGV小车-01", level: "normal", message: "路径规划重新计算", timestamp: now - 54000000, confirmed: true },
  { id: "ALM0016", deviceId: "PLC004", deviceName: "注塑产线-2号PLC", level: "info", message: "计划停机维护", timestamp: now - 57600000, confirmed: true },
  { id: "ALM0017", deviceId: "PLC009", deviceName: "包装线-PLC", level: "important", message: "称重传感器偏差", timestamp: now - 61200000, confirmed: false },
  { id: "ALM0018", deviceId: "SCARA001", deviceName: "SCARA分拣机械手", level: "normal", message: "拾取失败重试", timestamp: now - 64800000, confirmed: true },
  { id: "ALM0019", deviceId: "PLC005", deviceName: "输送线-1号PLC", level: "info", message: "传送带速度波动", timestamp: now - 68400000, confirmed: true },
  { id: "ALM0020", deviceId: "AGV002", deviceName: "AGV小车-02", level: "emergency", message: "电量过低自动停车", timestamp: now - 72000000, confirmed: false },
];
