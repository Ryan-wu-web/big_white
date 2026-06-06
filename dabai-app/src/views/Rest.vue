<template>
  <div class="rest-page">
    <header class="rest-header">
      <div class="header-content">
        <h1 class="header-title">小憩时光</h1>
        <div class="header-actions">
          <button class="history-btn" @click="showHistoryPanel = true" aria-label="历史记录">
            <span>📊</span>
          </button>
          <button class="settings-btn" @click="showSettings" aria-label="设置">
            <span>⚙️</span>
          </button>
        </div>
      </div>
    </header>

    <main class="page-content">
      <section class="schedule-section">
        <div class="schedule-card">
          <div class="schedule-header">
            <div class="schedule-title">
              <span>📅</span>
              <span>今日行程</span>
            </div>
            <div class="schedule-header-right">
              <span class="schedule-progress">{{ completedTasks }}/{{ totalTasks }} 完成</span>
              <button class="add-task-btn" @click="showAddTaskModal" aria-label="添加任务">
                <span>+</span>
              </button>
            </div>
          </div>
          
          <div class="progress-ring-container">
            <svg class="progress-ring" viewBox="0 0 120 120">
              <circle
                class="progress-ring-bg"
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke-width="8"
              />
              <circle
                class="progress-ring-fill"
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke-width="8"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="progressOffset"
              />
            </svg>
            <div class="progress-ring-text">
              <span class="progress-percent">{{ completionRate }}%</span>
              <span class="progress-label">完成率</span>
            </div>
          </div>

          <div class="category-filter">
            <button
              v-for="cat in categories"
              :key="cat.id"
              class="category-btn"
              :class="{ active: currentCategory === cat.id }"
              @click="currentCategory = cat.id as TaskCategory"
            >
              {{ cat.icon }} {{ cat.name }}
            </button>
          </div>
          
          <div class="schedule-list">
            <div
              v-for="task in filteredTasks"
              :key="task.id"
              class="schedule-item"
              :class="{ 'priority-high': task.priority === 'high', 'priority-medium': task.priority === 'medium', dragging: draggedTaskId === task.id }"
              draggable="true"
              @dragstart="handleDragStart($event, task.id)"
              @dragend="handleDragEnd"
              @dragover="handleDragOver($event, task.id)"
              @drop="handleDrop($event, task.id)"
              @click="toggleTask(task.id)"
            >
              <div class="drag-handle" @mousedown.stop>⋮⋮</div>
              <div class="schedule-checkbox" :class="{ checked: task.completed, celebrating: task.celebrating }">
                <span v-if="task.completed">✓</span>
              </div>
              <div class="schedule-content">
                <div class="schedule-time">{{ task.time }}</div>
                <div class="schedule-task" :class="{ completed: task.completed }">{{ task.name }}</div>
                <div class="task-meta">
                  <span class="priority-badge" :class="'priority-' + task.priority">
                    {{ priorityLabels[task.priority] }}
                  </span>
                  <span class="category-tag">{{ getCategoryIcon(task.category) }}</span>
                </div>
                <div v-if="task.suggestion" class="ai-suggestion">
                  <span>🤖</span>
                  <span>{{ task.suggestion }}</span>
                </div>
              </div>
              <div class="schedule-actions">
                <div class="schedule-icon">{{ task.icon }}</div>
                <button class="delete-task-btn" @click.stop="deleteTask(task.id)" aria-label="删除任务">
                  <span>✕</span>
                </button>
              </div>
            </div>
            <div v-if="filteredTasks.length === 0" class="schedule-empty">
              暂无任务，点击 + 添加新任务
            </div>
          </div>
        </div>
      </section>

      <section class="focus-section">
        <h2 class="section-title">
          <span>⏱️</span>
          <span>专注计时器</span>
        </h2>
        <div class="focus-card">
          <div class="focus-modes">
            <button
              v-for="mode in focusModes"
              :key="mode.id"
              class="focus-mode-btn"
              :class="{ active: currentFocusMode === mode.id }"
              @click="setFocusMode(mode.id)"
            >
              {{ mode.name }}
            </button>
          </div>
          <div class="focus-timer">
            <div class="timer-display" :class="{ 'rest-mode': isRestMode }">
              {{ formatTime(focusTime) }}
            </div>
            <div class="timer-progress">
              <div class="timer-bar" :style="{ width: focusProgress + '%' }"></div>
            </div>
          </div>
          <div class="focus-controls">
            <button class="focus-btn" @click="adjustTime(-5)">-5分</button>
            <button class="focus-btn focus-btn-primary" @click="toggleFocus">
              {{ isFocusing ? '暂停' : (isRestMode ? '跳过休息' : '开始专注') }}
            </button>
            <button class="focus-btn" @click="adjustTime(5)">+5分</button>
          </div>
          <button v-if="focusTime === 0 && !isRestMode" class="reset-btn" @click="resetFocusTimer">
            重置计时器
          </button>
        </div>

        <div class="white-noise-section">
          <div class="noise-header">
            <span>🎵</span>
            <span>白噪音</span>
            <span class="noise-status" :class="{ active: isPlayingNoise }">
              {{ isPlayingNoise ? '播放中' : '已关闭' }}
            </span>
          </div>
          <div class="noise-options">
            <button v-for="noise in whiteNoises" :key="noise.id" class="noise-btn"
                    :class="{ active: currentNoise === noise.id }" @click="toggleNoise(noise.id)">
              <span class="noise-icon">{{ noise.icon }}</span>
              <span class="noise-name">{{ noise.name }}</span>
            </button>
          </div>
          <div v-if="isPlayingNoise" class="noise-volume">
            <span>🔊</span>
            <input type="range" min="0" max="100" v-model="noiseVolume" @input="updateNoiseVolume" />
            <span>{{ noiseVolume }}%</span>
          </div>
        </div>

        <div v-if="showRestCard" class="rest-card">
          <div class="rest-card-header">
            <span class="rest-icon">☕</span>
            <h3>休息时间到！</h3>
          </div>
          <p class="rest-message">{{ restMessage }}</p>
          <div class="rest-suggestions">
            <div v-for="(suggestion, index) in restSuggestions" :key="index" class="rest-suggestion-item">
              {{ suggestion }}
            </div>
          </div>
          <div class="rest-actions">
            <button class="rest-btn rest-btn-skip" @click="skipRest">跳过休息</button>
            <button class="rest-btn rest-btn-extend" @click="extendRest">延长5分钟</button>
          </div>
        </div>

        <div class="focus-stats">
          <div class="stat-item">
            <span class="stat-value">{{ todayPomodoros }}</span>
            <span class="stat-label">今日番茄</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ todayFocusMinutes }}分钟</span>
            <span class="stat-label">专注时长</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ currentStreak }}</span>
            <span class="stat-label">连续番茄</span>
          </div>
        </div>

        <div class="focus-goal-section">
          <div class="goal-header">
            <span>🎯 每日目标</span>
            <button class="goal-settings-btn" @click="showGoalSettings = true">⚙️</button>
          </div>
          <div class="goal-progress-bar">
            <div class="goal-progress-fill" :style="{ width: focusGoalProgress + '%' }" :class="focusGoalStatus"></div>
          </div>
          <div class="goal-info">
            <span>{{ todayPomodoros }} / {{ dailyFocusGoal }} 个番茄</span>
            <span v-if="focusGoalStatus === 'completed'" class="goal-status completed">✓ 已完成</span>
            <span v-else-if="focusGoalStatus === 'on-track'" class="goal-status on-track">进展良好</span>
            <span v-else class="goal-status behind">继续加油</span>
          </div>
        </div>
      </section>

      <section class="mindfulness-section">
        <h2 class="section-title">
          <span>🧘</span>
          <span>正念练习</span>
        </h2>
        <div class="mindfulness-card">
          <div class="mindfulness-types">
            <button v-for="type in mindfulnessTypes" :key="type.id" class="mindfulness-type-btn"
                    :class="{ active: currentMindfulnessType === type.id }" @click="setMindfulnessType(type.id)">
              <span class="type-icon">{{ type.icon }}</span>
              <span class="type-name">{{ type.name }}</span>
              <span class="type-duration">{{ type.duration }}分钟</span>
            </button>
          </div>

          <div v-if="currentMindfulnessType === 'breathing'" class="breathing-section">
            <div class="breathing-modes">
              <button
                v-for="mode in breathingModes"
                :key="mode.id"
                class="breathing-mode-btn"
                :class="{ active: currentBreathingMode === mode.id }"
                @click="setBreathingMode(mode.id)"
              >
                {{ mode.name }}
              </button>
            </div>
            <div class="breathing-exercise">
              <div class="breath-circle-container">
                <div class="breath-circle" :class="breathCircleClass">
                  <div class="breath-inner">
                    <span class="breath-icon">{{ breathIcon }}</span>
                    <span class="breath-text">{{ breathText }}</span>
                  </div>
                </div>
                <div class="breath-particles">
                  <div
                    v-for="i in 12"
                    :key="i"
                    class="particle"
                    :class="{ active: isBreathing }"
                    :style="getParticleStyle(i)"
                  ></div>
                </div>
              </div>
              <button class="breath-btn" @click="toggleBreathing">
                {{ isBreathing ? '停止练习' : '开始呼吸练习' }}
              </button>
            </div>
          </div>

          <div v-else class="guided-practice">
            <div class="practice-icon">{{ currentMindfulnessTypeData?.icon }}</div>
            <h3 class="practice-title">{{ currentMindfulnessTypeData?.name }}</h3>
            <p class="practice-description">{{ currentMindfulnessTypeData?.description }}</p>
            
            <div v-if="isGuidedPractice && guidedStep" class="guided-step">
              <div class="step-number">步骤 {{ guidedStepIndex + 1 }}/{{ guidedSteps.length }}</div>
              <div class="step-content">{{ guidedStep }}</div>
              <div class="step-progress">
                <div class="step-progress-bar" :style="{ width: guidedProgress + '%' }"></div>
              </div>
            </div>

            <div class="practice-timer" v-if="isGuidedPractice">
              <span class="practice-time">{{ formatTime(practiceTime) }}</span>
            </div>

            <button class="practice-btn" @click="toggleGuidedPractice">
              {{ isGuidedPractice ? '结束练习' : '开始练习' }}
            </button>
          </div>

          <div class="mindfulness-tips">
            <h3 class="tips-title">💡 正念小贴士</h3>
            <ul class="tips-list">
              <li v-for="(tip, index) in mindfulnessTips" :key="index">{{ tip }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="health-section">
        <h2 class="section-title">
          <span>📊</span>
          <span>健康数据</span>
        </h2>
        <div class="health-grid">
          <div class="health-card" @click="showSleepInput">
            <div class="health-icon">😴</div>
            <div class="health-value">{{ healthData.sleep }}h</div>
            <div class="health-label">睡眠时长</div>
            <div class="health-edit">点击编辑</div>
          </div>
          <div class="health-card" @click="showStepsInput">
            <div class="health-icon">🚶</div>
            <div class="health-value">{{ healthData.steps.toLocaleString() }}</div>
            <div class="health-label">今日步数</div>
            <div class="health-edit">点击编辑</div>
          </div>
          <div class="health-card" @click="showWaterInput">
            <div class="health-icon">💧</div>
            <div class="health-value">{{ healthData.water }}L</div>
            <div class="health-label">饮水量</div>
            <div class="health-edit">点击编辑</div>
          </div>
          <div class="health-card">
            <div class="health-icon">🧘</div>
            <div class="health-value">{{ healthData.mindfulness }}min</div>
            <div class="health-label">正念时间</div>
            <div class="health-note">自动记录</div>
          </div>
        </div>
      </section>

      <div v-if="showSleepModal" class="modal-overlay" @click="closeSleepModal">
        <div class="modal-content" @click.stop>
          <h3 class="modal-title">更新睡眠时长</h3>
          <div class="modal-form">
            <div class="form-group">
              <label class="form-label">睡眠时长（小时）</label>
              <input 
                v-model.number="sleepInput" 
                type="number" 
                class="form-input" 
                min="0" 
                max="24" 
                step="0.5"
              />
            </div>
          </div>
          <div class="modal-actions">
            <button class="modal-btn modal-btn-secondary" @click="closeSleepModal">取消</button>
            <button class="modal-btn modal-btn-primary" @click="saveSleepData">保存</button>
          </div>
        </div>
      </div>

      <div v-if="showWaterModal" class="modal-overlay" @click="closeWaterModal">
        <div class="modal-content" @click.stop>
          <h3 class="modal-title">记录饮水</h3>
          <div class="modal-form">
            <div class="water-amounts">
              <button 
                v-for="amount in [0.25, 0.5, 1]" 
                :key="amount"
                class="water-btn"
                @click="addWaterAmount(amount)"
              >
                {{ amount }}L
              </button>
            </div>
          </div>
          <div class="modal-actions">
            <button class="modal-btn modal-btn-secondary" @click="closeWaterModal">取消</button>
          </div>
        </div>
      </div>

      <div v-if="showStepsModal" class="modal-overlay" @click="closeStepsModal">
        <div class="modal-content" @click.stop>
          <h3 class="modal-title">更新今日步数</h3>
          <div class="modal-form">
            <div class="form-group">
              <label class="form-label">今日步数</label>
              <input 
                v-model.number="stepsInput" 
                type="number" 
                class="form-input" 
                min="0" 
                step="100"
              />
            </div>
          </div>
          <div class="modal-actions">
            <button class="modal-btn modal-btn-secondary" @click="closeStepsModal">取消</button>
            <button class="modal-btn modal-btn-primary" @click="saveStepsData">保存</button>
          </div>
        </div>
      </div>
    </main>

    <div v-if="showAddTask" class="modal-overlay" @click="closeAddTaskModal">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">添加新任务</h3>
        <div class="modal-form">
          <div class="form-group">
            <label class="form-label">任务名称</label>
            <input v-model="newTask.name" type="text" class="form-input" placeholder="输入任务名称" />
          </div>
          <div class="form-group">
            <label class="form-label">时间</label>
            <input v-model="newTask.time" type="time" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">优先级</label>
            <div class="priority-selector">
              <button
                v-for="(label, key) in priorityLabels"
                :key="key"
                class="priority-option"
                :class="{ selected: newTask.priority === key, ['priority-' + key]: true }"
                @click="newTask.priority = key as TaskPriority"
              >
                {{ label }}
              </button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">分类</label>
            <div class="category-selector">
              <button
                v-for="cat in categories.slice(1)"
                :key="cat.id"
                class="category-option"
                :class="{ selected: newTask.category === cat.id }"
                @click="newTask.category = cat.id as TaskCategory"
              >
                {{ cat.icon }} {{ cat.name }}
              </button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">图标</label>
            <div class="icon-selector">
              <span
                v-for="icon in taskIcons"
                :key="icon"
                class="icon-option"
                :class="{ selected: newTask.icon === icon }"
                @click="newTask.icon = icon"
              >
                {{ icon }}
              </span>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">AI建议（可选）</label>
            <input v-model="newTask.suggestion" type="text" class="form-input" placeholder="输入建议" />
          </div>
          <div class="form-group">
            <label class="form-label">
              <input type="checkbox" v-model="newTask.reminder" />
              启用任务提醒
            </label>
          </div>
          <div v-if="newTask.reminder" class="form-group">
            <label class="form-label">提前提醒时间</label>
            <select v-model="newTask.reminderMinutes" class="form-input">
              <option :value="5">提前5分钟</option>
              <option :value="10">提前10分钟</option>
              <option :value="15">提前15分钟</option>
              <option :value="30">提前30分钟</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="closeAddTaskModal">取消</button>
          <button class="modal-btn modal-btn-primary" @click="addTask">添加</button>
        </div>
      </div>
    </div>

    <div v-if="showCelebration" class="celebration-overlay">
      <div class="confetti-container">
        <div v-for="i in 50" :key="i" class="confetti" :style="getConfettiStyle(i)"></div>
      </div>
      <div class="celebration-content">
        <span class="celebration-emoji">🎉</span>
        <span class="celebration-text">太棒了！</span>
      </div>
    </div>

    <div v-if="showHistoryPanel" class="history-panel-overlay" @click="showHistoryPanel = false">
      <div class="history-panel" @click.stop>
        <div class="history-header">
          <h2>📊 历史记录</h2>
          <button class="close-btn" @click="showHistoryPanel = false">✕</button>
        </div>
        
        <div class="history-tabs">
          <button class="history-tab" :class="{ active: historyTab === 'focus' }" @click="historyTab = 'focus'">
            专注记录
          </button>
          <button class="history-tab" :class="{ active: historyTab === 'mindfulness' }" @click="historyTab = 'mindfulness'">
            正念记录
          </button>
          <button class="history-tab" :class="{ active: historyTab === 'stats' }" @click="historyTab = 'stats'">
            数据统计
          </button>
          <button class="history-tab data-tab" @click="showImportExport = true">
            💾 数据管理
          </button>
        </div>

        <div v-if="historyTab === 'focus'" class="history-content">
          <div class="stats-summary">
            <div class="summary-item">
              <span class="summary-value">{{ weeklyFocusCount }}</span>
              <span class="summary-label">本周番茄</span>
            </div>
            <div class="summary-item">
              <span class="summary-value">{{ weeklyFocusMinutes }}分钟</span>
              <span class="summary-label">本周专注</span>
            </div>
            <div class="summary-item">
              <span class="summary-value">{{ totalFocusDays }}天</span>
              <span class="summary-label">累计天数</span>
            </div>
          </div>
          
          <div class="weekly-chart">
            <h3>本周专注趋势</h3>
            <div class="chart-bars">
              <div v-for="(day, index) in weeklyData" :key="index" class="chart-bar-item">
                <div class="chart-bar" :style="{ height: getBarHeight(day.minutes) + '%' }"></div>
                <span class="chart-label">{{ day.label }}</span>
              </div>
            </div>
          </div>

          <div class="history-list">
            <h3>最近记录</h3>
            <div v-for="record in recentFocusRecords" :key="record.id" class="history-item">
              <div class="history-icon">🍅</div>
              <div class="history-info">
                <div class="history-title">{{ getModeName(record.mode) }}</div>
                <div class="history-time">{{ formatDateTime(record.startTime) }}</div>
              </div>
              <div class="history-duration">{{ Math.floor(record.duration / 60) }}分钟</div>
            </div>
            <div v-if="recentFocusRecords.length === 0" class="history-empty">暂无记录</div>
          </div>
        </div>

        <div v-if="historyTab === 'mindfulness'" class="history-content">
          <div class="stats-summary">
            <div class="summary-item">
              <span class="summary-value">{{ weeklyMindfulnessCount }}</span>
              <span class="summary-label">本周练习</span>
            </div>
            <div class="summary-item">
              <span class="summary-value">{{ weeklyMindfulnessMinutes }}分钟</span>
              <span class="summary-label">本周时长</span>
            </div>
            <div class="summary-item">
              <span class="summary-value">{{ totalMindfulnessDays }}天</span>
              <span class="summary-label">累计天数</span>
            </div>
          </div>

          <div class="history-list">
            <h3>最近记录</h3>
            <div v-for="record in recentMindfulnessRecords" :key="record.id" class="history-item">
              <div class="history-icon">🧘</div>
              <div class="history-info">
                <div class="history-title">{{ record.type }}</div>
                <div class="history-time">{{ formatDateTime(record.startTime) }}</div>
              </div>
              <div class="history-duration">{{ record.duration }}分钟</div>
            </div>
            <div v-if="recentMindfulnessRecords.length === 0" class="history-empty">暂无记录</div>
          </div>
        </div>

        <div v-if="historyTab === 'stats'" class="history-content">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-card-icon">🍅</div>
              <div class="stat-card-value">{{ totalPomodoros }}</div>
              <div class="stat-card-label">累计番茄</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-icon">⏱️</div>
              <div class="stat-card-value">{{ totalFocusHours }}小时</div>
              <div class="stat-card-label">累计专注</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-icon">🧘</div>
              <div class="stat-card-value">{{ totalMindfulnessMinutes }}分钟</div>
              <div class="stat-card-label">累计正念</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-icon">🔥</div>
              <div class="stat-card-value">{{ longestStreak }}天</div>
              <div class="stat-card-label">最长连续</div>
            </div>
          </div>

          <div class="achievements">
            <h3>🏆 成就</h3>
            <div class="achievement-list">
              <div v-for="achievement in achievements" :key="achievement.id" 
                   class="achievement-item" :class="{ unlocked: achievement.unlocked }">
                <span class="achievement-icon">{{ achievement.icon }}</span>
                <span class="achievement-name">{{ achievement.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showTaskReminderModal" class="modal-overlay" @click="closeTaskReminderModal">
      <div class="modal-content reminder-modal" @click.stop>
        <div class="reminder-icon">{{ reminderTask?.icon }}</div>
        <h3 class="reminder-title">任务提醒</h3>
        <p class="reminder-message">{{ reminderTask?.name }} 将在 {{ reminderTask?.reminderMinutes || 5 }} 分钟后开始</p>
        <div class="reminder-time">{{ reminderTask?.time }}</div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="closeTaskReminderModal">稍后提醒</button>
          <button class="modal-btn modal-btn-primary" @click="closeTaskReminderModal">知道了</button>
        </div>
      </div>
    </div>

    <div v-if="showMindfulnessReminderModal" class="modal-overlay" @click="closeMindfulnessReminderModal">
      <div class="modal-content reminder-modal" @click.stop>
        <div class="reminder-icon">🧘</div>
        <h3 class="reminder-title">正念练习提醒</h3>
        <p class="reminder-message">是时候进行今天的正念练习了，让身心放松一下吧！</p>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="closeMindfulnessReminderModal">稍后</button>
          <button class="modal-btn modal-btn-primary" @click="closeMindfulnessReminderModal; currentMindfulnessType = 'breathing'">开始练习</button>
        </div>
      </div>
    </div>

    <div v-if="showImportExport" class="modal-overlay" @click="showImportExport = false">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">数据管理</h3>
        <div class="import-export-content">
          <div class="export-section">
            <h4>📤 导出数据</h4>
            <p>将所有数据导出为 JSON 文件，包含任务、专注记录、正念记录和健康数据。</p>
            <button class="modal-btn modal-btn-primary" @click="exportData">导出数据</button>
          </div>
          <div class="import-section">
            <h4>📥 导入数据</h4>
            <p>从备份文件恢复数据，将覆盖当前所有数据。</p>
            <input type="file" ref="importInput" accept=".json" @change="importData" style="display: none" />
            <button class="modal-btn modal-btn-secondary" @click="triggerImport">选择文件</button>
          </div>
        </div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="showImportExport = false">关闭</button>
        </div>
      </div>
    </div>

    <div v-if="showGoalSettings" class="modal-overlay" @click="showGoalSettings = false">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">专注目标设置</h3>
        <div class="modal-form">
          <div class="form-group">
            <label class="form-label">每日番茄目标</label>
            <div class="goal-selector">
              <button 
                v-for="goal in [4, 6, 8, 10, 12]" 
                :key="goal"
                class="goal-option"
                :class="{ selected: dailyFocusGoal === goal }"
                @click="dailyFocusGoal = goal"
              >
                {{ goal }} 个
              </button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">
              <input type="checkbox" v-model="mindfulnessReminderEnabled" />
              启用正念练习提醒
            </label>
          </div>
          <div v-if="mindfulnessReminderEnabled" class="form-group">
            <label class="form-label">提醒时间</label>
            <input v-model="mindfulnessReminderTime" type="time" class="form-input" />
          </div>
        </div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="showGoalSettings = false">取消</button>
          <button class="modal-btn modal-btn-primary" @click="showGoalSettings = false; setupMindfulnessReminder()">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { HealthService } from '../services/healthService'

type TaskPriority = 'high' | 'medium' | 'low'
type TaskCategory = 'all' | 'work' | 'health' | 'study' | 'life' | 'other'

interface Task {
  id: string
  time: string
  name: string
  completed: boolean
  icon: string
  suggestion?: string
  priority: TaskPriority
  category: TaskCategory
  celebrating?: boolean
  order?: number
  reminder?: boolean
  reminderMinutes?: number
}

interface HealthData {
  sleep: number
  steps: number
  water: number
  mindfulness: number
}

interface FocusMode {
  id: string
  name: string
  duration: number
}

interface BreathingMode {
  id: string
  name: string
  inhaleTime: number
  holdTime: number
  exhaleTime: number
  holdAfterExhale?: number
}

interface FocusRecord {
  id: string
  date: string
  startTime: number
  duration: number
  mode: string
  completed: boolean
  type: 'focus' | 'rest'
}

interface MindfulnessRecord {
  id: string
  date: string
  startTime: number
  duration: number
  type: string
}

interface WhiteNoise {
  id: string
  name: string
  icon: string
  frequency?: number
}

interface MindfulnessType {
  id: string
  name: string
  icon: string
  duration: number
  description: string
}

const scheduleTasks = ref<Task[]>([])
const showAddTask = ref(false)
const currentCategory = ref<TaskCategory>('all')
const newTask = ref<Partial<Task>>({
  name: '',
  time: '09:00',
  icon: '📝',
  suggestion: '',
  priority: 'medium',
  category: 'work',
  reminder: false,
  reminderMinutes: 5
})

const taskIcons = ['📝', '💼', '💻', '🏃', '🧘', '📚', '🎵', '🍎', '💧', '😴']

const priorityLabels: Record<TaskPriority, string> = {
  high: '高',
  medium: '中',
  low: '低'
}

const categories = [
  { id: 'all', name: '全部', icon: '📋' },
  { id: 'work', name: '工作', icon: '💼' },
  { id: 'health', name: '健康', icon: '💪' },
  { id: 'study', name: '学习', icon: '📚' },
  { id: 'life', name: '生活', icon: '🏠' }
]

const getCategoryIcon = (categoryId: TaskCategory) => {
  const cat = categories.find(c => c.id === categoryId)
  return cat ? cat.icon : '✨'
}

const completedTasks = computed(() => scheduleTasks.value.filter(t => t.completed).length)
const totalTasks = computed(() => scheduleTasks.value.length)

const completionRate = computed(() => {
  if (totalTasks.value === 0) return 0
  return Math.round((completedTasks.value / totalTasks.value) * 100)
})

const circumference = 2 * Math.PI * 52
const progressOffset = computed(() => {
  const progress = completionRate.value / 100
  return circumference * (1 - progress)
})

const filteredTasks = computed(() => {
  if (currentCategory.value === 'all') {
    return scheduleTasks.value
  }
  return scheduleTasks.value.filter(t => t.category === currentCategory.value)
})

const showCelebration = ref(false)

const triggerCelebration = () => {
  showCelebration.value = true
  setTimeout(() => {
    showCelebration.value = false
  }, 2000)
}

const getConfettiStyle = (index: number) => {
  const colors = ['#7C4DFF', '#B388FF', '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3']
  const left = Math.random() * 100
  const delay = Math.random() * 0.5
  const duration = 1 + Math.random() * 1
  const size = 6 + Math.random() * 6
  
  return {
    left: `${left}%`,
    backgroundColor: colors[index % colors.length],
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    width: `${size}px`,
    height: `${size}px`
  }
}

const toggleTask = (id: string) => {
  const task = scheduleTasks.value.find(t => t.id === id)
  if (task) {
    const wasCompleted = task.completed
    task.completed = !wasCompleted
    
    if (!wasCompleted) {
      task.celebrating = true
      setTimeout(() => {
        task.celebrating = false
      }, 500)
      triggerCelebration()
    }
    
    saveTasks()
  }
}

const deleteTask = (id: string) => {
  scheduleTasks.value = scheduleTasks.value.filter(t => t.id !== id)
  saveTasks()
}

const showAddTaskModal = () => {
  showAddTask.value = true
}

const closeAddTaskModal = () => {
  showAddTask.value = false
  newTask.value = {
    name: '',
    time: '09:00',
    icon: '📝',
    suggestion: '',
    priority: 'medium',
    category: 'work'
  }
}

const addTask = () => {
  if (!newTask.value.name) {
    alert('请输入任务名称')
    return
  }
  
  const task: Task = {
    id: Date.now().toString(),
    time: newTask.value.time || '09:00',
    name: newTask.value.name,
    completed: false,
    icon: newTask.value.icon || '📝',
    suggestion: newTask.value.suggestion,
    priority: newTask.value.priority || 'medium',
    category: newTask.value.category || 'work',
    reminder: newTask.value.reminder,
    reminderMinutes: newTask.value.reminderMinutes
  }
  
  scheduleTasks.value.push(task)
  scheduleTasks.value.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    if (a.priority !== b.priority) return priorityOrder[a.priority] - priorityOrder[b.priority]
    return a.time.localeCompare(b.time)
  })
  saveTasks()
  setupTaskReminder(task)
  closeAddTaskModal()
}

const saveTasks = () => {
  localStorage.setItem('rest-tasks', JSON.stringify(scheduleTasks.value))
}

const draggedTaskId = ref<string | null>(null)

const handleDragStart = (e: DragEvent, taskId: string) => {
  draggedTaskId.value = taskId
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
  }
}

const handleDragEnd = () => {
  draggedTaskId.value = null
}

const handleDragOver = (e: DragEvent, taskId: string) => {
  e.preventDefault()
  if (draggedTaskId.value && draggedTaskId.value !== taskId) {
    const draggedIndex = scheduleTasks.value.findIndex(t => t.id === draggedTaskId.value)
    const targetIndex = scheduleTasks.value.findIndex(t => t.id === taskId)
    if (draggedIndex !== -1 && targetIndex !== -1) {
      const tasks = [...scheduleTasks.value]
      const [draggedTask] = tasks.splice(draggedIndex, 1)
      tasks.splice(targetIndex, 0, draggedTask)
      tasks.forEach((task, index) => {
        task.order = index
      })
      scheduleTasks.value = tasks
    }
  }
}

const handleDrop = (e: DragEvent, taskId: string) => {
  e.preventDefault()
  handleDragOver(e, taskId)
  saveTasks()
}

const loadTasks = () => {
  const saved = localStorage.getItem('rest-tasks')
  if (saved) {
    const tasks = JSON.parse(saved)
    scheduleTasks.value = tasks.map((t: Task) => ({
      ...t,
      priority: t.priority || 'medium',
      category: t.category || 'work'
    }))
  } else {
    scheduleTasks.value = [
      { id: '1', time: '09:00', name: '晨间冥想', completed: true, icon: '🧘', suggestion: '', priority: 'medium', category: 'health' },
      { id: '2', time: '10:00', name: '团队会议', completed: false, icon: '💼', suggestion: '建议会前做3分钟正念', priority: 'high', category: 'work' },
      { id: '3', time: '14:00', name: '专注工作', completed: false, icon: '💻', suggestion: '每25分钟休息一次', priority: 'high', category: 'work' },
      { id: '4', time: '18:00', name: '运动健身', completed: false, icon: '🏃', suggestion: '', priority: 'medium', category: 'health' }
    ]
  }
}

const focusModes: FocusMode[] = [
  { id: 'pomodoro', name: '番茄工作法', duration: 25 * 60 },
  { id: 'short', name: '短时专注', duration: 15 * 60 },
  { id: 'long', name: '长时专注', duration: 45 * 60 },
  { id: 'custom', name: '自定义', duration: 30 * 60 }
]

const currentFocusMode = ref('pomodoro')
const focusTime = ref(25 * 60)
const originalDuration = ref(25 * 60)
const maxFocusTime = ref(60 * 60)
const isFocusing = ref(false)
const isRestMode = ref(false)
const showRestCard = ref(false)
const pomodoroCount = ref(0)
const currentStreak = ref(0)
let focusInterval: number | null = null

const focusProgress = computed(() => {
  const maxTime = originalDuration.value || maxFocusTime.value
  return Math.max(0, Math.min(100, ((maxTime - focusTime.value) / maxTime) * 100))
})

const todayPomodoros = ref(0)
const todayFocusMinutes = ref(0)

const restMessages = [
  '你做得很好！休息一下吧。',
  '专注完成！给自己一点奖励。',
  '太棒了！是时候放松一下了。'
]

const restMessage = computed(() => restMessages[Math.floor(Math.random() * restMessages.length)])

const restSuggestions = [
  '🚶 走动一下，活动筋骨',
  '💧 喝杯水，补充水分',
  '👀 远眺窗外，放松眼睛',
  '🧘 做几个深呼吸'
]

const focusRecords = ref<FocusRecord[]>([])

const loadFocusRecords = () => {
  const saved = localStorage.getItem('focus-records')
  if (saved) {
    focusRecords.value = JSON.parse(saved)
    const today = new Date().toDateString()
    const todayRecords = focusRecords.value.filter(r => 
      new Date(r.startTime).toDateString() === today && r.type === 'focus' && r.completed
    )
    todayPomodoros.value = todayRecords.length
    todayFocusMinutes.value = todayRecords.reduce((sum, r) => sum + Math.floor(r.duration / 60), 0)
  }
}

const saveFocusRecord = (record: FocusRecord) => {
  focusRecords.value.push(record)
  localStorage.setItem('focus-records', JSON.stringify(focusRecords.value))
}

const setFocusMode = (modeId: string) => {
  currentFocusMode.value = modeId
  const mode = focusModes.find(m => m.id === modeId)
  if (mode) {
    focusTime.value = mode.duration
    originalDuration.value = mode.duration
    if (isFocusing.value) {
      toggleFocus()
    }
  }
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const toggleFocus = () => {
  if (isRestMode.value) {
    skipRest()
    return
  }
  
  if (isFocusing.value) {
    isFocusing.value = false
    if (focusInterval) {
      clearInterval(focusInterval)
      focusInterval = null
    }
  } else {
    isFocusing.value = true
    focusInterval = window.setInterval(() => {
      if (focusTime.value > 0) {
        focusTime.value--
      } else {
        isFocusing.value = false
        if (focusInterval) {
          clearInterval(focusInterval)
          focusInterval = null
        }
        onTimerComplete()
      }
    }, 1000)
  }
}

const onTimerComplete = () => {
  if (isRestMode.value) {
    endRest()
  } else {
    pomodoroCount.value++
    currentStreak.value++
    todayPomodoros.value++
    todayFocusMinutes.value += Math.floor(originalDuration.value / 60)
    
    saveFocusRecord({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      startTime: Date.now() - originalDuration.value * 1000,
      duration: originalDuration.value,
      mode: currentFocusMode.value,
      completed: true,
      type: 'focus'
    })
    
    notifyFocusComplete()
    startRest()
  }
}

const startRest = () => {
  isRestMode.value = true
  showRestCard.value = true
  
  const restDuration = pomodoroCount.value % 4 === 0 ? 15 * 60 : 5 * 60
  focusTime.value = restDuration
  originalDuration.value = restDuration
  
  isFocusing.value = true
  focusInterval = window.setInterval(() => {
    if (focusTime.value > 0) {
      focusTime.value--
    } else {
      isFocusing.value = false
      if (focusInterval) {
        clearInterval(focusInterval)
        focusInterval = null
      }
      endRest()
    }
  }, 1000)
}

const endRest = () => {
  isRestMode.value = false
  showRestCard.value = false
  resetFocusTimer()
  
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('休息结束！', {
      body: '准备好继续专注了吗？',
      icon: '💪'
    })
  }
}

const skipRest = () => {
  isRestMode.value = false
  showRestCard.value = false
  isFocusing.value = false
  if (focusInterval) {
    clearInterval(focusInterval)
    focusInterval = null
  }
  resetFocusTimer()
}

const extendRest = () => {
  focusTime.value += 5 * 60
}

const adjustTime = (minutes: number) => {
  if (!isRestMode.value) {
    focusTime.value = Math.max(0, Math.min(maxFocusTime.value, focusTime.value + minutes * 60))
    originalDuration.value = focusTime.value
  }
}

const resetFocusTimer = () => {
  const mode = focusModes.find(m => m.id === currentFocusMode.value)
  if (mode) {
    focusTime.value = mode.duration
    originalDuration.value = mode.duration
  }
}

const notifyFocusComplete = () => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('专注时间结束！', {
      body: '休息一下吧，喝杯水或者做几个深呼吸。',
      icon: '🎉'
    })
  } else {
    alert('专注时间结束！休息一下吧，喝杯水或者做几个深呼吸。')
  }
}

const whiteNoises: WhiteNoise[] = [
  { id: 'rain', name: '雨声', icon: '🌧️', frequency: 200 },
  { id: 'ocean', name: '海浪', icon: '🌊', frequency: 150 },
  { id: 'forest', name: '森林', icon: '🌲', frequency: 300 },
  { id: 'fire', name: '篝火', icon: '🔥', frequency: 100 },
  { id: 'wind', name: '风声', icon: '💨', frequency: 250 },
  { id: 'cafe', name: '咖啡厅', icon: '☕', frequency: 400 }
]

const currentNoise = ref<string | null>(null)
const isPlayingNoise = ref(false)
const noiseVolume = ref(50)
let audioContext: AudioContext | null = null
let noiseNode: AudioBufferSourceNode | null = null
let gainNode: GainNode | null = null

const createWhiteNoise = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  }
  
  const bufferSize = 2 * audioContext.sampleRate
  const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
  const output = noiseBuffer.getChannelData(0)
  
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1
  }
  
  noiseNode = audioContext.createBufferSource()
  noiseNode.buffer = noiseBuffer
  noiseNode.loop = true
  
  gainNode = audioContext.createGain()
  gainNode.gain.value = noiseVolume.value / 100 * 0.3
  
  const filter = audioContext.createBiquadFilter()
  const noise = whiteNoises.find(n => n.id === currentNoise.value)
  filter.type = 'lowpass'
  filter.frequency.value = noise?.frequency || 200
  
  noiseNode.connect(filter)
  filter.connect(gainNode)
  gainNode.connect(audioContext.destination)
  noiseNode.start()
}

const stopWhiteNoise = () => {
  if (noiseNode) {
    noiseNode.stop()
    noiseNode = null
  }
}

const toggleNoise = (noiseId: string) => {
  if (currentNoise.value === noiseId && isPlayingNoise.value) {
    stopWhiteNoise()
    isPlayingNoise.value = false
    currentNoise.value = null
  } else {
    if (isPlayingNoise.value) {
      stopWhiteNoise()
    }
    currentNoise.value = noiseId
    createWhiteNoise()
    isPlayingNoise.value = true
  }
}

const updateNoiseVolume = () => {
  if (gainNode) {
    gainNode.gain.value = noiseVolume.value / 100 * 0.3
  }
}

const breathingModes: BreathingMode[] = [
  { id: 'basic', name: '基础呼吸', inhaleTime: 4, holdTime: 4, exhaleTime: 4 },
  { id: '478', name: '4-7-8呼吸法', inhaleTime: 4, holdTime: 7, exhaleTime: 8 },
  { id: 'box', name: '方箱呼吸', inhaleTime: 4, holdTime: 4, exhaleTime: 4, holdAfterExhale: 4 }
]

const mindfulnessTypes: MindfulnessType[] = [
  { id: 'breathing', name: '呼吸练习', icon: '🌬️', duration: 5, description: '通过调节呼吸节奏，帮助身心放松' },
  { id: 'body-scan', name: '身体扫描', icon: '🧘', duration: 10, description: '从头到脚逐步感知身体各部位，释放紧张' },
  { id: 'sleep', name: '睡前放松', icon: '😴', duration: 15, description: '帮助入睡的深度放松练习' },
  { id: 'focus', name: '专注力训练', icon: '🎯', duration: 8, description: '提升专注力和注意力的冥想练习' }
]

const currentMindfulnessType = ref('breathing')
const isGuidedPractice = ref(false)
const practiceTime = ref(0)
const guidedStepIndex = ref(0)
const guidedProgress = ref(0)
let practiceInterval: number | null = null

const currentMindfulnessTypeData = computed(() => {
  return mindfulnessTypes.find(t => t.id === currentMindfulnessType.value)
})

const guidedSteps = computed(() => {
  const type = currentMindfulnessType.value
  if (type === 'body-scan') {
    return [
      '找一个舒适的姿势躺下或坐下...',
      '闭上眼睛，开始关注你的呼吸...',
      '现在将注意力集中在头顶...',
      '感受额头、眼睛、脸颊的放松...',
      '注意下巴、颈部、肩膀...',
      '感受手臂、手掌、手指的放松...',
      '将注意力移到胸部和腹部...',
      '感受背部、腰部的放松...',
      '注意臀部、大腿、膝盖...',
      '感受小腿、脚踝、脚掌的放松...',
      '全身已经完全放松...',
      '保持这种放松的状态...'
    ]
  } else if (type === 'sleep') {
    return [
      '躺在床上，调整到最舒适的姿势...',
      '闭上眼睛，开始深呼吸...',
      '吸气... 呼气... 感受身体的重量...',
      '想象温暖的光从头顶慢慢流下...',
      '光线流过额头，带走所有的紧张...',
      '光线流过肩膀，让它们完全放松...',
      '光线流过手臂，感觉越来越沉...',
      '光线流过胸口，呼吸变得平稳...',
      '光线流过腹部，全身温暖舒适...',
      '光线流过双腿，它们已经完全放松...',
      '你感到越来越困倦...',
      '让睡眠自然地到来...'
    ]
  } else if (type === 'focus') {
    return [
      '找一个安静的地方坐下...',
      '保持背部挺直，闭上眼睛...',
      '关注你的呼吸，不需要改变它...',
      '如果思绪飘走，轻轻地将它带回...',
      '注意呼吸的节奏，吸气... 呼气...',
      '保持对当下的专注...',
      '不要评判任何出现的想法...',
      '只是观察，然后回到呼吸...',
      '感受每一次呼吸带来的平静...',
      '你的专注力正在提升...',
      '继续保持这种专注的状态...',
      '准备结束时，慢慢睁开眼睛...'
    ]
  }
  return []
})

const guidedStep = computed(() => guidedSteps.value[guidedStepIndex.value])

const setMindfulnessType = (typeId: string) => {
  if (isGuidedPractice.value) {
    stopGuidedPractice()
  }
  if (isBreathing.value) {
    toggleBreathing()
  }
  currentMindfulnessType.value = typeId
}

const toggleGuidedPractice = () => {
  if (isGuidedPractice.value) {
    stopGuidedPractice()
  } else {
    startGuidedPractice()
  }
}

const startGuidedPractice = () => {
  isGuidedPractice.value = true
  practiceTime.value = 0
  guidedStepIndex.value = 0
  guidedProgress.value = 0
  
  const type = currentMindfulnessTypeData.value
  if (!type) return
  
  const totalDuration = type.duration * 60
  const stepDuration = totalDuration / guidedSteps.value.length
  
  practiceInterval = window.setInterval(() => {
    practiceTime.value++
    guidedProgress.value = (practiceTime.value / totalDuration) * 100
    
    if (practiceTime.value > 0 && practiceTime.value % Math.floor(stepDuration) === 0) {
      if (guidedStepIndex.value < guidedSteps.value.length - 1) {
        guidedStepIndex.value++
      }
    }
    
    if (practiceTime.value >= totalDuration) {
      stopGuidedPractice()
      saveMindfulnessRecord(type.duration)
    }
  }, 1000)
}

const stopGuidedPractice = () => {
  isGuidedPractice.value = false
  if (practiceInterval) {
    clearInterval(practiceInterval)
    practiceInterval = null
  }
  
  const duration = Math.floor(practiceTime.value / 60)
  if (duration > 0) {
    saveMindfulnessRecord(duration)
  }
}

const saveMindfulnessRecord = (duration: number) => {
  const record: MindfulnessRecord = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    startTime: Date.now() - duration * 60 * 1000,
    duration,
    type: currentMindfulnessTypeData.value?.name || '正念练习'
  }
  
  const records = JSON.parse(localStorage.getItem('mindfulness-records') || '[]')
  records.push(record)
  localStorage.setItem('mindfulness-records', JSON.stringify(records))
  
  HealthService.addMindfulness(duration)
  healthData.value.mindfulness += duration
}

const currentBreathingMode = ref('basic')
const isBreathing = ref(false)
const breathText = ref('准备开始')
const breathPhase = ref(0)
let breathInterval: number | null = null

const breathIcon = computed(() => {
  const icons = ['🌬️', '💨', '🫁']
  return icons[breathPhase.value % icons.length]
})

const breathCircleClass = computed(() => {
  if (!isBreathing.value) return ''
  const phaseClasses = ['inhaling', 'holding', 'exhaling', 'holding-after']
  return phaseClasses[breathPhase.value] || ''
})

const getParticleStyle = (index: number) => {
  const angle = (index - 1) * (360 / 12)
  const radius = 80
  const x = Math.cos(angle * Math.PI / 180) * radius
  const y = Math.sin(angle * Math.PI / 180) * radius
  
  return {
    '--x': `${x}px`,
    '--y': `${y}px`,
    '--delay': `${index * 0.1}s`
  }
}

const setBreathingMode = (modeId: string) => {
  currentBreathingMode.value = modeId
  if (isBreathing.value) {
    toggleBreathing()
  }
}

const toggleBreathing = () => {
  if (isBreathing.value) {
    isBreathing.value = false
    breathText.value = '准备开始'
    breathPhase.value = 0
    if (breathInterval) {
      clearTimeout(breathInterval)
      breathInterval = null
    }
    if (startPracticeTime.value) {
      const duration = Math.floor((Date.now() - startPracticeTime.value) / 1000 / 60)
      if (duration > 0) {
        HealthService.addMindfulness(duration)
        healthData.value.mindfulness += duration
      }
      startPracticeTime.value = null
    }
  } else {
    isBreathing.value = true
    startPracticeTime.value = Date.now()
    breathPhase.value = 0
    startBreathingCycle()
  }
}

const startBreathingCycle = () => {
  const mode = breathingModes.find(m => m.id === currentBreathingMode.value)
  if (!mode) return
  
  const phases = [
    { text: '吸气...', duration: mode.inhaleTime * 1000 },
    { text: '保持...', duration: mode.holdTime * 1000 },
    { text: '呼气...', duration: mode.exhaleTime * 1000 }
  ]
  
  if (mode.holdAfterExhale) {
    phases.push({ text: '保持...', duration: mode.holdAfterExhale * 1000 })
  }
  
  const runPhase = (phaseIndex: number) => {
    if (!isBreathing.value) return
    
    const phase = phases[phaseIndex]
    breathText.value = phase.text
    breathPhase.value = phaseIndex
    
    const nextPhase = (phaseIndex + 1) % phases.length
    breathInterval = window.setTimeout(() => {
      runPhase(nextPhase)
    }, phase.duration)
  }
  
  runPhase(0)
}

const mindfulnessTips = [
  '每天花5分钟关注呼吸',
  '工作时每小时休息一次',
  '睡前进行身体扫描冥想',
  '吃饭时专注于食物的味道'
]

const healthData = ref<HealthData>({
  sleep: 7.5,
  steps: 0,
  water: 0,
  mindfulness: 0
})

const showSleepModal = ref(false)
const showWaterModal = ref(false)
const showStepsModal = ref(false)
const sleepInput = ref(7.5)
const stepsInput = ref(0)
const startPracticeTime = ref<number | null>(null)

const loadHealthData = () => {
  healthData.value = HealthService.getHealthData()
}

const showSleepInput = () => {
  sleepInput.value = healthData.value.sleep
  showSleepModal.value = true
}

const closeSleepModal = () => {
  showSleepModal.value = false
}

const saveSleepData = () => {
  HealthService.updateSleep(sleepInput.value)
  healthData.value.sleep = sleepInput.value
  closeSleepModal()
}

const showWaterInput = () => {
  showWaterModal.value = true
}

const closeWaterModal = () => {
  showWaterModal.value = false
}

const addWaterAmount = (amount: number) => {
  HealthService.addWater(amount)
  healthData.value.water += amount
  closeWaterModal()
}

const showStepsInput = () => {
  stepsInput.value = healthData.value.steps
  showStepsModal.value = true
}

const closeStepsModal = () => {
  showStepsModal.value = false
}

const saveStepsData = () => {
  HealthService.updateSteps(stepsInput.value)
  healthData.value.steps = stepsInput.value
  closeStepsModal()
}

const showSettings = () => {
  alert('设置功能')
}

const showHistoryPanel = ref(false)
const historyTab = ref('focus')

const mindfulnessRecords = ref<MindfulnessRecord[]>([])

const loadMindfulnessRecords = () => {
  const saved = localStorage.getItem('mindfulness-records')
  if (saved) {
    mindfulnessRecords.value = JSON.parse(saved)
  }
}

const recentFocusRecords = computed(() => {
  return focusRecords.value.filter(r => r.type === 'focus').slice(-10).reverse()
})

const recentMindfulnessRecords = computed(() => {
  return mindfulnessRecords.value.slice(-10).reverse()
})

const weeklyData = computed(() => {
  const days = ['日', '一', '二', '三', '四', '五', '六']
  const today = new Date()
  const data = []
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toDateString()
    
    const dayRecords = focusRecords.value.filter(r => 
      new Date(r.startTime).toDateString() === dateStr && r.type === 'focus'
    )
    const minutes = dayRecords.reduce((sum, r) => sum + Math.floor(r.duration / 60), 0)
    
    data.push({
      label: days[date.getDay()],
      minutes,
      date: dateStr
    })
  }
  
  return data
})

const weeklyFocusCount = computed(() => {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return focusRecords.value.filter(r => r.startTime > weekAgo && r.type === 'focus').length
})

const weeklyFocusMinutes = computed(() => {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return focusRecords.value
    .filter(r => r.startTime > weekAgo && r.type === 'focus')
    .reduce((sum, r) => sum + Math.floor(r.duration / 60), 0)
})

const weeklyMindfulnessCount = computed(() => {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return mindfulnessRecords.value.filter(r => r.startTime > weekAgo).length
})

const weeklyMindfulnessMinutes = computed(() => {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return mindfulnessRecords.value
    .filter(r => r.startTime > weekAgo)
    .reduce((sum, r) => sum + r.duration, 0)
})

const totalFocusDays = computed(() => {
  const days = new Set(focusRecords.value.map(r => new Date(r.startTime).toDateString()))
  return days.size
})

const totalMindfulnessDays = computed(() => {
  const days = new Set(mindfulnessRecords.value.map(r => new Date(r.startTime).toDateString()))
  return days.size
})

const totalPomodoros = computed(() => focusRecords.value.filter(r => r.type === 'focus').length)
const totalFocusHours = computed(() => Math.floor(focusRecords.value.filter(r => r.type === 'focus').reduce((sum, r) => sum + r.duration, 0) / 3600))
const totalMindfulnessMinutes = computed(() => mindfulnessRecords.value.reduce((sum, r) => sum + r.duration, 0))

const longestStreak = computed(() => {
  const dates = [...new Set(focusRecords.value.map(r => new Date(r.startTime).toDateString()))].sort()
  if (dates.length === 0) return 0
  
  let maxStreak = 1
  let currentStreak = 1
  
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1])
    const curr = new Date(dates[i])
    const diff = Math.floor((curr.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000))
    
    if (diff === 1) {
      currentStreak++
      maxStreak = Math.max(maxStreak, currentStreak)
    } else {
      currentStreak = 1
    }
  }
  
  return maxStreak
})

const achievements = computed(() => [
  { id: 'first', name: '初学者', icon: '🌱', unlocked: totalPomodoros.value >= 1 },
  { id: 'ten', name: '专注达人', icon: '⭐', unlocked: totalPomodoros.value >= 10 },
  { id: 'hundred', name: '专注大师', icon: '🏆', unlocked: totalPomodoros.value >= 100 },
  { id: 'week', name: '一周坚持', icon: '🔥', unlocked: longestStreak.value >= 7 },
  { id: 'mind10', name: '正念入门', icon: '🧘', unlocked: totalMindfulnessMinutes.value >= 10 },
  { id: 'mind60', name: '正念修行者', icon: '🙏', unlocked: totalMindfulnessMinutes.value >= 60 }
])

const getBarHeight = (minutes: number) => {
  const maxMinutes = Math.max(...weeklyData.value.map(d => d.minutes), 60)
  return (minutes / maxMinutes) * 100
}

const getModeName = (modeId: string) => {
  const mode = focusModes.find(m => m.id === modeId)
  return mode?.name || '专注'
}

const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
}

let taskReminderIntervals: { [key: string]: number } = {}

const setupTaskReminder = (task: Task) => {
  if (!task.reminder || !task.time) return
  
  const [hours, minutes] = task.time.split(':').map(Number)
  const taskTime = new Date()
  taskTime.setHours(hours, minutes, 0, 0)
  
  const reminderTime = new Date(taskTime.getTime() - (task.reminderMinutes || 5) * 60 * 1000)
  const now = new Date()
  
  if (reminderTime > now) {
    const delay = reminderTime.getTime() - now.getTime()
    taskReminderIntervals[task.id] = window.setTimeout(() => {
      showTaskReminder(task)
    }, delay)
  }
}

const showTaskReminder = (task: Task) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('任务提醒', {
      body: `${task.name} 将在 ${task.reminderMinutes || 5} 分钟后开始`,
      icon: task.icon
    })
  }
  
  showTaskReminderModal.value = true
  reminderTask.value = task
}

const showTaskReminderModal = ref(false)
const reminderTask = ref<Task | null>(null)

const closeTaskReminderModal = () => {
  showTaskReminderModal.value = false
  reminderTask.value = null
}

const setupAllTaskReminders = () => {
  Object.values(taskReminderIntervals).forEach(interval => {
    clearTimeout(interval)
  })
  taskReminderIntervals = {}
  
  scheduleTasks.value.forEach(task => {
    if (task.reminder && !task.completed) {
      setupTaskReminder(task)
    }
  })
}

const dailyFocusGoal = ref(8)
const showGoalSettings = ref(false)

const focusGoalProgress = computed(() => {
  return Math.min(100, (todayPomodoros.value / dailyFocusGoal.value) * 100)
})

const focusGoalStatus = computed(() => {
  if (todayPomodoros.value >= dailyFocusGoal.value) return 'completed'
  if (todayPomodoros.value >= dailyFocusGoal.value * 0.7) return 'on-track'
  return 'behind'
})

const mindfulnessReminderTime = ref('21:00')
const mindfulnessReminderEnabled = ref(false)
let mindfulnessReminderInterval: number | null = null

const setupMindfulnessReminder = () => {
  if (!mindfulnessReminderEnabled.value) return
  
  const [hours, minutes] = mindfulnessReminderTime.value.split(':').map(Number)
  const reminderTime = new Date()
  reminderTime.setHours(hours, minutes, 0, 0)
  
  const now = new Date()
  
  if (reminderTime > now) {
    const delay = reminderTime.getTime() - now.getTime()
    mindfulnessReminderInterval = window.setTimeout(() => {
      showMindfulnessReminder()
    }, delay)
  }
}

const showMindfulnessReminder = () => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('正念练习提醒', {
      body: '是时候进行今天的正念练习了，让身心放松一下吧！',
      icon: '🧘'
    })
  }
  showMindfulnessReminderModal.value = true
}

const showMindfulnessReminderModal = ref(false)

const closeMindfulnessReminderModal = () => {
  showMindfulnessReminderModal.value = false
}

const exportData = () => {
  const data = {
    tasks: scheduleTasks.value,
    focusRecords: focusRecords.value,
    mindfulnessRecords: mindfulnessRecords.value,
    healthData: healthData.value,
    settings: {
      dailyFocusGoal: dailyFocusGoal.value,
      mindfulnessReminderTime: mindfulnessReminderTime.value,
      mindfulnessReminderEnabled: mindfulnessReminderEnabled.value
    },
    exportDate: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `dabai-rest-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const importData = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string)
      
      if (data.tasks) {
        scheduleTasks.value = data.tasks
        saveTasks()
      }
      if (data.focusRecords) {
        focusRecords.value = data.focusRecords
        localStorage.setItem('focus-records', JSON.stringify(data.focusRecords))
      }
      if (data.mindfulnessRecords) {
        mindfulnessRecords.value = data.mindfulnessRecords
        localStorage.setItem('mindfulness-records', JSON.stringify(data.mindfulnessRecords))
      }
      if (data.healthData) {
        healthData.value = data.healthData
        localStorage.setItem('health-data', JSON.stringify(data.healthData))
      }
      if (data.settings) {
        dailyFocusGoal.value = data.settings.dailyFocusGoal || 8
        mindfulnessReminderTime.value = data.settings.mindfulnessReminderTime || '21:00'
        mindfulnessReminderEnabled.value = data.settings.mindfulnessReminderEnabled || false
      }
      
      alert('数据导入成功！')
    } catch (error) {
      alert('数据导入失败，请检查文件格式')
    }
  }
  reader.readAsText(file)
}

const showImportExport = ref(false)
const importInput = ref<HTMLInputElement | null>(null)

const triggerImport = () => {
  importInput.value?.click()
}

onMounted(() => {
  loadTasks()
  HealthService.resetDailyData()
  loadHealthData()
  loadFocusRecords()
  loadMindfulnessRecords()
  setupAllTaskReminders()
  setupMindfulnessReminder()
  
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission()
  }
})

onUnmounted(() => {
  if (focusInterval) {
    clearInterval(focusInterval)
  }
  if (breathInterval) {
    clearTimeout(breathInterval)
  }
  if (practiceInterval) {
    clearInterval(practiceInterval)
  }
  if (isPlayingNoise.value) {
    stopWhiteNoise()
  }
  Object.values(taskReminderIntervals).forEach(interval => {
    clearTimeout(interval)
  })
  if (mindfulnessReminderInterval) {
    clearTimeout(mindfulnessReminderInterval)
  }
})
</script>

<style scoped>
.rest-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.rest-header {
  background: linear-gradient(135deg, var(--module-rest-light) 0%, var(--bg-primary) 100%);
  padding: calc(var(--safe-area-top) + var(--space-4)) var(--space-4) var(--space-6);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.settings-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-size: 20px;
  transition: all 0.15s ease;
}

.settings-btn:active {
  transform: scale(0.95);
}

.schedule-section {
  margin-bottom: var(--space-5);
}

.schedule-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-lg);
  border-left: 4px solid var(--module-rest);
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--border-light);
}

.schedule-header-right {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.schedule-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.schedule-progress {
  font-size: var(--text-sm);
  color: var(--module-rest);
  font-weight: var(--font-medium);
}

.add-task-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.add-task-btn:active {
  transform: scale(0.95);
}

.progress-ring-container {
  display: flex;
  justify-content: center;
  margin-bottom: var(--space-4);
  position: relative;
}

.progress-ring {
  width: 120px;
  height: 120px;
  transform: rotate(-90deg);
}

.progress-ring-bg {
  stroke: var(--bg-tertiary);
}

.progress-ring-fill {
  stroke: var(--module-rest);
  stroke-linecap: round;
  transition: stroke-dashoffset 0.5s ease;
}

.progress-ring-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.progress-percent {
  display: block;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
}

.progress-label {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.category-filter {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  overflow-x: auto;
  padding-bottom: var(--space-2);
}

.category-btn {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.category-btn.active {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.schedule-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.15s ease;
  border-left: 3px solid transparent;
}

.schedule-item.priority-high {
  border-left-color: #FF6B6B;
}

.schedule-item.priority-medium {
  border-left-color: #FFB347;
}

.schedule-item:active {
  transform: scale(0.98);
}

.schedule-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid var(--border);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  transition: all 0.15s ease;
}

.schedule-checkbox.checked {
  background: var(--module-rest);
  border-color: var(--module-rest);
  color: var(--text-inverse);
  animation: checkBounce 0.3s ease;
}

.schedule-checkbox.celebrating {
  animation: celebrate 0.5s ease;
}

@keyframes checkBounce {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

@keyframes celebrate {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.2) rotate(-5deg); }
  75% { transform: scale(1.2) rotate(5deg); }
}

.schedule-content {
  flex: 1;
}

.schedule-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-1);
}

.schedule-task {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.schedule-task.completed {
  text-decoration: line-through;
  color: var(--text-tertiary);
}

.task-meta {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.priority-badge {
  font-size: var(--text-xs);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-weight: var(--font-medium);
}

.priority-badge.priority-high {
  background: #FFEBEE;
  color: #C62828;
}

.priority-badge.priority-medium {
  background: #FFF3E0;
  color: #E65100;
}

.priority-badge.priority-low {
  background: #F5F5F5;
  color: #757575;
}

.category-tag {
  font-size: var(--text-xs);
}

.ai-suggestion {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-2);
  padding: var(--space-1) var(--space-2);
  background: var(--module-rest-light);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--module-rest);
}

.schedule-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.schedule-icon {
  font-size: 24px;
}

.delete-task-btn {
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all 0.15s ease;
  opacity: 0;
}

.schedule-item:hover .delete-task-btn {
  opacity: 1;
}

.delete-task-btn:active {
  transform: scale(0.9);
}

.schedule-empty {
  text-align: center;
  padding: var(--space-6);
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

.focus-section {
  margin-bottom: var(--space-5);
}

.section-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.focus-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
}

.focus-modes {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.focus-mode-btn {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.focus-mode-btn.active {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
}

.focus-timer {
  text-align: center;
  margin-bottom: var(--space-4);
}

.timer-display {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
  font-family: monospace;
  margin-bottom: var(--space-3);
}

.timer-display.rest-mode {
  color: #4ECDC4;
}

.timer-progress {
  width: 100%;
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.timer-bar {
  height: 100%;
  background: var(--module-rest-gradient);
  border-radius: var(--radius-full);
  transition: width 1s linear;
}

.focus-controls {
  display: flex;
  justify-content: center;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}

.focus-btn {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.focus-btn:active {
  transform: scale(0.98);
}

.focus-btn-primary {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
  box-shadow: var(--shadow-glow-rest);
}

.reset-btn {
  width: 100%;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border: 1px solid var(--module-rest);
  background: var(--module-rest-light);
  color: var(--module-rest);
  cursor: pointer;
  transition: all 0.15s ease;
}

.reset-btn:active {
  transform: scale(0.98);
}

.rest-card {
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  margin-top: var(--space-4);
  text-align: center;
}

.rest-card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.rest-icon {
  font-size: 32px;
}

.rest-card-header h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: #2E7D32;
}

.rest-message {
  font-size: var(--text-base);
  color: #388E3C;
  margin-bottom: var(--space-4);
}

.rest-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
  margin-bottom: var(--space-4);
}

.rest-suggestion-item {
  padding: var(--space-2) var(--space-3);
  background: rgba(255, 255, 255, 0.8);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  color: #2E7D32;
}

.rest-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: center;
}

.rest-btn {
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-full);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.rest-btn-skip {
  background: rgba(255, 255, 255, 0.8);
  color: #2E7D32;
}

.rest-btn-extend {
  background: #4CAF50;
  color: white;
}

.rest-btn:active {
  transform: scale(0.98);
}

.focus-stats {
  display: flex;
  justify-content: space-around;
  margin-top: var(--space-4);
  padding: var(--space-4);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
}

.stat-label {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.mindfulness-section {
  margin-bottom: var(--space-5);
}

.mindfulness-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
}

.breathing-modes {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.breathing-mode-btn {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.breathing-mode-btn.active {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
}

.breathing-exercise {
  text-align: center;
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--border-light);
}

.breath-circle-container {
  position: relative;
  width: 180px;
  height: 180px;
  margin: 0 auto var(--space-4);
}

.breath-circle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 150px;
  height: 150px;
  border-radius: var(--radius-full);
  background: linear-gradient(135deg, var(--module-rest-light) 0%, var(--bg-primary) 100%);
  border: 3px solid var(--module-rest);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.5s ease;
  z-index: 2;
}

.breath-circle.inhaling {
  transform: translate(-50%, -50%) scale(1.2);
  border-color: #7C4DFF;
  box-shadow: 0 0 30px rgba(124, 77, 255, 0.4);
}

.breath-circle.holding {
  transform: translate(-50%, -50%) scale(1.15);
  border-color: #B388FF;
  animation: pulse 1s ease-in-out infinite;
}

.breath-circle.exhaling {
  transform: translate(-50%, -50%) scale(0.9);
  border-color: #4ECDC4;
  box-shadow: 0 0 20px rgba(78, 205, 196, 0.3);
}

.breath-circle.holding-after {
  transform: translate(-50%, -50%) scale(0.95);
  border-color: #95E1D3;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.breath-particles {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  background: var(--module-rest);
  border-radius: 50%;
  opacity: 0;
  transform: translate(-50%, -50%);
}

.particle.active {
  animation: particleFloat 4s ease-in-out infinite;
  animation-delay: var(--delay);
}

@keyframes particleFloat {
  0%, 100% {
    opacity: 0;
    transform: translate(-50%, -50%);
  }
  25% {
    opacity: 0.8;
    transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y)));
  }
  50% {
    opacity: 0.6;
    transform: translate(calc(-50% + calc(var(--x) * 1.2)), calc(-50% + calc(var(--y) * 1.2)));
  }
  75% {
    opacity: 0.3;
    transform: translate(-50%, -50%);
  }
}

.breath-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.breath-icon {
  font-size: 32px;
}

.breath-text {
  font-size: var(--text-sm);
  color: var(--module-rest);
  font-weight: var(--font-medium);
}

.breath-btn {
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-glow-rest);
  transition: transform 0.15s ease;
}

.breath-btn:active {
  transform: scale(0.98);
}

.mindfulness-tips {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.tips-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.tips-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.tips-list li {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding-left: var(--space-4);
  position: relative;
}

.tips-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--module-rest);
}

.health-section {
  margin-bottom: var(--space-5);
}

.health-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.health-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  box-shadow: var(--shadow-md);
  text-align: center;
  transition: transform 0.15s ease;
  cursor: pointer;
}

.health-card:active {
  transform: scale(0.98);
}

.health-icon {
  font-size: 32px;
  margin-bottom: var(--space-2);
}

.health-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.health-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-1);
}

.health-edit {
  font-size: var(--text-xs);
  color: var(--module-rest);
  opacity: 0.8;
}

.health-note {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  opacity: 0.8;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
}

.modal-content {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  max-width: 400px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.form-input {
  padding: var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  background: var(--bg-secondary);
  outline: none;
}

.form-input:focus {
  border-color: var(--module-rest);
}

.icon-selector {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.icon-option {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 20px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.icon-option.selected {
  border-color: var(--module-rest);
  background: var(--module-rest-light);
}

.icon-option:active {
  transform: scale(0.95);
}

.priority-selector {
  display: flex;
  gap: var(--space-2);
}

.priority-option {
  flex: 1;
  padding: var(--space-2);
  border: 2px solid var(--border);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.priority-option.selected {
  border-width: 2px;
}

.priority-option.priority-high.selected {
  border-color: #FF6B6B;
  background: #FFEBEE;
  color: #C62828;
}

.priority-option.priority-medium.selected {
  border-color: #FFB347;
  background: #FFF3E0;
  color: #E65100;
}

.priority-option.priority-low.selected {
  border-color: #9E9E9E;
  background: #F5F5F5;
  color: #616161;
}

.category-selector {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.category-option {
  padding: var(--space-2) var(--space-3);
  border: 2px solid var(--border);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.category-option.selected {
  border-color: var(--module-rest);
  background: var(--module-rest-light);
  color: var(--module-rest);
}

.water-amounts {
  display: flex;
  gap: var(--space-2);
}

.water-btn {
  flex: 1;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: 1px solid var(--module-rest);
  background: var(--bg-primary);
  color: var(--module-rest);
  cursor: pointer;
  transition: all 0.15s ease;
}

.water-btn:active {
  background: var(--module-rest);
  color: var(--text-inverse);
}

.modal-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-5);
}

.modal-btn {
  flex: 1;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.modal-btn:active {
  transform: scale(0.98);
}

.modal-btn-primary {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
}

.modal-btn-secondary {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.celebration-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  pointer-events: none;
}

.confetti-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.confetti {
  position: absolute;
  top: -10px;
  border-radius: 2px;
  animation: confettiFall 2s ease-out forwards;
}

@keyframes confettiFall {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
}

.celebration-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  animation: celebrationPop 0.5s ease;
}

@keyframes celebrationPop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.celebration-emoji {
  font-size: 64px;
}

.celebration-text {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

.history-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-size: 20px;
  transition: all 0.15s ease;
}

.history-btn:active {
  transform: scale(0.95);
}

.drag-handle {
  cursor: grab;
  color: var(--text-tertiary);
  font-size: 12px;
  padding: var(--space-1);
  user-select: none;
}

.drag-handle:active {
  cursor: grabbing;
}

.schedule-item.dragging {
  opacity: 0.5;
  transform: scale(1.02);
  box-shadow: var(--shadow-lg);
}

.white-noise-section {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-top: var(--space-4);
}

.noise-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.noise-status {
  margin-left: auto;
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
}

.noise-status.active {
  background: var(--module-rest-light);
  color: var(--module-rest);
}

.noise-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}

.noise-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.noise-btn.active {
  border-color: var(--module-rest);
  background: var(--module-rest-light);
}

.noise-icon {
  font-size: 24px;
}

.noise-name {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.noise-volume {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-3);
}

.noise-volume input[type="range"] {
  flex: 1;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  outline: none;
  -webkit-appearance: none;
}

.noise-volume input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  background: var(--module-rest);
  border-radius: 50%;
  cursor: pointer;
}

.mindfulness-types {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  overflow-x: auto;
  padding-bottom: var(--space-2);
}

.mindfulness-type-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  border: 2px solid var(--border);
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 80px;
}

.mindfulness-type-btn.active {
  border-color: var(--module-rest);
  background: var(--module-rest-light);
}

.type-icon {
  font-size: 28px;
  margin-bottom: var(--space-1);
}

.type-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.type-duration {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.guided-practice {
  text-align: center;
  padding: var(--space-4);
}

.practice-icon {
  font-size: 48px;
  margin-bottom: var(--space-3);
}

.practice-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.practice-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-4);
}

.guided-step {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.step-number {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-2);
}

.step-content {
  font-size: var(--text-base);
  color: var(--text-primary);
  line-height: 1.6;
  margin-bottom: var(--space-3);
}

.step-progress {
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.step-progress-bar {
  height: 100%;
  background: var(--module-rest-gradient);
  transition: width 0.3s ease;
}

.practice-timer {
  margin-bottom: var(--space-3);
}

.practice-time {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
  font-family: monospace;
}

.practice-btn {
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-glow-rest);
  transition: transform 0.15s ease;
}

.practice-btn:active {
  transform: scale(0.98);
}

.history-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: flex-end;
}

.history-panel {
  background: var(--bg-primary);
  width: 100%;
  max-height: 80vh;
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.history-header h2 {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--bg-secondary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  color: var(--text-secondary);
}

.history-tabs {
  display: flex;
  border-bottom: 1px solid var(--border-light);
}

.history-tab {
  flex: 1;
  padding: var(--space-3);
  background: none;
  border: none;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-tertiary);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.15s ease;
}

.history-tab.active {
  color: var(--module-rest);
  border-bottom-color: var(--module-rest);
}

.history-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4);
}

.stats-summary {
  display: flex;
  justify-content: space-around;
  margin-bottom: var(--space-4);
  padding: var(--space-4);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.summary-item {
  text-align: center;
}

.summary-value {
  display: block;
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
}

.summary-label {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.weekly-chart {
  margin-bottom: var(--space-4);
}

.weekly-chart h3 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 100px;
  padding: var(--space-2);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.chart-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.chart-bar {
  width: 20px;
  background: var(--module-rest-gradient);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  transition: height 0.3s ease;
  min-height: 4px;
}

.chart-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: var(--space-1);
}

.history-list {
  margin-bottom: var(--space-4);
}

.history-list h3 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.history-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-2);
}

.history-icon {
  font-size: 24px;
}

.history-info {
  flex: 1;
}

.history-title {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.history-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.history-duration {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--module-rest);
}

.history-empty {
  text-align: center;
  padding: var(--space-6);
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.stat-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  text-align: center;
}

.stat-card-icon {
  font-size: 32px;
  margin-bottom: var(--space-2);
}

.stat-card-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.stat-card-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.achievements h3 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.achievement-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.achievement-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-full);
  opacity: 0.4;
  transition: all 0.3s ease;
}

.achievement-item.unlocked {
  opacity: 1;
  background: var(--module-rest-light);
}

.achievement-icon {
  font-size: 20px;
}

.achievement-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.reminder-modal {
  text-align: center;
}

.reminder-icon {
  font-size: 64px;
  margin-bottom: var(--space-3);
}

.reminder-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.reminder-message {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin-bottom: var(--space-3);
}

.reminder-time {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
  margin-bottom: var(--space-4);
}

.focus-goal-section {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-top: var(--space-4);
}

.goal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.goal-settings-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: var(--space-1);
}

.goal-progress-bar {
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
  margin-bottom: var(--space-2);
}

.goal-progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
  background: var(--module-rest);
}

.goal-progress-fill.completed {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.goal-progress-fill.on-track {
  background: linear-gradient(90deg, #3b82f6, #60a5fa);
}

.goal-progress-fill.behind {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
}

.goal-info {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.goal-status {
  font-weight: var(--font-medium);
}

.goal-status.completed {
  color: #10b981;
}

.goal-status.on-track {
  color: #3b82f6;
}

.goal-status.behind {
  color: #f59e0b;
}

.import-export-content {
  margin-bottom: var(--space-4);
}

.export-section,
.import-section {
  padding: var(--space-4);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-3);
}

.export-section h4,
.import-section h4 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.export-section p,
.import-section p {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin-bottom: var(--space-3);
}

.goal-selector {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.goal-option {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  font-size: var(--text-sm);
}

.goal-option.selected {
  border-color: var(--module-rest);
  background: var(--module-rest-light);
  color: var(--module-rest);
}

.history-tab.data-tab {
  font-size: var(--text-xs);
  white-space: nowrap;
}
</style>
