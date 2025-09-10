// نظام إدارة تقييمات المعلمين
class TeacherEvaluationManager {
    constructor() {
        this.init();
    }

    init() {
        this.checkAdminAccess();
        this.setupEventListeners();
        this.loadTeachers();
        this.loadEvaluations();
        this.updateStatistics();
    }

    // التحقق من صلاحية الوصول (للمسؤولين فقط)
    checkAdminAccess() {
        if (!auth.isAdmin()) {
            // إخفاء محتوى الصفحة وإظهار رسالة الرفض
            document.getElementById('evaluationFormSection').style.display = 'none';
            document.getElementById('evaluationsListSection').style.display = 'none';
            document.getElementById('evaluationStatsSection').style.display = 'none';
            document.getElementById('accessDeniedAlert').style.display = 'block';

            // إعادة توجيه المستخدمين غير المصرح لهم
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 3000);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // نموذج إضافة تقييم
        const evaluationForm = document.getElementById('evaluationForm');
        if (evaluationForm) {
            evaluationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addEvaluation();
            });
        }

        // البحث والتصفية
        const searchInput = document.getElementById('searchEvaluations');
        const filterSelect = document.getElementById('filterEvaluationType');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterEvaluations());
        }

        if (filterSelect) {
            filterSelect.addEventListener('change', () => this.filterEvaluations());
        }
    }

    // تحميل قائمة المعلمين
    loadTeachers() {
        const teachers = app.loadData('schoolTeachers') || [];
        const teacherSelect = document.getElementById('teacherSelect');

        if (teacherSelect) {
            // مسح الخيارات الحالية
            teacherSelect.innerHTML = '<option value="">اختر المعلم...</option>';

            // إضافة المعلمين
            teachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.id;
                option.textContent = `${teacher.teacherName} - ${teacher.teacherSpecialization}`;
                teacherSelect.appendChild(option);
            });
        }
    }

    // إضافة تقييم جديد
    addEvaluation() {
        const teacherId = document.getElementById('teacherSelect').value;
        const evaluationDate = document.getElementById('evaluationDate').value;
        const evaluationType = document.getElementById('evaluationType').value;
        const evaluationPeriod = document.getElementById('evaluationPeriod').value;
        const teachingSkills = document.getElementById('teachingSkills').value;
        const classroomManagement = document.getElementById('classroomManagement').value;
        const studentEngagement = document.getElementById('studentEngagement').value;
        const communicationSkills = document.getElementById('communicationSkills').value;
        const evaluationNotes = document.getElementById('evaluationNotes').value.trim();

        if (!teacherId || !evaluationDate || !evaluationType || !evaluationPeriod ||
            !teachingSkills || !classroomManagement || !studentEngagement || !communicationSkills) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // حساب التقييم العام
        const overallRating = this.calculateOverallRating({
            teachingSkills,
            classroomManagement,
            studentEngagement,
            communicationSkills
        });

        const evaluation = {
            id: app.generateId(),
            teacherId: teacherId,
            evaluationDate: evaluationDate,
            evaluationType: evaluationType,
            evaluationPeriod: evaluationPeriod,
            ratings: {
                teachingSkills: teachingSkills,
                classroomManagement: classroomManagement,
                studentEngagement: studentEngagement,
                communicationSkills: communicationSkills
            },
            overallRating: overallRating,
            evaluationNotes: evaluationNotes,
            createdAt: new Date().toISOString(),
            createdBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        // حفظ التقييم
        this.saveEvaluation(evaluation);

        // تحديث العرض
        this.addEvaluationToTable(evaluation);
        this.updateStatistics();

        // إعادة تعيين النموذج
        document.getElementById('evaluationForm').reset();
        document.getElementById('evaluationDate').value = new Date().toISOString().split('T')[0];

        app.showMessage('تم حفظ التقييم بنجاح', 'success');
    }

    // حساب التقييم العام
    calculateOverallRating(ratings) {
        const ratingValues = {
            'ممتاز': 4,
            'جيد جداً': 3,
            'جيد': 2,
            'مقبول': 1,
            'ضعيف': 0
        };

        const totalScore = Object.values(ratings).reduce((sum, rating) => sum + ratingValues[rating], 0);
        const averageScore = totalScore / Object.keys(ratings).length;

        if (averageScore >= 3.5) return 'ممتاز';
        if (averageScore >= 2.5) return 'جيد جداً';
        if (averageScore >= 1.5) return 'جيد';
        if (averageScore >= 0.5) return 'مقبول';
        return 'ضعيف';
    }

    // حفظ التقييم في Local Storage
    saveEvaluation(evaluation) {
        const evaluations = app.loadData('teacherEvaluations') || [];
        evaluations.push(evaluation);
        app.saveData('teacherEvaluations', evaluations);
    }

    // تحميل جميع التقييمات
    loadEvaluations() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];
        const tableBody = document.getElementById('evaluationsTableBody');
        const noEvaluationsMessage = document.getElementById('noEvaluationsMessage');

        if (tableBody) {
            tableBody.innerHTML = '';

            if (evaluations.length === 0) {
                if (noEvaluationsMessage) noEvaluationsMessage.style.display = 'block';
                return;
            }

            if (noEvaluationsMessage) noEvaluationsMessage.style.display = 'none';

            // ترتيب التقييمات حسب التاريخ (الأحدث أولاً)
            evaluations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            evaluations.forEach(evaluation => {
                this.addEvaluationToTable(evaluation, teachers);
            });
        }
    }

    // إضافة تقييم إلى الجدول
    addEvaluationToTable(evaluation, teachers = null) {
        if (!teachers) {
            teachers = app.loadData('schoolTeachers') || [];
        }

        const tableBody = document.getElementById('evaluationsTableBody');
        if (!tableBody) return;

        const teacher = teachers.find(t => t.id === evaluation.teacherId);
        const teacherName = teacher ? teacher.teacherName : 'معلم غير معروف';
        const teacherPhone = teacher ? teacher.teacherPhone : '';

        const row = document.createElement('tr');
        row.setAttribute('data-evaluation-id', evaluation.id);

        // تحديد لون التقييم العام
        const ratingColor = this.getRatingColor(evaluation.overallRating);

        row.innerHTML = `
            <td>${teacherName}</td>
            <td>${evaluation.evaluationType}</td>
            <td>${app.formatDate(evaluation.evaluationDate)}</td>
            <td><span class="badge bg-${ratingColor}">${evaluation.overallRating}</span></td>
            <td>
                <div class="d-flex gap-1">
                    <button class="action-icon view-icon" onclick="evaluationManager.viewEvaluation('${evaluation.id}')" title="عرض">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="action-icon delete-icon" onclick="evaluationManager.deleteEvaluation('${evaluation.id}')" title="حذف">
                        <i class="bi bi-trash"></i>
                    </button>
                    ${teacherPhone ? `
                        <a href="https://wa.me/968${teacherPhone.replace(/^968/, '')}?text=مرحباً، نود إبلاغكم بتقييم أدائكم في ${evaluation.evaluationType}"
                           class="action-icon whatsapp-icon" target="_blank" title="واتساب">
                            <i class="bi bi-whatsapp"></i>
                        </a>
                    ` : ''}
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    }

    // الحصول على لون التقييم
    getRatingColor(rating) {
        const colors = {
            'ممتاز': 'success',
            'جيد جداً': 'primary',
            'جيد': 'info',
            'مقبول': 'warning',
            'ضعيف': 'danger'
        };
        return colors[rating] || 'secondary';
    }

    // عرض تفاصيل التقييم
    viewEvaluation(evaluationId) {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];
        const evaluation = evaluations.find(e => e.id === evaluationId);

        if (evaluation) {
            const teacher = teachers.find(t => t.id === evaluation.teacherId);
            const teacherName = teacher ? teacher.teacherName : 'معلم غير معروف';

            const detailsContent = document.getElementById('evaluationDetailsContent');
            if (detailsContent) {
                detailsContent.innerHTML = `
                    <div class="row g-3">
                        <div class="col-md-6">
                            <strong>المعلم:</strong> ${teacherName}
                        </div>
                        <div class="col-md-6">
                            <strong>نوع التقييم:</strong> ${evaluation.evaluationType}
                        </div>
                        <div class="col-md-6">
                            <strong>تاريخ التقييم:</strong> ${app.formatDate(evaluation.evaluationDate)}
                        </div>
                        <div class="col-md-6">
                            <strong>الفترة الزمنية:</strong> ${evaluation.evaluationPeriod}
                        </div>
                        <div class="col-12">
                            <hr>
                            <h6>تفاصيل التقييم:</h6>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <div class="p-3 border rounded">
                                        <strong>المهارات التدريسية:</strong><br>
                                        <span class="badge bg-${this.getRatingColor(evaluation.ratings.teachingSkills)}">${evaluation.ratings.teachingSkills}</span>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="p-3 border rounded">
                                        <strong>إدارة الفصل:</strong><br>
                                        <span class="badge bg-${this.getRatingColor(evaluation.ratings.classroomManagement)}">${evaluation.ratings.classroomManagement}</span>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="p-3 border rounded">
                                        <strong>مشاركة الطلاب:</strong><br>
                                        <span class="badge bg-${this.getRatingColor(evaluation.ratings.studentEngagement)}">${evaluation.ratings.studentEngagement}</span>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="p-3 border rounded">
                                        <strong>مهارات التواصل:</strong><br>
                                        <span class="badge bg-${this.getRatingColor(evaluation.ratings.communicationSkills)}">${evaluation.ratings.communicationSkills}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-12">
                            <strong>التقييم العام:</strong>
                            <span class="badge bg-${this.getRatingColor(evaluation.overallRating)} ms-2 fs-6">${evaluation.overallRating}</span>
                        </div>
                        ${evaluation.evaluationNotes ? `
                            <div class="col-12">
                                <strong>ملاحظات التقييم:</strong>
                                <p class="mt-2">${evaluation.evaluationNotes}</p>
                            </div>
                        ` : ''}
                        <div class="col-12">
                            <hr>
                            <small class="text-muted">
                                تم إنشاء التقييم: ${app.formatDate(evaluation.createdAt)}
                                ${evaluation.createdBy ? ` | بواسطة: ${evaluation.createdBy}` : ''}
                            </small>
                        </div>
                    </div>
                `;

                const modal = new bootstrap.Modal(document.getElementById('evaluationDetailsModal'));
                modal.show();
            }
        } else {
            app.showMessage('لم يتم العثور على التقييم', 'error');
        }
    }

    // حذف تقييم
    deleteEvaluation(evaluationId) {
        if (confirm('هل أنت متأكد من حذف هذا التقييم؟ سيتم حذف جميع بياناته.')) {
            const evaluations = app.loadData('teacherEvaluations') || [];
            const updatedEvaluations = evaluations.filter(e => e.id !== evaluationId);

            if (app.saveData('teacherEvaluations', updatedEvaluations)) {
                // إزالة الصف من الجدول
                const row = document.querySelector(`[data-evaluation-id="${evaluationId}"]`);
                if (row) {
                    row.remove();
                }

                this.updateStatistics();

                // التحقق من وجود تقييمات
                if (updatedEvaluations.length === 0) {
                    const noEvaluationsMessage = document.getElementById('noEvaluationsMessage');
                    if (noEvaluationsMessage) noEvaluationsMessage.style.display = 'block';
                }

                app.showMessage('تم حذف التقييم بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في حذف التقييم', 'error');
            }
        }
    }

    // تصفية التقييمات
    filterEvaluations() {
        const searchTerm = document.getElementById('searchEvaluations').value.toLowerCase();
        const selectedType = document.getElementById('filterEvaluationType').value;
        const rows = document.querySelectorAll('#evaluationsTableBody tr');

        rows.forEach(row => {
            const teacherName = row.cells[0].textContent.toLowerCase();
            const evaluationType = row.cells[1].textContent;
            const evaluationDate = row.cells[2].textContent.toLowerCase();
            const overallRating = row.cells[3].textContent.toLowerCase();

            const matchesSearch = !searchTerm ||
                teacherName.includes(searchTerm) ||
                evaluationType.toLowerCase().includes(searchTerm) ||
                evaluationDate.includes(searchTerm) ||
                overallRating.includes(searchTerm);

            const matchesType = !selectedType ||
                evaluationType === selectedType;

            row.style.display = (matchesSearch && matchesType) ? '' : 'none';
        });
    }

    // تحديث الإحصائيات
    updateStatistics() {
        const evaluations = app.loadData('teacherEvaluations') || [];

        // إجمالي التقييمات
        const totalEvaluations = evaluations.length;
        document.getElementById('totalEvaluations').textContent = totalEvaluations;

        // تصنيف التقييمات
        const ratingCounts = {
            'ممتاز': 0,
            'جيد جداً': 0,
            'جيد': 0,
            'مقبول': 0,
            'ضعيف': 0
        };

        evaluations.forEach(evaluation => {
            ratingCounts[evaluation.overallRating]++;
        });

        document.getElementById('excellentEvaluations').textContent = ratingCounts['ممتاز'];
        document.getElementById('goodEvaluations').textContent = ratingCounts['جيد جداً'] + ratingCounts['جيد'];
        document.getElementById('needsImprovement').textContent = ratingCounts['مقبول'] + ratingCounts['ضعيف'];
    }

    // تصدير التقييمات
    exportEvaluations() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];

        const exportData = {
            exportedAt: new Date().toISOString(),
            totalEvaluations: evaluations.length,
            evaluations: evaluations.map(evaluation => {
                const teacher = teachers.find(t => t.id === evaluation.teacherId);
                return {
                    teacherName: teacher ? teacher.teacherName : 'معلم غير معروف',
                    evaluationType: evaluation.evaluationType,
                    evaluationDate: evaluation.evaluationDate,
                    evaluationPeriod: evaluation.evaluationPeriod,
                    ratings: evaluation.ratings,
                    overallRating: evaluation.overallRating,
                    evaluationNotes: evaluation.evaluationNotes
                };
            })
        };

        app.exportData(exportData, `تقييمات_المعلمين_${new Date().toISOString().split('T')[0]}.json`);
    }

    // البحث في التقييمات
    searchEvaluations(query) {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];

        return evaluations.filter(evaluation => {
            const teacher = teachers.find(t => t.id === evaluation.teacherId);
            const teacherName = teacher ? teacher.teacherName : '';

            return teacherName.toLowerCase().includes(query.toLowerCase()) ||
                   evaluation.evaluationType.toLowerCase().includes(query.toLowerCase()) ||
                   evaluation.overallRating.toLowerCase().includes(query.toLowerCase());
        });
    }

    // الحصول على إحصائيات مفصلة
    getDetailedStatistics() {
        const evaluations = app.loadData('teacherEvaluations') || [];
        const teachers = app.loadData('schoolTeachers') || [];

        const stats = {
            total: evaluations.length,
            byRating: {},
            byType: {},
            byTeacher: {},
            averageRating: 0,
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

        // إحصائيات حسب المعلم
        evaluations.forEach(e => {
            const teacher = teachers.find(t => t.id === e.teacherId);
            const teacherName = teacher ? teacher.teacherName : 'معلم غير معروف';
            stats.byTeacher[teacherName] = (stats.byTeacher[teacherName] || 0) + 1;
        });

        // حساب متوسط التقييم
        const ratingValues = { 'ممتاز': 4, 'جيد جداً': 3, 'جيد': 2, 'مقبول': 1, 'ضعيف': 0 };
        const totalScore = evaluations.reduce((sum, e) => sum + ratingValues[e.overallRating], 0);
        stats.averageRating = evaluations.length > 0 ? (totalScore / evaluations.length).toFixed(2) : 0;

        return stats;
    }
}

// تهيئة مدير تقييمات المعلمين
const evaluationManager = new TeacherEvaluationManager();

// دوال مساعدة للاستخدام العام
window.TeacherEvaluationManager = TeacherEvaluationManager;
window.evaluationManager = evaluationManager;