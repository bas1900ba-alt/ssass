// نظام إدارة التقارير والإحصائيات
class ReportsManager {
    constructor() {
        this.charts = {};
        this.init();
    }

    init() {
        this.loadGeneralStatistics();
        this.generateAllReports();
        this.initializeCharts();
    }

    // تحميل الإحصائيات العامة
    loadGeneralStatistics() {
        const teachers = app.loadData('schoolTeachers') || [];
        const achievements = app.loadData('achievementFiles') || [];
        const violations = app.loadData('schoolViolations') || [];
        const evaluations = app.loadData('teacherEvaluations') || [];

        document.getElementById('totalTeachersStat').textContent = teachers.length;
        document.getElementById('totalAchievementsStat').textContent = achievements.length;
        document.getElementById('totalViolationsStat').textContent = violations.length;
        document.getElementById('totalEvaluationsStat').textContent = evaluations.length;
    }

    // إنشاء جميع التقارير
    generateAllReports() {
        this.generateTeachersReport();
        this.generateAchievementsReport();
        this.generateViolationsReport();
        this.generateEvaluationsReport();
    }

    // تقرير المعلمين
    generateTeachersReport() {
        const teachers = app.loadData('schoolTeachers') || [];
        const container = document.getElementById('teachersReport');

        if (!container) return;

        const stats = {
            total: teachers.length,
            byPosition: {},
            byQualification: {},
            recentHires: teachers.filter(t => {
                if (!t.teacherJoinDate) return false;
                const joinDate = new Date(t.teacherJoinDate);
                const sixMonthsAgo = new Date();
                sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
                return joinDate >= sixMonthsAgo;
            }).length
        };

        // إحصائيات حسب المنصب
        teachers.forEach(t => {
            stats.byPosition[t.teacherPosition] = (stats.byPosition[t.teacherPosition] || 0) + 1;
        });

        // إحصائيات حسب المؤهل
        teachers.forEach(t => {
            if (t.teacherQualification) {
                stats.byQualification[t.teacherQualification] = (stats.byQualification[t.teacherQualification] || 0) + 1;
            }
        });

        container.innerHTML = `
            <div class="row g-3">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>إجمالي المعلمين:</span>
                        <strong>${stats.total}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>التوظيفات الجديدة (آخر 6 أشهر):</span>
                        <strong>${stats.recentHires}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <hr>
                    <h6>توزيع حسب المنصب:</h6>
                    ${Object.entries(stats.byPosition).map(([position, count]) =>
                        `<div class="d-flex justify-content-between">
                            <span>${position}:</span>
                            <strong>${count}</strong>
                        </div>`
                    ).join('')}
                </div>
                ${Object.keys(stats.byQualification).length > 0 ? `
                    <div class="col-12">
                        <hr>
                        <h6>توزيع حسب المؤهل العلمي:</h6>
                        ${Object.entries(stats.byQualification).map(([qualification, count]) =>
                            `<div class="d-flex justify-content-between">
                                <span>${qualification}:</span>
                                <strong>${count}</strong>
                            </div>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // تقرير الإنجازات
    generateAchievementsReport() {
        const achievements = app.loadData('achievementFiles') || [];
        const container = document.getElementById('achievementsReport');

        if (!container) return;

        const stats = {
            total: achievements.length,
            byCategory: {},
            recentUploads: achievements.filter(a => {
                const uploadDate = new Date(a.uploadedAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return uploadDate >= weekAgo;
            }).length,
            totalSize: achievements.reduce((sum, a) => sum + (a.fileSize || 0), 0)
        };

        // إحصائيات حسب الفئة
        achievements.forEach(a => {
            stats.byCategory[a.category] = (stats.byCategory[a.category] || 0) + 1;
        });

        container.innerHTML = `
            <div class="row g-3">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>إجمالي ملفات الإنجاز:</span>
                        <strong>${stats.total}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>الرفع الجديد (آخر أسبوع):</span>
                        <strong>${stats.recentUploads}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>إجمالي حجم الملفات:</span>
                        <strong>${app.formatFileSize(stats.totalSize)}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <hr>
                    <h6>توزيع حسب الفئة:</h6>
                    ${Object.entries(stats.byCategory).map(([category, count]) => {
                        const categoryNames = {
                            'trial-test': 'اختبار تجريبي',
                            'student-notebook': 'كراسة طالب',
                            'subject-summary': 'ملخص للمادة',
                            'electronic-activities': 'أنشطة إلكترونية',
                            'model-lessons': 'حصص نموذجية',
                            'professional-development': 'تنمية مهنية',
                            'school-initiatives': 'مبادرات مدرسية',
                            'community-initiatives': 'مبادرات مجتمعية',
                            'other': 'أخرى'
                        };
                        return `<div class="d-flex justify-content-between">
                            <span>${categoryNames[category] || category}:</span>
                            <strong>${count}</strong>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // تقرير المخالفات
    generateViolationsReport() {
        const violations = app.loadData('schoolViolations') || [];
        const container = document.getElementById('violationsReport');

        if (!container) return;

        const stats = {
            total: violations.length,
            resolved: violations.filter(v => v.resolved).length,
            unresolved: violations.filter(v => !v.resolved).length,
            byType: {},
            byClass: {},
            thisMonth: violations.filter(v => {
                const violationDate = new Date(v.violationDate);
                const thisMonth = new Date();
                thisMonth.setDate(1);
                return violationDate >= thisMonth;
            }).length
        };

        // إحصائيات حسب نوع المخالفة
        violations.forEach(v => {
            stats.byType[v.violationType] = (stats.byType[v.violationType] || 0) + 1;
        });

        // إحصائيات حسب الصف
        violations.forEach(v => {
            stats.byClass[v.studentClass] = (stats.byClass[v.studentClass] || 0) + 1;
        });

        container.innerHTML = `
            <div class="row g-3">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>إجمالي المخالفات:</span>
                        <strong>${stats.total}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>المخالفات المحلولة:</span>
                        <strong class="text-success">${stats.resolved}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>المخالفات غير المحلولة:</span>
                        <strong class="text-warning">${stats.unresolved}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>مخالفات هذا الشهر:</span>
                        <strong>${stats.thisMonth}</strong>
                    </div>
                </div>
                ${Object.keys(stats.byType).length > 0 ? `
                    <div class="col-12">
                        <hr>
                        <h6>أكثر المخالفات شيوعاً:</h6>
                        ${Object.entries(stats.byType).sort(([,a], [,b]) => b - a).slice(0, 5).map(([type, count]) =>
                            `<div class="d-flex justify-content-between">
                                <span>${type}:</span>
                                <strong>${count}</strong>
                            </div>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // تقرير التقييمات
    generateEvaluationsReport() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];
        const container = document.getElementById('evaluationsReport');

        if (!container) return;

        const stats = {
            total: evaluations.length,
            byRating: {},
            byType: {},
            recentEvaluations: evaluations.filter(e => {
                const evaluationDate = new Date(e.evaluationDate);
                const monthAgo = new Date();
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                return evaluationDate >= monthAgo;
            }).length
        };

        // إحصائيات حسب التقييم
        evaluations.forEach(e => {
            stats.byRating[e.overallRating] = (stats.byRating[e.overallRating] || 0) + 1;
        });

        // إحصائيات حسب نوع التقييم
        evaluations.forEach(e => {
            stats.byType[e.evaluationType] = (stats.byType[e.evaluationType] || 0) + 1;
        });

        // حساب متوسط التقييم
        const ratingValues = { 'ممتاز': 4, 'جيد جداً': 3, 'جيد': 2, 'مقبول': 1, 'ضعيف': 0 };
        const totalScore = evaluations.reduce((sum, e) => sum + ratingValues[e.overallRating], 0);
        const averageRating = evaluations.length > 0 ? (totalScore / evaluations.length).toFixed(2) : 0;

        container.innerHTML = `
            <div class="row g-3">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>إجمالي التقييمات:</span>
                        <strong>${stats.total}</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>متوسط التقييم العام:</span>
                        <strong>${averageRating}/4</strong>
                    </div>
                </div>
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>التقييمات الجديدة (آخر شهر):</span>
                        <strong>${stats.recentEvaluations}</strong>
                    </div>
                </div>
                ${Object.keys(stats.byRating).length > 0 ? `
                    <div class="col-12">
                        <hr>
                        <h6>توزيع التقييمات:</h6>
                        ${Object.entries(stats.byRating).map(([rating, count]) => {
                            const percentage = ((count / stats.total) * 100).toFixed(1);
                            const colorClass = this.getRatingColorClass(rating);
                            return `<div class="d-flex justify-content-between align-items-center">
                                <span><span class="badge bg-${colorClass}">${rating}</span></span>
                                <div class="flex-grow-1 mx-3">
                                    <div class="progress" style="height: 8px;">
                                        <div class="progress-bar bg-${colorClass}" style="width: ${percentage}%"></div>
                                    </div>
                                </div>
                                <strong>${count} (${percentage}%)</strong>
                            </div>`;
                        }).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // الحصول على لون التقييم للـ CSS
    getRatingColorClass(rating) {
        const colors = {
            'ممتاز': 'success',
            'جيد جداً': 'primary',
            'جيد': 'info',
            'مقبول': 'warning',
            'ضعيف': 'danger'
        };
        return colors[rating] || 'secondary';
    }

    // إنشاء التقرير الشهري
    generateMonthlyReport() {
        const month = document.getElementById('reportMonth').value;
        const year = document.getElementById('reportYear').value;

        if (!month || !year) {
            app.showMessage('يرجى اختيار الشهر والسنة', 'error');
            return;
        }

        const reportContainer = document.getElementById('monthlyReport');
        const monthNames = {
            1: 'يناير', 2: 'فبراير', 3: 'مارس', 4: 'أبريل', 5: 'مايو', 6: 'يونيو',
            7: 'يوليو', 8: 'أغسطس', 9: 'سبتمبر', 10: 'أكتوبر', 11: 'نوفمبر', 12: 'ديسمبر'
        };

        // جمع البيانات الشهرية
        const monthlyData = this.getMonthlyData(month, year);

        reportContainer.innerHTML = `
            <div class="border rounded p-4">
                <h5 class="text-center mb-4">التقرير الشهري - ${monthNames[month]} ${year}</h5>
                <div class="row g-4">
                    <div class="col-md-6">
                        <h6>إحصائيات المعلمين:</h6>
                        <ul class="list-unstyled">
                            <li>إجمالي المعلمين: ${monthlyData.teachers.total}</li>
                            <li>التوظيفات الجديدة: ${monthlyData.teachers.newHires}</li>
                        </ul>
                    </div>
                    <div class="col-md-6">
                        <h6>إحصائيات الإنجازات:</h6>
                        <ul class="list-unstyled">
                            <li>ملفات الإنجاز: ${monthlyData.achievements.total}</li>
                            <li>الرفع الجديد: ${monthlyData.achievements.newUploads}</li>
                        </ul>
                    </div>
                    <div class="col-md-6">
                        <h6>إحصائيات المخالفات:</h6>
                        <ul class="list-unstyled">
                            <li>إجمالي المخالفات: ${monthlyData.violations.total}</li>
                            <li>المخالفات المحلولة: ${monthlyData.violations.resolved}</li>
                        </ul>
                    </div>
                    <div class="col-md-6">
                        <h6>إحصائيات التقييمات:</h6>
                        <ul class="list-unstyled">
                            <li>إجمالي التقييمات: ${monthlyData.evaluations.total}</li>
                            <li>متوسط التقييم: ${monthlyData.evaluations.average}/4</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        reportContainer.style.display = 'block';
    }

    // الحصول على البيانات الشهرية
    getMonthlyData(month, year) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const teachers = app.loadData('schoolTeachers') || [];
        const achievements = app.loadData('achievementFiles') || [];
        const violations = app.loadData('schoolViolations') || [];
        const evaluations = app.loadData('teacherEvaluations') || [];

        return {
            teachers: {
                total: teachers.length,
                newHires: teachers.filter(t => {
                    if (!t.teacherJoinDate) return false;
                    const joinDate = new Date(t.teacherJoinDate);
                    return joinDate >= startDate && joinDate <= endDate;
                }).length
            },
            achievements: {
                total: achievements.length,
                newUploads: achievements.filter(a => {
                    const uploadDate = new Date(a.uploadedAt);
                    return uploadDate >= startDate && uploadDate <= endDate;
                }).length
            },
            violations: {
                total: violations.filter(v => {
                    const violationDate = new Date(v.violationDate);
                    return violationDate >= startDate && violationDate <= endDate;
                }).length,
                resolved: violations.filter(v => {
                    if (!v.violationDate) return false;
                    const violationDate = new Date(v.violationDate);
                    return violationDate >= startDate && violationDate <= endDate && v.resolved;
                }).length
            },
            evaluations: {
                total: evaluations.filter(e => {
                    const evaluationDate = new Date(e.evaluationDate);
                    return evaluationDate >= startDate && evaluationDate <= endDate;
                }).length,
                average: this.calculateMonthlyAverageRating(evaluations, startDate, endDate)
            }
        };
    }

    // حساب متوسط التقييم الشهري
    calculateMonthlyAverageRating(evaluations, startDate, endDate) {
        const monthlyEvaluations = evaluations.filter(e => {
            const evaluationDate = new Date(e.evaluationDate);
            return evaluationDate >= startDate && evaluationDate <= endDate;
        });

        if (monthlyEvaluations.length === 0) return 0;

        const ratingValues = { 'ممتاز': 4, 'جيد جداً': 3, 'جيد': 2, 'مقبول': 1, 'ضعيف': 0 };
        const totalScore = monthlyEvaluations.reduce((sum, e) => sum + ratingValues[e.overallRating], 0);
        return (totalScore / monthlyEvaluations.length).toFixed(2);
    }

    // تهيئة الرسوم البيانية
    initializeCharts() {
        this.createViolationsChart();
        this.createEvaluationsChart();
    }

    // إنشاء رسم بياني للمخالفات
    createViolationsChart() {
        const violations = app.loadData('schoolViolations') || [];
        const violationTypes = {};

        violations.forEach(v => {
            violationTypes[v.violationType] = (violationTypes[v.violationType] || 0) + 1;
        });

        const ctx = document.getElementById('violationsChart');
        if (!ctx) return;

        this.charts.violations = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(violationTypes),
                datasets: [{
                    data: Object.values(violationTypes),
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // إنشاء رسم بياني للتقييمات
    createEvaluationsChart() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const ratingCounts = { 'ممتاز': 0, 'جيد جداً': 0, 'جيد': 0, 'مقبول': 0, 'ضعيف': 0 };

        evaluations.forEach(e => {
            ratingCounts[e.overallRating]++;
        });

        const ctx = document.getElementById('evaluationsChart');
        if (!ctx) return;

        this.charts.evaluations = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(ratingCounts),
                datasets: [{
                    label: 'عدد التقييمات',
                    data: Object.values(ratingCounts),
                    backgroundColor: [
                        '#28a745', '#007bff', '#17a2b8', '#ffc107', '#dc3545'
                    ]
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // تصدير تقارير فردية
    exportTeachersReport() {
        const teachers = app.loadData('schoolTeachers') || [];
        app.exportData(teachers, `تقرير_المعلمين_${new Date().toISOString().split('T')[0]}.json`);
    }

    exportAchievementsReport() {
        const achievements = app.loadData('achievementFiles') || [];
        app.exportData(achievements, `تقرير_الإنجازات_${new Date().toISOString().split('T')[0]}.json`);
    }

    exportViolationsReport() {
        const violations = app.loadData('schoolViolations') || [];
        app.exportData(violations, `تقرير_المخالفات_${new Date().toISOString().split('T')[0]}.json`);
    }

    exportEvaluationsReport() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        app.exportData(evaluations, `تقرير_التقييمات_${new Date().toISOString().split('T')[0]}.json`);
    }

    // تصدير جميع التقارير
    exportAllReports() {
        const allData = {
            exportedAt: new Date().toISOString(),
            teachers: app.loadData('schoolTeachers') || [],
            achievements: app.loadData('achievementFiles') || [],
            violations: app.loadData('schoolViolations') || [],
            evaluations: app.loadData('teacherEvaluations') || [],
            schoolInfo: app.loadData('schoolInfo') || {},
            schoolInstructions: app.loadData('schoolInstructions') || {}
        };

        app.exportData(allData, `جميع_التقارير_${new Date().toISOString().split('T')[0]}.json`);
    }
}

// تهيئة مدير التقارير
const reportsManager = new ReportsManager();

// دوال مساعدة للاستخدام العام
window.ReportsManager = ReportsManager;
window.reportsManager = reportsManager;