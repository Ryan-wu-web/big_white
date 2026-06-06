<template>
  <div class="monitor-settings">
    <div class="settings-header">
      <button class="back-btn" @click="close">←</button>
      <h2 class="settings-title">监测设置</h2>
      <div class="placeholder"></div>
    </div>

    <div class="settings-content">
      <div class="settings-section">
        <h3 class="section-title">监测模式</h3>
        <div class="mode-options">
          <label class="mode-option" :class="{ active: localSettings.mode === 'manual' }">
            <input
              type="radio"
              name="mode"
              value="manual"
              v-model="localSettings.mode"
            />
            <div class="mode-content">
              <div class="mode-icon">👆</div>
              <div class="mode-info">
                <div class="mode-name">手动检测</div>
                <div class="mode-desc">点击按钮手动检测</div>
              </div>
            </div>
          </label>

          <label class="mode-option" :class="{ active: localSettings.mode === 'auto' }">
            <input
              type="radio"
              name="mode"
              value="auto"
              v-model="localSettings.mode"
            />
            <div class="mode-content">
              <div class="mode-icon">🔄</div>
              <div class="mode-info">
                <div class="mode-name">自动检测</div>
                <div class="mode-desc">应用打开时自动检测</div>
              </div>
            </div>
          </label>

          <label class="mode-option" :class="{ active: localSettings.mode === 'focus' }">
            <input
              type="radio"
              name="mode"
              value="focus"
              v-model="localSettings.mode"
            />
            <div class="mode-content">
              <div class="mode-icon">🎯</div>
              <div class="mode-info">
                <div class="mode-name">专注模式</div>
                <div class="mode-desc">后台持续监测</div>
              </div>
            </div>
          </label>
        </div>
      </div>

      <div class="settings-section" v-if="localSettings.mode !== 'manual'">
        <h3 class="section-title">检测间隔</h3>
        <div class="interval-options">
          <button
            v-for="interval in intervalOptions"
            :key="interval.value"
            :class="['interval-btn', { active: localSettings.interval === interval.value }]"
            @click="localSettings.interval = interval.value"
          >
            {{ interval.label }}
          </button>
        </div>
      </div>

      <div class="settings-section" v-if="localSettings.mode !== 'manual'">
        <h3 class="section-title">监测时段</h3>
        <div class="time-range-setting">
          <div class="toggle-row">
            <span class="toggle-label">自定义时段</span>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="localSettings.enableTimeRange"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
          
          <div v-if="localSettings.enableTimeRange" class="time-range-inputs">
            <div class="time-input">
              <label>开始时间</label>
              <input
                type="time"
                v-model="localSettings.timeRangeStart"
              />
            </div>
            <div class="time-separator">至</div>
            <div class="time-input">
              <label>结束时间</label>
              <input
                type="time"
                v-model="localSettings.timeRangeEnd"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="settings-section" v-if="localSettings.mode !== 'manual'">
        <h3 class="section-title">高级选项</h3>
        <div class="advanced-options">
          <div class="toggle-row">
            <span class="toggle-label">检测失败时重试</span>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="localSettings.retryOnFailure"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="toggle-row">
            <span class="toggle-label">静音模式</span>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="localSettings.silentMode"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="toggle-row">
            <span class="toggle-label">仅 WiFi 下检测</span>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="localSettings.wifiOnly"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="settings-section" v-if="localSettings.mode === 'focus'">
        <div class="focus-mode-warning">
          <div class="warning-icon">⚠️</div>
          <div class="warning-content">
            <div class="warning-title">专注模式说明</div>
            <ul class="warning-list">
              <li>将在通知栏显示"情绪监测中"</li>
              <li>每{{ intervalMinutes }}分钟自动检测一次</li>
              <li>在后台持续运行</li>
              <li>可能增加电量消耗</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="settings-actions">
        <button class="save-btn" @click="saveSettings">
          完成
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { MonitorSettings } from '../types'

const emit = defineEmits(['close', 'update'])

const props = defineProps<{
  modelValue: MonitorSettings
}>()

const localSettings = ref<MonitorSettings>({ ...props.modelValue })

watch(() => props.modelValue, (newValue) => {
  localSettings.value = { ...newValue }
}, { immediate: true })

const intervalOptions = [
  { label: '5 分钟', value: 5 * 60 * 1000 },
  { label: '10 分钟', value: 10 * 60 * 1000 },
  { label: '15 分钟', value: 15 * 60 * 1000 }
]

const intervalMinutes = computed(() => localSettings.value.interval / 60000)

const saveSettings = () => {
  emit('update', localSettings.value)
  emit('close')
}

const close = () => {
  emit('close')
}
</script>

<style scoped>
.monitor-settings {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--bg-primary);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  background: var(--module-mood-light);
  padding-top: calc(var(--safe-area-top) + var(--space-4));
}

.back-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: var(--bg-primary);
  border-radius: var(--radius-full);
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.settings-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.placeholder {
  width: 40px;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4);
}

.settings-section {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
  box-shadow: var(--shadow-sm);
}

.section-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--space-3) 0;
}

.mode-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mode-option {
  position: relative;
  cursor: pointer;
}

.mode-option input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.mode-content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 2px solid var(--border);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
}

.mode-option.active .mode-content {
  border-color: var(--module-mood);
  background: var(--module-mood-light);
}

.mode-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.mode-info {
  flex: 1;
}

.mode-name {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.mode-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.interval-options {
  display: flex;
  gap: var(--space-2);
}

.interval-btn {
  flex: 1;
  padding: var(--space-3);
  border: 2px solid var(--border);
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.interval-btn.active {
  border-color: var(--module-mood);
  background: var(--module-mood);
  color: var(--text-inverse);
}

.time-range-setting {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.toggle-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toggle-label {
  font-size: var(--text-base);
  color: var(--text-primary);
}

.toggle-switch {
  position: relative;
  width: 48px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--bg-tertiary);
  transition: 0.3s;
  border-radius: 28px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 22px;
  width: 22px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle-switch input:checked + .toggle-slider {
  background-color: var(--module-mood);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.time-range-inputs {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.time-input {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.time-input label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.time-input input {
  padding: var(--space-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--text-base);
  background: var(--bg-primary);
  color: var(--text-primary);
}

.time-separator {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding-top: var(--space-4);
}

.advanced-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.focus-mode-warning {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3);
  background: #FFF3E0;
  border-radius: var(--radius-md);
  border: 1px solid #FFB74D;
}

.warning-icon {
  font-size: 24px;
}

.warning-content {
  flex: 1;
}

.warning-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.warning-list {
  margin: 0;
  padding-left: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.6;
}

.warning-list li {
  margin-bottom: var(--space-1);
}

.settings-actions {
  padding: var(--space-4);
  padding-bottom: calc(var(--space-4) + var(--safe-area-bottom));
}

.save-btn {
  width: 100%;
  padding: var(--space-4);
  background: var(--module-mood);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}
</style>
