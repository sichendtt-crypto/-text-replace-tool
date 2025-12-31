// ===== 数据源 =====

const archiveData = {
    // 年度高光时刻（从 localStorage 动态获取，这里为空）
    moments: [],

    // 月度事件（空）
    monthlyEvents: {},

    // 周数据（空）
    weeklyData: [],

    // 日数据（空，从 localStorage 获取）
    dailyData: {},

    // 运动记录（空，从 localStorage 获取）
    exerciseRecords: [],

    // 阅读记录（空，从 localStorage 获取）
    readingRecords: [],

    // 365天心情数据（生成空白框架）
    moodData: generateEmptyMoodData(),

    // 统计数据（初始为0）
    stats: {
        health: {
            percentage: 0,
            exerciseDays: 0,
            avgSleep: 0
        },
        study: {
            hours: 0,
            books: 0,
            courses: 0
        },
        social: {
            percentage: 0,
            gatherings: 0,
            newFriends: 0
        }
    }
};

// 生成365天的空白心情数据框架
function generateEmptyMoodData() {
    const data = [];
    const startDate = new Date('2026-01-01');
    
    for (let i = 0; i < 365; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        data.push({ date: date.toISOString().split('T')[0], mood: 0 });
    }
    
    return data;
}

// 导出数据
window.archiveData = archiveData;
