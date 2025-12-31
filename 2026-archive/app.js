// ===== 2026 Archive App =====

// 本地存储键名
const STORAGE_KEY = '2026_archive_data';

// 加载本地存储的数据
function loadLocalData() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : { 
            moodData: {}, 
            dailyData: {}, 
            momentDays: {}, 
            journalData: {},
            exerciseRecords: [],
            readingRecords: []
        };
    } catch (e) {
        return { 
            moodData: {}, 
            dailyData: {}, 
            momentDays: {}, 
            journalData: {},
            exerciseRecords: [],
            readingRecords: []
        };
    }
}

// 保存数据到本地存储
function saveLocalData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('保存数据失败:', e);
    }
}

// 获取本地存储的心情数据
function getLocalMoodData() {
    const localData = loadLocalData();
    return localData.moodData || {};
}

// 获取高光时刻数据
function getMomentDays() {
    const localData = loadLocalData();
    return localData.momentDays || {};
}

// 保存高光时刻
function saveMomentDay(dateStr, isMoment) {
    const localData = loadLocalData();
    if (!localData.momentDays) localData.momentDays = {};
    localData.momentDays[dateStr] = isMoment;
    saveLocalData(localData);
}

// 保存心情数据
function saveMoodData(dateStr, mood) {
    const localData = loadLocalData();
    if (!localData.moodData) localData.moodData = {};
    localData.moodData[dateStr] = mood;
    saveLocalData(localData);
}

// 保存日记数据
function saveJournalData(dateStr, text) {
    if (text === '点击这里记录今天...' || text === '') return;
    
    const localData = loadLocalData();
    if (!localData.journalData) localData.journalData = {};
    localData.journalData[dateStr] = text;
    saveLocalData(localData);
}

// 保存运动数据
function saveExerciseData(dateStr, exerciseData) {
    const localData = loadLocalData();
    if (!localData.dailyData) localData.dailyData = {};
    if (!localData.dailyData[dateStr]) localData.dailyData[dateStr] = {};
    localData.dailyData[dateStr].exercise = exerciseData;
    
    // 同时更新运动记录列表
    if (!localData.exerciseRecords) localData.exerciseRecords = [];
    const existingIndex = localData.exerciseRecords.findIndex(r => r.date === dateStr);
    const record = { date: dateStr, ...exerciseData };
    if (existingIndex >= 0) {
        localData.exerciseRecords[existingIndex] = record;
    } else {
        localData.exerciseRecords.push(record);
    }
    
    saveLocalData(localData);
}

// 保存阅读数据
function saveReadingData(dateStr, readingData) {
    const localData = loadLocalData();
    if (!localData.dailyData) localData.dailyData = {};
    if (!localData.dailyData[dateStr]) localData.dailyData[dateStr] = {};
    localData.dailyData[dateStr].reading = readingData;
    saveLocalData(localData);
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initYearProgress();
    initViewSwitcher();
    initMomentTheater();
    initContributionGraph();
    initDataRings();
    initMomentToggle();
    initMonthView();
    initWeekView();
    initDayView();
    initPhotoUpload();
    initYearBookshelf();
    initYearPhotoWall();
    initYearStats();
    initDataManagement();
    initExerciseModal();
    initReadingModal();
    initPhotoLightbox();
});

// ===== Year Progress =====
function initYearProgress() {
    const progressFill = document.getElementById('yearProgress');
    const progressPercent = document.getElementById('yearPercent');
    
    function updateProgress() {
        const now = new Date();
        const startOfYear = new Date(2026, 0, 1);
        const endOfYear = new Date(2027, 0, 1);
        
        const totalMs = endOfYear - startOfYear;
        const elapsedMs = now - startOfYear;
        const percentage = Math.max(0, Math.min(100, (elapsedMs / totalMs) * 100));
        
        if (progressFill) progressFill.style.width = `${percentage}%`;
        if (progressPercent) progressPercent.textContent = `${percentage.toFixed(1)}%`;
    }
    
    updateProgress();
    setInterval(updateProgress, 60000);
}

// ===== View Switcher =====
function initViewSwitcher() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const viewContainers = document.querySelectorAll('.view-container');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetView = btn.dataset.view;
            
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            viewContainers.forEach(container => {
                container.classList.remove('active');
                if (container.id === `${targetView}View`) {
                    container.classList.add('active');
                    const cards = container.querySelectorAll('.bento-card');
                    cards.forEach((card, index) => {
                        card.style.animation = 'none';
                        card.offsetHeight;
                        card.style.animation = `cardFadeIn 0.6s ease forwards ${index * 0.05}s`;
                    });
                }
            });
        });
    });
}

// ===== Moment Theater =====
let currentMomentIndex = 0;
let theaterMoments = [];
let theaterAutoPlayTimer = null;

function initMomentTheater() {
    updateMomentTheater();
}

function updateMomentTheater() {
    const theaterContent = document.getElementById('theaterContent');
    const theaterDots = document.getElementById('theaterDots');
    const prevBtn = document.getElementById('prevMoment');
    const nextBtn = document.getElementById('nextMoment');
    
    if (!theaterContent) return;
    
    const momentDays = getMomentDays();
    const localMoodData = getLocalMoodData();
    const localData = loadLocalData();
    const journalData = localData.journalData || {};
    
    theaterMoments = [];
    Object.keys(momentDays).forEach(dateStr => {
        if (momentDays[dateStr] === true) {
            theaterMoments.push({
                date: dateStr,
                mood: localMoodData[dateStr] || 0,
                journal: journalData[dateStr] || ''
            });
        }
    });
    
    theaterMoments.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    theaterContent.innerHTML = '';
    theaterDots.innerHTML = '';
    
    if (theaterMoments.length === 0) {
        theaterContent.innerHTML = `
            <div class="moment-slide active">
                <span class="moment-date">⭐</span>
                <h3 class="moment-title">还没有高光时刻</h3>
                <p class="moment-desc">在日视图中标记你的高光时刻，它们会出现在这里</p>
            </div>
        `;
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        return;
    }
    
    if (prevBtn) prevBtn.style.display = '';
    if (nextBtn) nextBtn.style.display = '';
    
    theaterMoments.forEach((moment, index) => {
        const slide = document.createElement('div');
        slide.className = `moment-slide ${index === 0 ? 'active' : ''}`;
        const journalText = moment.journal ? moment.journal.substring(0, 100) + (moment.journal.length > 100 ? '...' : '') : '这一天被标记为特别的日子';
        slide.innerHTML = `
            <span class="moment-date">${formatDateCN(moment.date)}</span>
            <h3 class="moment-title">⭐ 高光时刻 ${getMoodEmoji(moment.mood)}</h3>
            <p class="moment-desc">${journalText}</p>
        `;
        theaterContent.appendChild(slide);
        
        const dot = document.createElement('span');
        dot.className = `theater-dot ${index === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToMoment(index));
        theaterDots.appendChild(dot);
    });
    
    currentMomentIndex = 0;
    
    if (prevBtn) {
        const newPrevBtn = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
        newPrevBtn.addEventListener('click', () => {
            if (theaterMoments.length === 0) return;
            currentMomentIndex = (currentMomentIndex - 1 + theaterMoments.length) % theaterMoments.length;
            updateTheater();
        });
    }
    
    if (nextBtn) {
        const newNextBtn = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
        newNextBtn.addEventListener('click', () => {
            if (theaterMoments.length === 0) return;
            currentMomentIndex = (currentMomentIndex + 1) % theaterMoments.length;
            updateTheater();
        });
    }
    
    if (theaterAutoPlayTimer) clearInterval(theaterAutoPlayTimer);
    
    if (theaterMoments.length > 1) {
        theaterAutoPlayTimer = setInterval(() => {
            currentMomentIndex = (currentMomentIndex + 1) % theaterMoments.length;
            updateTheater();
        }, 8000);
    }
}

function goToMoment(index) {
    currentMomentIndex = index;
    updateTheater();
}

function updateTheater() {
    const slides = document.querySelectorAll('.moment-slide');
    const dots = document.querySelectorAll('.theater-dot');
    
    slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === currentMomentIndex);
    });
    
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentMomentIndex);
    });
}

function formatDateCN(dateStr) {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function getMoodEmoji(mood) {
    const emojis = ['', '😔', '😐', '🙂', '😊', '😄'];
    return emojis[mood] || '';
}

// ===== Contribution Graph =====
function initContributionGraph() {
    renderContributionGraph();
    
    const monthLabels = document.getElementById('monthLabels');
    if (monthLabels && monthLabels.children.length === 0) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        months.forEach(month => {
            const label = document.createElement('span');
            label.className = 'month-label';
            label.textContent = month;
            monthLabels.appendChild(label);
        });
    }
}

function renderContributionGraph() {
    const graph = document.getElementById('contributionGraph');
    if (!graph) return;
    
    graph.innerHTML = '';
    
    const localMoodData = getLocalMoodData();
    
    for (let week = 0; week < 53; week++) {
        const weekDiv = document.createElement('div');
        weekDiv.className = 'contrib-week';
        
        for (let day = 0; day < 7; day++) {
            const dayIndex = week * 7 + day;
            if (dayIndex < 365) {
                const date = new Date(2026, 0, 1 + dayIndex);
                const dateStr = date.toISOString().split('T')[0];
                const mood = localMoodData[dateStr] || 0;
                
                const dayDiv = document.createElement('div');
                dayDiv.className = `contrib-day ${mood > 0 ? 'mood-' + mood : ''}`;
                dayDiv.title = `${dateStr}: ${getMoodText(mood)}`;
                dayDiv.dataset.date = dateStr;
                weekDiv.appendChild(dayDiv);
            }
        }
        
        graph.appendChild(weekDiv);
    }
}

function updateContributionDay(dateStr, mood) {
    const dayDiv = document.querySelector(`.contrib-day[data-date="${dateStr}"]`);
    if (dayDiv) {
        dayDiv.className = 'contrib-day';
        if (mood > 0) dayDiv.classList.add(`mood-${mood}`);
        dayDiv.title = `${dateStr}: ${getMoodText(mood)}`;
    }
}

function getMoodText(mood) {
    const texts = ['未记录', '低落', '一般', '还好', '不错', '很棒'];
    return texts[mood] || '未记录';
}

// ===== Data Rings =====
function initDataRings() {
    updateAllRings();
}

function updateAllRings() {
    const localData = loadLocalData();
    const exerciseRecords = localData.exerciseRecords || [];
    
    // 健康圆环（基于运动天数，目标100天）
    const healthPercent = Math.min((exerciseRecords.length / 100) * 100, 100);
    animateRing('healthRing', healthPercent);
    const healthValue = document.getElementById('healthValue');
    if (healthValue) healthValue.textContent = `${Math.round(healthPercent)}%`;
    
    // 学习圆环（暂时固定）
    animateRing('studyRing', 0);
    const studyValue = document.getElementById('studyValue');
    if (studyValue) studyValue.textContent = '0h';
    
    // 阅读圆环
    updateReadingRing();
}

function animateRing(ringId, percentage) {
    const ring = document.getElementById(ringId);
    if (!ring) return;
    const circumference = 2 * Math.PI * 50;
    const offset = circumference - (percentage / 100) * circumference;
    
    setTimeout(() => {
        ring.style.strokeDashoffset = offset;
    }, 500);
}

function updateReadingRing() {
    const localData = loadLocalData();
    const dailyData = localData.dailyData || {};
    
    let totalPages = 0;
    let totalBooks = new Set();
    
    Object.values(dailyData).forEach(day => {
        if (day.reading && day.reading.pages) {
            totalPages += parseInt(day.reading.pages) || 0;
            if (day.reading.bookName) totalBooks.add(day.reading.bookName);
        }
    });
    
    const totalMinutes = totalPages * 2;
    const totalHours = Math.round(totalMinutes / 60);
    const readingPercent = Math.min((totalHours / 200) * 100, 100);
    
    animateRing('readingRing', readingPercent);
    
    const readingValue = document.getElementById('readingValue');
    if (readingValue) readingValue.textContent = `${totalHours}h`;
    
    const readingStats = document.getElementById('readingStats');
    if (readingStats) {
        readingStats.innerHTML = `
            <span class="stat-item">阅读 ${totalBooks.size} 本</span>
            <span class="stat-item">共 ${totalPages} 页</span>
        `;
    }
}

// ===== Moment Toggle =====
let showOnlyMoments = false;

function initMomentToggle() {
    const toggle = document.getElementById('momentToggle');
    if (!toggle) return;
    
    toggle.addEventListener('click', () => {
        showOnlyMoments = !showOnlyMoments;
        toggle.classList.toggle('active', showOnlyMoments);
        
        if (showOnlyMoments) {
            showMomentsOnlyView();
        } else {
            hideMomentsOnlyView();
        }
    });
}

// 显示仅高光时刻视图
function showMomentsOnlyView() {
    // 隐藏所有视图
    const viewContainers = document.querySelectorAll('.view-container');
    viewContainers.forEach(v => v.classList.remove('active'));
    
    // 隐藏视图切换器
    const viewSwitcher = document.querySelector('.view-switcher');
    if (viewSwitcher) viewSwitcher.style.display = 'none';
    
    // 创建或更新高光时刻视图
    let momentsView = document.getElementById('momentsOnlyView');
    if (!momentsView) {
        momentsView = document.createElement('div');
        momentsView.id = 'momentsOnlyView';
        momentsView.className = 'view-container moments-only-view';
        document.querySelector('.main-content').appendChild(momentsView);
    }
    
    // 获取数据
    const localData = loadLocalData();
    const momentDays = localData.momentDays || {};
    const journalData = localData.journalData || {};
    const moodData = localData.moodData || {};
    const photos = localData.photos || {};
    
    // 收集所有高光时刻
    const moments = [];
    Object.keys(momentDays).forEach(dateStr => {
        if (momentDays[dateStr] === true) {
            moments.push({
                date: dateStr,
                journal: journalData[dateStr] || '',
                mood: moodData[dateStr] || 0,
                photos: photos[dateStr] || []
            });
        }
    });
    
    // 按日期倒序
    moments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 渲染内容
    if (moments.length === 0) {
        momentsView.innerHTML = `
            <div class="moments-empty">
                <div class="moments-empty-icon">⭐</div>
                <h3>还没有高光时刻</h3>
                <p>在日视图中标记你的高光时刻，它们会出现在这里</p>
            </div>
        `;
    } else {
        momentsView.innerHTML = `
            <div class="moments-header">
                <h2>⭐ 高光时刻 <span class="moments-count">${moments.length} 个</span></h2>
            </div>
            <div class="moments-list">
                ${moments.map(m => `
                    <div class="moment-card">
                        <div class="moment-card-header">
                            <span class="moment-card-date">${formatDateCN(m.date)}</span>
                            <span class="moment-card-mood">${getMoodEmoji(m.mood)}</span>
                        </div>
                        ${m.journal ? `<div class="moment-card-journal">${m.journal}</div>` : ''}
                        ${m.photos.length > 0 ? `
                            <div class="moment-card-photos">
                                ${m.photos.map((photo, idx) => `
                                    <div class="moment-card-photo" onclick="openMomentPhoto('${m.date}', ${idx})">
                                        <img src="${photo}" alt="照片" loading="lazy">
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    momentsView.classList.add('active');
}

// 隐藏高光时刻视图
function hideMomentsOnlyView() {
    const momentsView = document.getElementById('momentsOnlyView');
    if (momentsView) momentsView.classList.remove('active');
    
    // 显示视图切换器
    const viewSwitcher = document.querySelector('.view-switcher');
    if (viewSwitcher) viewSwitcher.style.display = '';
    
    // 恢复当前激活的视图
    const activeBtn = document.querySelector('.view-btn.active');
    if (activeBtn) {
        const targetView = activeBtn.dataset.view;
        const viewContainer = document.getElementById(`${targetView}View`);
        if (viewContainer) viewContainer.classList.add('active');
    } else {
        // 默认显示年视图
        const yearView = document.getElementById('yearView');
        if (yearView) yearView.classList.add('active');
    }
}

// 打开高光时刻中的照片
window.openMomentPhoto = function(dateStr, photoIndex) {
    const localData = loadLocalData();
    const photos = localData.photos || {};
    const momentDays = localData.momentDays || {};
    
    // 只收集高光时刻的照片
    const allMomentPhotos = [];
    Object.keys(momentDays).forEach(date => {
        if (momentDays[date] === true && photos[date]) {
            photos[date].forEach(photo => {
                allMomentPhotos.push({
                    date: date,
                    photo: photo,
                    isMoment: true
                });
            });
        }
    });
    
    // 按日期倒序
    allMomentPhotos.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 找到当前照片的索引
    let targetIndex = 0;
    const targetPhotos = photos[dateStr] || [];
    if (targetPhotos[photoIndex]) {
        targetIndex = allMomentPhotos.findIndex(p => p.date === dateStr && p.photo === targetPhotos[photoIndex]);
        if (targetIndex < 0) targetIndex = 0;
    }
    
    // 更新照片墙数据并打开灯箱
    window.photoWallData = allMomentPhotos;
    openLightbox(targetIndex);
};

// ===== Month View =====
let currentMonth = 1;

function initMonthView() {
    const monthDisplay = document.getElementById('currentMonth');
    const eventsContainer = document.getElementById('monthEvents');
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    
    if (!monthDisplay) return;
    
    function updateMonthView() {
        monthDisplay.textContent = `2026年${currentMonth}月`;
        
        // 从 localStorage 获取当月高光时刻
        const momentDays = getMomentDays();
        const journalData = loadLocalData().journalData || {};
        
        const monthMoments = [];
        Object.keys(momentDays).forEach(dateStr => {
            if (momentDays[dateStr]) {
                const date = new Date(dateStr);
                if (date.getMonth() + 1 === currentMonth) {
                    monthMoments.push({
                        date: `${date.getMonth() + 1}月${date.getDate()}日`,
                        title: '高光时刻',
                        desc: journalData[dateStr] || '这一天被标记为特别的日子',
                        isMoment: true
                    });
                }
            }
        });
        
        if (eventsContainer) {
            if (monthMoments.length === 0) {
                eventsContainer.innerHTML = '<div class="no-data-tip">本月暂无高光时刻记录</div>';
            } else {
                eventsContainer.innerHTML = monthMoments.map(event => `
                    <div class="event-item is-moment">
                        <span class="event-date">${event.date}</span>
                        <div class="event-content">
                            <div class="event-title">⭐ ${event.title}</div>
                            <div class="event-desc">${event.desc.substring(0, 50)}${event.desc.length > 50 ? '...' : ''}</div>
                        </div>
                    </div>
                `).join('');
            }
        }
        
        updateMonthBooks();
        updateMonthMetrics();
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentMonth = currentMonth > 1 ? currentMonth - 1 : 12;
            updateMonthView();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentMonth = currentMonth < 12 ? currentMonth + 1 : 1;
            updateMonthView();
        });
    }
    
    updateMonthView();
}

function updateMonthBooks() {
    const booksContainer = document.getElementById('monthBooks');
    if (!booksContainer) return;
    
    const localData = loadLocalData();
    const dailyData = localData.dailyData || {};
    
    const monthBooks = new Map();
    Object.entries(dailyData).forEach(([dateStr, data]) => {
        const date = new Date(dateStr);
        if (date.getMonth() + 1 === currentMonth && data.reading && data.reading.bookName) {
            if (!monthBooks.has(data.reading.bookName)) {
                monthBooks.set(data.reading.bookName, {
                    bookName: data.reading.bookName,
                    bookCover: data.reading.bookCover || '',
                    totalPages: 0
                });
            }
            monthBooks.get(data.reading.bookName).totalPages += parseInt(data.reading.pages) || 0;
        }
    });
    
    if (monthBooks.size === 0) {
        booksContainer.innerHTML = '<div class="no-data-tip">本月暂无阅读记录</div>';
        return;
    }
    
    booksContainer.innerHTML = Array.from(monthBooks.values()).map(book => `
        <div class="month-book-item">
            <img class="month-book-cover" src="${book.bookCover || 'https://via.placeholder.com/80x110?text=Book'}" alt="${book.bookName}" onerror="this.src='https://via.placeholder.com/80x110?text=Book'">
            <span class="month-book-name">${book.bookName}</span>
            <span class="month-book-author">${book.totalPages}页</span>
        </div>
    `).join('');
}

function updateMonthMetrics() {
    const localData = loadLocalData();
    const exerciseRecords = localData.exerciseRecords || [];
    const dailyData = localData.dailyData || {};
    const moodData = localData.moodData || {};
    
    // 计算本月运动天数
    const monthExerciseDays = exerciseRecords.filter(r => {
        const date = new Date(r.date);
        return date.getMonth() + 1 === currentMonth;
    }).length;
    
    // 计算本月阅读页数
    let monthReadingPages = 0;
    Object.entries(dailyData).forEach(([dateStr, data]) => {
        const date = new Date(dateStr);
        if (date.getMonth() + 1 === currentMonth && data.reading && data.reading.pages) {
            monthReadingPages += parseInt(data.reading.pages) || 0;
        }
    });
    
    // 计算本月平均心情
    let moodSum = 0, moodCount = 0;
    Object.entries(moodData).forEach(([dateStr, mood]) => {
        const date = new Date(dateStr);
        if (date.getMonth() + 1 === currentMonth && mood > 0) {
            moodSum += mood;
            moodCount++;
        }
    });
    const avgMood = moodCount > 0 ? (moodSum / moodCount).toFixed(1) : 0;
    
    const metricsContainer = document.getElementById('monthMetrics');
    if (metricsContainer) {
        metricsContainer.innerHTML = `
            <div class="metric-item">
                <span class="metric-icon">🏃</span>
                <div class="metric-info">
                    <span class="metric-name">运动</span>
                    <div class="metric-bar">
                        <div class="metric-fill" style="width: ${Math.min(monthExerciseDays / 20 * 100, 100)}%"></div>
                    </div>
                </div>
                <span class="metric-value">${monthExerciseDays}天</span>
            </div>
            <div class="metric-item">
                <span class="metric-icon">📚</span>
                <div class="metric-info">
                    <span class="metric-name">阅读</span>
                    <div class="metric-bar">
                        <div class="metric-fill" style="width: ${Math.min(monthReadingPages / 500 * 100, 100)}%"></div>
                    </div>
                </div>
                <span class="metric-value">${monthReadingPages}页</span>
            </div>
            <div class="metric-item">
                <span class="metric-icon">😊</span>
                <div class="metric-info">
                    <span class="metric-name">心情</span>
                    <div class="metric-bar">
                        <div class="metric-fill" style="width: ${avgMood / 5 * 100}%"></div>
                    </div>
                </div>
                <span class="metric-value">${avgMood}/5</span>
            </div>
        `;
    }
}

// ===== Week View =====
let currentWeek = 1;

function initWeekView() {
    const weekDisplay = document.getElementById('currentWeek');
    const weekRange = document.getElementById('weekRange');
    const timeline = document.getElementById('weekTimeline');
    const prevBtn = document.getElementById('prevWeek');
    const nextBtn = document.getElementById('nextWeek');
    
    if (!weekDisplay) return;
    
    function updateWeekView() {
        weekDisplay.textContent = `第 ${currentWeek} 周`;
        if (weekRange) weekRange.textContent = getWeekRange(currentWeek);
        
        // 获取本周数据
        const localData = loadLocalData();
        const momentDays = localData.momentDays || {};
        const journalData = localData.journalData || {};
        const moodData = localData.moodData || {};
        
        if (timeline) {
            timeline.innerHTML = '';
            const weekStart = new Date(2026, 0, 1 + (currentWeek - 1) * 7);
            const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
            
            for (let i = 0; i < 7; i++) {
                const date = new Date(weekStart);
                date.setDate(weekStart.getDate() + i);
                const dateStr = date.toISOString().split('T')[0];
                const isMoment = momentDays[dateStr] === true;
                const journal = journalData[dateStr] || '';
                const mood = moodData[dateStr] || 0;
                
                const item = document.createElement('div');
                item.className = `timeline-item ${isMoment ? 'is-moment' : ''}`;
                item.innerHTML = `
                    <div class="timeline-date">${days[i]} ${date.getDate()}日 ${getMoodEmoji(mood)}</div>
                    <div class="timeline-title">${isMoment ? '⭐ 高光时刻' : '日常记录'}</div>
                    <div class="timeline-desc">${journal ? journal.substring(0, 30) + (journal.length > 30 ? '...' : '') : '暂无记录'}</div>
                `;
                timeline.appendChild(item);
            }
        }
        
        updateWeekSummary();
        updateWeekExercise();
        updateWeekBooks();
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentWeek = currentWeek > 1 ? currentWeek - 1 : 52;
            updateWeekView();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentWeek = currentWeek < 52 ? currentWeek + 1 : 1;
            updateWeekView();
        });
    }
    
    updateWeekView();
}

function updateWeekSummary() {
    const localData = loadLocalData();
    const momentDays = localData.momentDays || {};
    const moodData = localData.moodData || {};
    
    const weekStart = new Date(2026, 0, 1 + (currentWeek - 1) * 7);
    let momentCount = 0;
    let moodSum = 0, moodCount = 0;
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        if (momentDays[dateStr]) momentCount++;
        if (moodData[dateStr]) {
            moodSum += moodData[dateStr];
            moodCount++;
        }
    }
    
    const avgMood = moodCount > 0 ? (moodSum / moodCount).toFixed(1) : 0;
    
    const summaryText = document.querySelector('.summary-text');
    const summaryTags = document.querySelector('.summary-tags');
    
    if (summaryText) {
        summaryText.textContent = momentCount > 0 
            ? `这一周有 ${momentCount} 个高光时刻，平均心情 ${avgMood}/5` 
            : '这一周还没有记录，开始记录你的生活吧！';
    }
    
    if (summaryTags) {
        const tags = [];
        if (momentCount > 0) tags.push('有高光');
        if (avgMood >= 4) tags.push('心情不错');
        if (avgMood >= 3 && avgMood < 4) tags.push('平稳');
        if (tags.length === 0) tags.push('待记录');
        
        summaryTags.innerHTML = tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    }
}

function updateWeekExercise() {
    const exerciseList = document.getElementById('weekExerciseList');
    const exerciseTotal = document.getElementById('weekExerciseTotal');
    if (!exerciseList) return;
    
    const localData = loadLocalData();
    const exerciseRecords = localData.exerciseRecords || [];
    const weekStart = new Date(2026, 0, 1 + (currentWeek - 1) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const weekExercises = exerciseRecords.filter(record => {
        const date = new Date(record.date);
        return date >= weekStart && date <= weekEnd;
    });
    
    if (exerciseTotal) exerciseTotal.textContent = `${weekExercises.length}次`;
    
    if (weekExercises.length === 0) {
        exerciseList.innerHTML = '<div class="no-data-tip">本周暂无运动记录</div>';
        return;
    }
    
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    exerciseList.innerHTML = weekExercises.map(exercise => {
        const date = new Date(exercise.date);
        return `
            <div class="week-exercise-item">
                <span class="week-exercise-day">${dayNames[date.getDay()]}</span>
                <span class="week-exercise-type">${exercise.type}</span>
                <span class="week-exercise-duration">${exercise.duration}分钟</span>
            </div>
        `;
    }).join('');
}

function updateWeekBooks() {
    const booksContainer = document.getElementById('weekBooks');
    if (!booksContainer) return;
    
    const localData = loadLocalData();
    const dailyData = localData.dailyData || {};
    const weekStart = new Date(2026, 0, 1 + (currentWeek - 1) * 7);
    
    const weekBooks = new Map();
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const dayData = dailyData[dateStr];
        
        if (dayData && dayData.reading && dayData.reading.bookName) {
            if (!weekBooks.has(dayData.reading.bookName)) {
                weekBooks.set(dayData.reading.bookName, {
                    bookName: dayData.reading.bookName,
                    bookCover: dayData.reading.bookCover || '',
                    totalPages: 0
                });
            }
            weekBooks.get(dayData.reading.bookName).totalPages += parseInt(dayData.reading.pages) || 0;
        }
    }
    
    if (weekBooks.size === 0) {
        booksContainer.innerHTML = '<div class="no-data-tip">本周暂无阅读记录</div>';
        return;
    }
    
    booksContainer.innerHTML = Array.from(weekBooks.values()).map(book => `
        <div class="week-book-item">
            <img class="week-book-cover" src="${book.bookCover || 'https://via.placeholder.com/50x70?text=Book'}" alt="${book.bookName}" onerror="this.src='https://via.placeholder.com/50x70?text=Book'">
            <div class="week-book-info">
                <span class="week-book-name">${book.bookName}</span>
                <span class="week-book-pages">${book.totalPages}页</span>
            </div>
        </div>
    `).join('');
}

function getWeekRange(week) {
    const startDate = new Date(2026, 0, 1 + (week - 1) * 7);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    
    return `${startDate.getMonth() + 1}月${startDate.getDate()}日 - ${endDate.getMonth() + 1}月${endDate.getDate()}日`;
}

// ===== Day View =====
let currentDate = new Date(2026, 0, 1);

function initDayView() {
    const dayDisplay = document.getElementById('currentDay');
    const weekdayDisplay = document.getElementById('dayWeekday');
    const journalContent = document.getElementById('journalContent');
    const prevBtn = document.getElementById('prevDay');
    const nextBtn = document.getElementById('nextDay');
    const moodSelector = document.getElementById('moodSelector');
    const momentMarkBtn = document.getElementById('momentMarkBtn');
    
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    
    // 高光时刻按钮
    if (momentMarkBtn) {
        momentMarkBtn.addEventListener('click', () => {
            const dateStr = currentDate.toISOString().split('T')[0];
            const momentDays = getMomentDays();
            const isMoment = !momentDays[dateStr];
            
            saveMomentDay(dateStr, isMoment);
            
            momentMarkBtn.classList.toggle('active', isMoment);
            const markText = momentMarkBtn.querySelector('.moment-mark-text');
            if (markText) markText.textContent = isMoment ? '已标记为高光时刻' : '标记为高光时刻';
            
            updateYearStats();
            updateMomentTheater();
            showToast(isMoment ? '⭐ 已标记为高光时刻' : '已取消高光标记');
        });
    }
    
    // 心情选择器
    if (moodSelector) {
        const moodOptions = moodSelector.querySelectorAll('.mood-option');
        moodOptions.forEach(option => {
            option.addEventListener('click', () => {
                const mood = parseInt(option.dataset.mood);
                const dateStr = currentDate.toISOString().split('T')[0];
                
                moodOptions.forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                
                saveMoodData(dateStr, mood);
                updateContributionDay(dateStr, mood);
                updateYearStats();
                showToast('✓ 心情已保存');
            });
        });
    }
    
    // 日记编辑
    if (journalContent) {
        journalContent.setAttribute('contenteditable', 'true');
        
        journalContent.addEventListener('focus', () => {
            if (journalContent.innerText.trim() === '点击这里记录今天...') {
                journalContent.innerText = '';
            }
        });
        
        journalContent.addEventListener('blur', () => {
            const dateStr = currentDate.toISOString().split('T')[0];
            const text = journalContent.innerText.trim();
            if (text === '') {
                journalContent.innerText = '点击这里记录今天...';
            } else {
                saveJournalData(dateStr, text);
            }
        });
    }
    
    window.updateDayView = function() {
        const dateStr = currentDate.toISOString().split('T')[0];
        const localData = loadLocalData();
        const localMoodData = localData.moodData || {};
        const momentDays = localData.momentDays || {};
        const journalData = localData.journalData || {};
        const dailyData = localData.dailyData || {};
        const photos = localData.photos || {};
        
        const currentMood = localMoodData[dateStr] || 0;
        const savedJournal = journalData[dateStr] || '';
        const dayData = dailyData[dateStr] || {};
        const dayPhotos = photos[dateStr] || [];
        
        if (dayDisplay) dayDisplay.textContent = `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月${currentDate.getDate()}日`;
        if (weekdayDisplay) weekdayDisplay.textContent = weekdays[currentDate.getDay()];
        
        if (journalContent) {
            journalContent.innerText = savedJournal || '点击这里记录今天...';
        }
        
        const isMoment = momentDays[dateStr] === true;
        if (momentMarkBtn) {
            momentMarkBtn.classList.toggle('active', isMoment);
            const markText = momentMarkBtn.querySelector('.moment-mark-text');
            if (markText) markText.textContent = isMoment ? '已标记为高光时刻' : '标记为高光时刻';
        }
        
        if (moodSelector) {
            const moodOptions = moodSelector.querySelectorAll('.mood-option');
            moodOptions.forEach(option => {
                const optionMood = parseInt(option.dataset.mood);
                option.classList.toggle('selected', optionMood === currentMood);
            });
        }
        
        // 显示当天已上传的照片
        const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
        if (uploadedPhotosContainer) {
            uploadedPhotosContainer.innerHTML = dayPhotos.map(photo => `
                <div class="uploaded-photo-item">
                    <img src="${photo}" alt="照片">
                    <button class="remove-photo-btn" onclick="removePhoto(this, '${dateStr}', '${photo.substring(0, 50)}')">×</button>
                </div>
            `).join('');
        }
        
        updateDayExercise(dayData);
        updateDayReading(dayData);
    };
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentDate.setDate(currentDate.getDate() - 1);
            updateDayView();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentDate.setDate(currentDate.getDate() + 1);
            updateDayView();
        });
    }
    
    updateDayView();
}

function updateDayExercise(dayData) {
    const exerciseContent = document.getElementById('dayExercise');
    const noExerciseTip = document.getElementById('noExerciseTip');
    const exerciseType = document.getElementById('exerciseType');
    const exerciseDuration = document.getElementById('exerciseDuration');
    const exerciseDistance = document.getElementById('exerciseDistance');
    const exerciseCalories = document.getElementById('exerciseCalories');
    
    if (!exerciseContent) return;
    
    if (dayData && dayData.exercise) {
        exerciseContent.style.display = 'flex';
        if (noExerciseTip) noExerciseTip.style.display = 'none';
        
        if (exerciseType) exerciseType.textContent = dayData.exercise.type || '-';
        if (exerciseDuration) exerciseDuration.textContent = dayData.exercise.duration || '-';
        if (exerciseDistance) exerciseDistance.textContent = dayData.exercise.distance || '-';
        if (exerciseCalories) exerciseCalories.textContent = dayData.exercise.calories || '-';
    } else {
        exerciseContent.style.display = 'none';
        if (noExerciseTip) noExerciseTip.style.display = 'flex';
    }
}

function updateDayReading(dayData) {
    const readingContent = document.getElementById('dayReading');
    const noReadingTip = document.getElementById('noReadingTip');
    const bookCover = document.getElementById('bookCover');
    const bookName = document.getElementById('bookName');
    const pagesRead = document.getElementById('pagesRead');
    const bookNotes = document.getElementById('bookNotes');
    
    if (!readingContent) return;
    
    if (dayData && dayData.reading) {
        readingContent.style.display = 'block';
        if (noReadingTip) noReadingTip.style.display = 'none';
        
        if (bookCover) {
            bookCover.src = dayData.reading.bookCover || 'https://via.placeholder.com/80x110?text=Book';
            bookCover.onerror = function() { this.src = 'https://via.placeholder.com/80x110?text=Book'; };
        }
        if (bookName) bookName.textContent = dayData.reading.bookName || '未知书名';
        if (pagesRead) pagesRead.textContent = dayData.reading.pages || '-';
        if (bookNotes) bookNotes.textContent = dayData.reading.notes || '';
    } else {
        readingContent.style.display = 'none';
        if (noReadingTip) noReadingTip.style.display = 'flex';
    }
}

// ===== Toast 提示 =====
function showToast(message) {
    const existingToast = document.querySelector('.toast-tip');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast-tip';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 12px 24px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        border-radius: 12px;
        font-size: 0.875rem;
        font-weight: 500;
        z-index: 2000;
        animation: toastIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 1500);
}

// ===== 运动记录弹窗 =====
function initExerciseModal() {
    // 创建弹窗 HTML
    const modalHtml = `
        <div class="exercise-modal" id="exerciseModal">
            <div class="modal-overlay" onclick="closeExerciseModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>添加运动记录</h3>
                    <button class="modal-close" onclick="closeExerciseModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>运动类型</label>
                        <select id="exerciseTypeInput">
                            <option value="跑步">🏃 跑步</option>
                            <option value="骑行">🚴 骑行</option>
                            <option value="游泳">🏊 游泳</option>
                            <option value="瑜伽">🧘 瑜伽</option>
                            <option value="力量训练">💪 力量训练</option>
                            <option value="篮球">🏀 篮球</option>
                            <option value="羽毛球">🏸 羽毛球</option>
                            <option value="徒步">🥾 徒步</option>
                            <option value="其他">⚡ 其他</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>时长（分钟）</label>
                        <input type="number" id="exerciseDurationInput" placeholder="如: 45" min="1">
                    </div>
                    <div class="form-group">
                        <label>距离（公里，可选）</label>
                        <input type="number" id="exerciseDistanceInput" placeholder="如: 5" step="0.1" min="0">
                    </div>
                    <div class="form-group">
                        <label>消耗热量（千卡，可选）</label>
                        <input type="number" id="exerciseCaloriesInput" placeholder="如: 320" min="0">
                    </div>
                    <button class="save-btn" onclick="saveExercise()">保存运动记录</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 绑定添加按钮
    const addBtn = document.getElementById('addExerciseBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            document.getElementById('exerciseModal').classList.add('active');
        });
    }
}

window.closeExerciseModal = function() {
    document.getElementById('exerciseModal').classList.remove('active');
};

window.saveExercise = function() {
    const type = document.getElementById('exerciseTypeInput').value;
    const duration = document.getElementById('exerciseDurationInput').value;
    const distance = document.getElementById('exerciseDistanceInput').value;
    const calories = document.getElementById('exerciseCaloriesInput').value;
    
    if (!duration) {
        showToast('请填写运动时长');
        return;
    }
    
    const dateStr = currentDate.toISOString().split('T')[0];
    const exerciseData = {
        type,
        duration: parseInt(duration),
        distance: distance ? parseFloat(distance) : 0,
        calories: calories ? parseInt(calories) : Math.round(parseInt(duration) * 7)
    };
    
    saveExerciseData(dateStr, exerciseData);
    closeExerciseModal();
    updateDayView();
    updateYearStats();
    showToast('✓ 运动记录已保存');
    
    // 清空表单
    document.getElementById('exerciseDurationInput').value = '';
    document.getElementById('exerciseDistanceInput').value = '';
    document.getElementById('exerciseCaloriesInput').value = '';
};

// ===== 阅读记录弹窗 =====
function initReadingModal() {
    const modalHtml = `
        <div class="reading-modal" id="readingModal">
            <div class="modal-overlay" onclick="closeReadingModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>添加阅读记录</h3>
                    <button class="modal-close" onclick="closeReadingModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>书名</label>
                        <input type="text" id="bookNameInput" placeholder="如: 原则">
                    </div>
                    <div class="form-group">
                        <label>阅读页数</label>
                        <input type="number" id="pagesReadInput" placeholder="如: 30" min="1">
                    </div>
                    <div class="form-group">
                        <label>封面图片链接（可选）</label>
                        <input type="text" id="bookCoverInput" placeholder="https://...">
                    </div>
                    <div class="form-group">
                        <label>读书笔记（可选）</label>
                        <textarea id="bookNotesInput" placeholder="今天读到的内容..."></textarea>
                    </div>
                    <button class="save-btn" onclick="saveReading()">保存阅读记录</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const addBtn = document.getElementById('addReadingBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            document.getElementById('readingModal').classList.add('active');
        });
    }
}

window.closeReadingModal = function() {
    document.getElementById('readingModal').classList.remove('active');
};

window.saveReading = function() {
    const bookName = document.getElementById('bookNameInput').value.trim();
    const pages = document.getElementById('pagesReadInput').value;
    const bookCover = document.getElementById('bookCoverInput').value.trim();
    const notes = document.getElementById('bookNotesInput').value.trim();
    
    if (!bookName || !pages) {
        showToast('请填写书名和页数');
        return;
    }
    
    const dateStr = currentDate.toISOString().split('T')[0];
    const readingData = {
        bookName,
        pages: parseInt(pages),
        bookCover: bookCover || '',
        notes: notes || ''
    };
    
    saveReadingData(dateStr, readingData);
    closeReadingModal();
    updateDayView();
    updateAllRings();
    showToast('✓ 阅读记录已保存');
    
    // 清空表单
    document.getElementById('bookNameInput').value = '';
    document.getElementById('pagesReadInput').value = '';
    document.getElementById('bookCoverInput').value = '';
    document.getElementById('bookNotesInput').value = '';
};

// ===== Photo Upload =====
function initPhotoUpload() {
    const photoInput = document.getElementById('photoUpload');
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    
    if (!photoInput || !uploadedPhotosContainer) return;
    
    photoInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        const dateStr = currentDate.toISOString().split('T')[0];
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    // 保存照片到 localStorage
                    savePhotoData(dateStr, event.target.result);
                    
                    // 显示预览
                    const photoItem = document.createElement('div');
                    photoItem.className = 'uploaded-photo-item';
                    photoItem.innerHTML = `
                        <img src="${event.target.result}" alt="${file.name}">
                        <button class="remove-photo-btn" onclick="removePhoto(this, '${dateStr}', '${event.target.result.substring(0, 50)}')">×</button>
                    `;
                    uploadedPhotosContainer.appendChild(photoItem);
                    
                    // 更新照片墙
                    updateYearPhotoWall();
                    
                    showToast('📷 照片已保存');
                };
                reader.readAsDataURL(file);
            }
        });
        
        photoInput.value = '';
    });
}

// 保存照片数据
function savePhotoData(dateStr, photoData) {
    const localData = loadLocalData();
    if (!localData.photos) localData.photos = {};
    if (!localData.photos[dateStr]) localData.photos[dateStr] = [];
    
    // 检查是否已存在（避免重复）
    if (!localData.photos[dateStr].includes(photoData)) {
        localData.photos[dateStr].push(photoData);
        saveLocalData(localData);
    }
}

// 删除照片
window.removePhoto = function(btn, dateStr, photoPrefix) {
    const localData = loadLocalData();
    if (localData.photos && localData.photos[dateStr]) {
        localData.photos[dateStr] = localData.photos[dateStr].filter(p => !p.startsWith(photoPrefix));
        if (localData.photos[dateStr].length === 0) {
            delete localData.photos[dateStr];
        }
        saveLocalData(localData);
    }
    
    btn.parentElement.remove();
    updateYearPhotoWall();
    showToast('照片已删除');
};

// ===== Year Photo Wall =====
function initYearPhotoWall() {
    updateYearPhotoWall();
}

function updateYearPhotoWall() {
    const photoGrid = document.getElementById('yearPhotoGrid');
    const photosCount = document.getElementById('yearPhotosCount');
    
    if (!photoGrid) return;
    
    const localData = loadLocalData();
    const photos = localData.photos || {};
    const momentDays = localData.momentDays || {};
    
    // 收集所有照片
    const allPhotos = [];
    Object.entries(photos).forEach(([dateStr, photoList]) => {
        photoList.forEach(photoData => {
            allPhotos.push({
                date: dateStr,
                photo: photoData,
                isMoment: momentDays[dateStr] === true
            });
        });
    });
    
    // 按日期倒序排列（最新的在前）
    allPhotos.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (photosCount) photosCount.textContent = `${allPhotos.length} 张`;
    
    if (allPhotos.length === 0) {
        photoGrid.innerHTML = `
            <div class="photo-wall-empty">
                <div class="photo-wall-empty-icon">📷</div>
                <div class="photo-wall-empty-text">还没有照片</div>
                <div class="photo-wall-empty-hint">在日视图中上传照片，它们会出现在这里</div>
            </div>
        `;
        return;
    }
    
    photoGrid.innerHTML = allPhotos.map((item, index) => `
        <div class="photo-grid-item" onclick="openLightbox(${index})" data-index="${index}">
            <img src="${item.photo}" alt="照片 ${formatDateCN(item.date)}" loading="lazy">
            ${item.isMoment ? '<span class="photo-grid-moment">⭐</span>' : ''}
            <div class="photo-grid-date">${formatDateCN(item.date)}</div>
        </div>
    `).join('');
    
    // 保存照片列表供灯箱使用
    window.photoWallData = allPhotos;
}

// ===== Photo Lightbox =====
let currentLightboxIndex = 0;

function initPhotoLightbox() {
    // 创建灯箱 HTML
    const lightboxHtml = `
        <div class="photo-lightbox" id="photoLightbox">
            <button class="lightbox-close" onclick="closeLightbox()">×</button>
            <button class="lightbox-nav lightbox-prev" onclick="prevLightboxPhoto()">←</button>
            <div class="lightbox-content">
                <img class="lightbox-image" id="lightboxImage" src="" alt="照片">
                <div class="lightbox-info">
                    <span class="lightbox-date" id="lightboxDate"></span>
                </div>
            </div>
            <button class="lightbox-nav lightbox-next" onclick="nextLightboxPhoto()">→</button>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', lightboxHtml);
    
    // 键盘导航
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('photoLightbox');
        if (!lightbox || !lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') prevLightboxPhoto();
        if (e.key === 'ArrowRight') nextLightboxPhoto();
    });
    
    // 点击背景关闭
    const lightbox = document.getElementById('photoLightbox');
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
}

window.openLightbox = function(index) {
    const lightbox = document.getElementById('photoLightbox');
    const image = document.getElementById('lightboxImage');
    const dateEl = document.getElementById('lightboxDate');
    
    if (!lightbox || !window.photoWallData || window.photoWallData.length === 0) return;
    
    currentLightboxIndex = index;
    const photo = window.photoWallData[index];
    
    image.src = photo.photo;
    dateEl.textContent = formatDateCN(photo.date) + (photo.isMoment ? ' ⭐ 高光时刻' : '');
    
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
};

window.closeLightbox = function() {
    const lightbox = document.getElementById('photoLightbox');
    if (lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
};

window.prevLightboxPhoto = function() {
    if (!window.photoWallData || window.photoWallData.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex - 1 + window.photoWallData.length) % window.photoWallData.length;
    updateLightboxPhoto();
};

window.nextLightboxPhoto = function() {
    if (!window.photoWallData || window.photoWallData.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex + 1) % window.photoWallData.length;
    updateLightboxPhoto();
};

function updateLightboxPhoto() {
    const image = document.getElementById('lightboxImage');
    const dateEl = document.getElementById('lightboxDate');
    
    if (!window.photoWallData || window.photoWallData.length === 0) return;
    
    const photo = window.photoWallData[currentLightboxIndex];
    image.src = photo.photo;
    dateEl.textContent = formatDateCN(photo.date) + (photo.isMoment ? ' ⭐ 高光时刻' : '');
}

// ===== Year Bookshelf =====
function initYearBookshelf() {
    updateYearBookshelf();
}

function updateYearBookshelf() {
    const bookshelf = document.getElementById('yearBookshelf');
    const booksCount = document.getElementById('yearBooksCount');
    
    if (!bookshelf) return;
    
    const localData = loadLocalData();
    const dailyData = localData.dailyData || {};
    
    const allBooks = new Map();
    Object.values(dailyData).forEach(day => {
        if (day.reading && day.reading.bookName) {
            if (!allBooks.has(day.reading.bookName)) {
                allBooks.set(day.reading.bookName, {
                    bookName: day.reading.bookName,
                    bookCover: day.reading.bookCover || '',
                    totalPages: 0
                });
            }
            allBooks.get(day.reading.bookName).totalPages += parseInt(day.reading.pages) || 0;
        }
    });
    
    if (booksCount) booksCount.textContent = `${allBooks.size} 本`;
    
    if (allBooks.size === 0) {
        bookshelf.innerHTML = '<div class="no-data-tip">暂无阅读记录，在日视图中添加</div>';
        return;
    }
    
    bookshelf.innerHTML = Array.from(allBooks.values()).map(book => `
        <div class="year-book-item" title="${book.bookName} - ${book.totalPages}页">
            <img class="year-book-cover" src="${book.bookCover || 'https://via.placeholder.com/70x100?text=Book'}" alt="${book.bookName}" onerror="this.src='https://via.placeholder.com/70x100?text=Book'">
            <span class="year-book-name">${book.bookName}</span>
            <span class="year-book-rating">${book.totalPages}页</span>
        </div>
    `).join('');
}

// ===== Year Stats =====
function initYearStats() {
    updateYearStats();
}

function updateYearStats() {
    const localData = loadLocalData();
    const localMoodData = localData.moodData || {};
    const momentDays = localData.momentDays || {};
    const exerciseRecords = localData.exerciseRecords || [];
    const dailyData = localData.dailyData || {};
    
    // 统计心情数据
    const moodCount = Object.keys(localMoodData).length;
    
    // 统计高光时刻
    const momentsTotal = Object.values(momentDays).filter(v => v === true).length;
    
    // 统计运动数据
    const exerciseStats = {
        days: exerciseRecords.length,
        calories: exerciseRecords.reduce((sum, r) => sum + (r.calories || 0), 0),
        distance: exerciseRecords.reduce((sum, r) => sum + (r.distance || 0), 0)
    };
    
    // 更新年度数字
    const recordedDays = document.querySelector('.numbers-grid .number-item:nth-child(1) .number-value');
    const momentsCount = document.querySelector('.numbers-grid .number-item:nth-child(2) .number-value');
    
    if (recordedDays) recordedDays.textContent = moodCount;
    if (momentsCount) momentsCount.textContent = momentsTotal;
    
    // 更新运动统计
    const yearExerciseDays = document.getElementById('yearExerciseDays');
    const yearExerciseCalories = document.getElementById('yearExerciseCalories');
    const yearExerciseDistance = document.getElementById('yearExerciseDistance');
    
    if (yearExerciseDays) yearExerciseDays.textContent = exerciseStats.days;
    if (yearExerciseCalories) yearExerciseCalories.textContent = exerciseStats.calories.toLocaleString();
    if (yearExerciseDistance) yearExerciseDistance.textContent = Math.round(exerciseStats.distance);
    
    // 更新圆环
    updateAllRings();
    
    // 更新书架
    updateYearBookshelf();
}

// ===== 数据管理 =====
function initDataManagement() {
    const dataManageBtn = document.getElementById('dataManageBtn');
    const dataModal = document.getElementById('dataModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const exportBtn = document.getElementById('exportDataBtn');
    const importInput = document.getElementById('importDataInput');
    
    if (dataManageBtn && dataModal) {
        dataManageBtn.addEventListener('click', () => {
            dataModal.classList.add('active');
            updateDataInfo();
        });
    }
    
    const closeModal = () => dataModal && dataModal.classList.remove('active');
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    if (modalClose) modalClose.addEventListener('click', closeModal);
    
    if (exportBtn) exportBtn.addEventListener('click', exportData);
    if (importInput) importInput.addEventListener('change', importData);
}

function updateDataInfo() {
    const localData = loadLocalData();
    const moodData = localData.moodData || {};
    const momentDays = localData.momentDays || {};
    
    const recordDays = Object.keys(moodData).length;
    const moments = Object.values(momentDays).filter(v => v === true).length;
    const lastBackup = localData.lastBackup || '从未';
    
    const recordDaysEl = document.getElementById('dataRecordDays');
    const momentsEl = document.getElementById('dataMoments');
    const lastBackupEl = document.getElementById('dataLastBackup');
    
    if (recordDaysEl) recordDaysEl.textContent = recordDays;
    if (momentsEl) momentsEl.textContent = moments;
    if (lastBackupEl) lastBackupEl.textContent = lastBackup;
}

function exportData() {
    const localData = loadLocalData();
    
    const exportDataObj = {
        ...localData,
        exportTime: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(exportDataObj, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `2026-archive-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    localData.lastBackup = new Date().toLocaleDateString('zh-CN');
    saveLocalData(localData);
    updateDataInfo();
    
    showToast('✓ 数据已导出');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedData = JSON.parse(event.target.result);
            
            if (!importedData.moodData && !importedData.momentDays && !importedData.dailyData) {
                throw new Error('无效的备份文件格式');
            }
            
            if (confirm(`确定要导入此备份吗？\n\n导出时间: ${importedData.exportTime || '未知'}\n\n注意：这将覆盖当前的所有数据！`)) {
                saveLocalData(importedData);
                
                updateDataInfo();
                renderContributionGraph();
                updateYearStats();
                updateMomentTheater();
                if (typeof updateDayView === 'function') updateDayView();
                
                showToast('✓ 数据导入成功');
                
                document.getElementById('dataModal').classList.remove('active');
            }
        } catch (error) {
            alert('导入失败：' + error.message);
        }
    };
    
    reader.readAsText(file);
    e.target.value = '';
}
