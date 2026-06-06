import type { HealthData } from '../types';

const HEALTH_STORAGE_KEY = 'rest-health-data';
const LAST_RESET_KEY = 'last-reset';

interface HealthStorageData extends HealthData {
  lastUpdated: string;
}

export class HealthService {
  // 获取健康数据
  static getHealthData(): HealthData {
    const saved = localStorage.getItem(HEALTH_STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved) as HealthStorageData;
      return {
        sleep: data.sleep,
        steps: data.steps,
        water: data.water,
        mindfulness: data.mindfulness
      };
    }
    
    // 默认数据
    return {
      sleep: 7.5,
      steps: 0,
      water: 0,
      mindfulness: 0
    };
  }

  // 保存健康数据
  static saveHealthData(data: HealthData): void {
    const storageData: HealthStorageData = {
      ...data,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(storageData));
  }

  // 记录饮水
  static addWater(amount: number): void {
    const currentData = this.getHealthData();
    currentData.water += amount;
    this.saveHealthData(currentData);
  }

  // 更新睡眠时长
  static updateSleep(hours: number): void {
    const currentData = this.getHealthData();
    currentData.sleep = hours;
    this.saveHealthData(currentData);
  }

  // 记录正念时间
  static addMindfulness(minutes: number): void {
    const currentData = this.getHealthData();
    currentData.mindfulness += minutes;
    this.saveHealthData(currentData);
  }

  // 每日重置
  static resetDailyData(): void {
    const lastReset = localStorage.getItem(LAST_RESET_KEY);
    const today = new Date().toDateString();
    
    if (lastReset !== today) {
      const currentData = this.getHealthData();
      currentData.steps = 0;
      currentData.water = 0;
      currentData.mindfulness = 0;
      this.saveHealthData(currentData);
      localStorage.setItem(LAST_RESET_KEY, today);
    }
  }

  // 手动更新步数
  static updateSteps(steps: number): void {
    const currentData = this.getHealthData();
    currentData.steps = steps;
    this.saveHealthData(currentData);
  }

  // 获取最后更新时间
  static getLastUpdated(): string | null {
    const saved = localStorage.getItem(HEALTH_STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved) as HealthStorageData;
      return data.lastUpdated;
    }
    return null;
  }
}
