import { defineStore } from "pinia";
import { ref, computed } from "vue";
import {
  PLC_CONTROLLERS,
  IP_DEVICES,
  PLC_ALARMS,
} from "@/data";
import type {
  PLCTag,
  SubDevice,
  PLCController,
  IPDevice,
  AlarmData,
} from "@/data";

export type { PLCTag, SubDevice, PLCController, IPDevice, AlarmData };

const STORAGE_KEY_PLC = "plc_controllers";
const STORAGE_KEY_IP = "plc_ip_devices";
const STORAGE_KEY_ALARMS = "plc_alarms";

function loadFromLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallback;
}

function saveToLocal(key: string, data: any) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

function updateTags(tags: PLCTag[]): PLCTag[] {
  return tags.map((tag) => {
    if (tag.dataType === "BOOL") {
      return { ...tag, timestamp: Date.now() };
    }
    if (tag.dataType === "INT") {
      const delta = Math.floor(Math.random() * 100 - 50);
      return {
        ...tag,
        value: Math.max(0, (tag.value as number) + delta),
        timestamp: Date.now(),
      };
    }
    if (tag.dataType === "REAL") {
      const delta = +(Math.random() * 10 - 5).toFixed(2);
      return {
        ...tag,
        value: Math.max(0, +((tag.value as number) + delta).toFixed(2)),
        timestamp: Date.now(),
      };
    }
    return { ...tag, timestamp: Date.now() };
  });
}

export const useDeviceStore = defineStore("device", () => {
  const plcList = ref<PLCController[]>([]);
  const ipList = ref<IPDevice[]>([]);
  const alarms = ref<AlarmData[]>([]);
  const wsConnected = ref(false);
  const updateTimer = ref<number | null>(null);

  const allDevices = computed(() => {
    const result: any[] = [];
    plcList.value.forEach((plc) => {
      plc.subDevices.forEach((sub) => {
        result.push({
          ...sub,
          parentPlcId: plc.id,
          parentPlcName: plc.name,
          parentPlcIp: plc.ip,
          connectType: "io",
        });
      });
    });
    ipList.value.forEach((dev) => {
      result.push({
        ...dev,
        parentPlcId: null,
        parentPlcName: null,
        parentPlcIp: null,
        connectType: "ip",
      });
    });
    return result;
  });

  const runningCount = computed(() => {
    let count = 0;
    plcList.value.forEach((p) => {
      if (p.status === "running") count++;
      p.subDevices.forEach((s) => { if (s.status === "running") count++; });
    });
    ipList.value.forEach((d) => { if (d.status === "running") count++; });
    return count;
  });

  const stoppedCount = computed(() => {
    let count = 0;
    plcList.value.forEach((p) => {
      if (p.status === "stopped") count++;
      p.subDevices.forEach((s) => { if (s.status === "stopped") count++; });
    });
    ipList.value.forEach((d) => { if (d.status === "stopped") count++; });
    return count;
  });

  const faultCount = computed(() => {
    let count = 0;
    plcList.value.forEach((p) => {
      if (p.status === "fault") count++;
      p.subDevices.forEach((s) => { if (s.status === "fault") count++; });
    });
    ipList.value.forEach((d) => { if (d.status === "fault") count++; });
    return count;
  });

  const plcCount = computed(() => plcList.value.length);
  const ipDeviceCount = computed(() => ipList.value.length);
  const subDeviceCount = computed(() =>
    plcList.value.reduce((sum, p) => sum + p.subDevices.length, 0)
  );

  function initDevices() {
    plcList.value = loadFromLocal<PLCController[]>(STORAGE_KEY_PLC, JSON.parse(JSON.stringify(PLC_CONTROLLERS)));
    ipList.value = loadFromLocal<IPDevice[]>(STORAGE_KEY_IP, JSON.parse(JSON.stringify(IP_DEVICES)));
    alarms.value = loadFromLocal<AlarmData[]>(STORAGE_KEY_ALARMS, [...PLC_ALARMS]);
  }

  function startSimulation() {
    wsConnected.value = true;
    updateTimer.value = window.setInterval(() => {
      plcList.value.forEach((plc) => {
        plc.lastUpdate = Date.now();
        plc.subDevices.forEach((sub) => {
          sub.tags = updateTags(sub.tags);
        });
      });
      ipList.value.forEach((dev) => {
        dev.lastUpdate = Date.now();
        dev.tags = updateTags(dev.tags);
      });
      saveToLocal(STORAGE_KEY_PLC, plcList.value);
      saveToLocal(STORAGE_KEY_IP, ipList.value);
    }, 1000);
  }

  function stopSimulation() {
    wsConnected.value = false;
    if (updateTimer.value !== null) {
      clearInterval(updateTimer.value);
      updateTimer.value = null;
    }
  }

  function confirmAlarm(alarmId: string) {
    const alarm = alarms.value.find((a) => a.id === alarmId);
    if (alarm) {
      alarm.confirmed = true;
      saveToLocal(STORAGE_KEY_ALARMS, alarms.value);
    }
  }

  function confirmAllAlarms() {
    alarms.value.forEach((a) => { a.confirmed = true; });
    saveToLocal(STORAGE_KEY_ALARMS, alarms.value);
  }

  return {
    plcList,
    ipList,
    alarms,
    wsConnected,
    allDevices,
    runningCount,
    stoppedCount,
    faultCount,
    plcCount,
    ipDeviceCount,
    subDeviceCount,
    initDevices,
    startSimulation,
    stopSimulation,
    confirmAlarm,
    confirmAllAlarms,
  };
});
