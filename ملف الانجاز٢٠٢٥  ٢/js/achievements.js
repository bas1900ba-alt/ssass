// نظام إدارة ملف الإنجاز
class AchievementsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAllFiles();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // نماذج رفع الملفات
        const forms = [
            { id: 'trialTestForm', category: 'trial-test', container: 'trialTestFiles' },
            { id: 'studentNotebookForm', category: 'student-notebook', container: 'studentNotebookFiles' },
            { id: 'subjectSummaryForm', category: 'subject-summary', container: 'subjectSummaryFiles' },
            { id: 'electronicActivityForm', category: 'electronic-activities', container: 'electronicActivityFiles' },
            { id: 'modelLessonForm', category: 'model-lessons', container: 'modelLessonFiles' },
            { id: 'professionalDevelopmentForm', category: 'professional-development', container: 'professionalDevelopmentFiles' },
            { id: 'schoolInitiativeForm', category: 'school-initiatives', container: 'schoolInitiativeFiles' },
            { id: 'communityInitiativeForm', category: 'community-initiatives', container: 'communityInitiativeFiles' },
            { id: 'otherForm', category: 'other', container: 'otherFiles' }
        ];

        forms.forEach(form => {
            const formElement = document.getElementById(form.id);
            if (formElement) {
                formElement.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleFileUpload(form.category, form.container);
                });
            }
        });
    }

    // التعامل مع رفع الملفات
    handleFileUpload(category, containerId) {
        const teacherInput = document.getElementById(`${this.getFormPrefix(category)}Teacher`);
        const subjectInput = document.getElementById(`${this.getFormPrefix(category)}Subject`);
        const fileInput = document.getElementById(`${this.getFormPrefix(category)}File`);

        const teacher = teacherInput.value.trim();
        const subject = subjectInput.value.trim();
        const file = fileInput.files[0];

        if (!teacher || !subject || !file) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        if (file.type !== 'application/pdf') {
            app.showMessage('يجب أن يكون الملف من نوع PDF', 'error');
            return;
        }

        // قراءة الملف
        const reader = new FileReader();
        reader.onload = (e) => {
            const fileData = {
                id: app.generateId(),
                category: category,
                teacher: teacher,
                subject: subject,
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type,
                fileData: e.target.result,
                uploadedAt: new Date().toISOString(),
                uploadedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
            };

            // حفظ الملف
            this.saveFile(fileData);

            // تحديث العرض
            this.addFileToContainer(fileData, containerId);

            // إعادة تعيين النموذج
            teacherInput.value = '';
            subjectInput.value = '';
            fileInput.value = '';

            app.showMessage('تم رفع الملف بنجاح!', 'success');
        };

        reader.readAsDataURL(file);
    }

    // حفظ الملف في Local Storage
    saveFile(fileData) {
        const files = app.loadData('achievementFiles') || [];
        files.push(fileData);
        app.saveData('achievementFiles', files);
    }

    // تحميل جميع الملفات
    loadAllFiles() {
        const files = app.loadData('achievementFiles') || [];
        const categories = [
            { category: 'trial-test', container: 'trialTestFiles' },
            { category: 'student-notebook', container: 'studentNotebookFiles' },
            { category: 'subject-summary', container: 'subjectSummaryFiles' },
            { category: 'electronic-activities', container: 'electronicActivityFiles' },
            { category: 'model-lessons', container: 'modelLessonFiles' },
            { category: 'professional-development', container: 'professionalDevelopmentFiles' },
            { category: 'school-initiatives', container: 'schoolInitiativeFiles' },
            { category: 'community-initiatives', container: 'communityInitiativeFiles' },
            { category: 'other', container: 'otherFiles' }
        ];

        categories.forEach(cat => {
            const container = document.getElementById(cat.container);
            if (container) {
                container.innerHTML = '';
                const categoryFiles = files.filter(file => file.category === cat.category);
                categoryFiles.forEach(file => {
                    this.addFileToContainer(file, cat.container);
                });
            }
        });
    }

    // إضافة ملف إلى الحاوي
    addFileToContainer(fileData, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const fileCard = document.createElement('div');
        fileCard.className = 'col-md-6 col-lg-4';
        fileCard.setAttribute('data-file-id', fileData.id);

        fileCard.innerHTML = `
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center mb-2">
                        <i class="bi bi-file-earmark-pdf text-danger me-2" style="font-size: 1.5rem;"></i>
                        <div class="flex-grow-1">
                            <h6 class="card-title mb-1">${fileData.fileName}</h6>
                            <small class="text-muted">${fileData.subject}</small>
                        </div>
                    </div>
                    <div class="mb-2">
                        <small class="text-muted d-block">
                            <i class="bi bi-person me-1"></i>
                            ${fileData.teacher}
                        </small>
                        <small class="text-muted d-block">
                            <i class="bi bi-calendar me-1"></i>
                            ${app.formatDate(fileData.uploadedAt)}
                        </small>
                        <small class="text-muted d-block">
                            <i class="bi bi-file-binary me-1"></i>
                            ${app.formatFileSize(fileData.fileSize)}
                        </small>
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary" onclick="achievementsManager.viewFile('${fileData.id}')">
                            <i class="bi bi-eye me-1"></i>
                            عرض
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="achievementsManager.deleteFile('${fileData.id}', '${containerId}')">
                            <i class="bi bi-trash me-1"></i>
                            حذف
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.appendChild(fileCard);
    }

    // عرض الملف
    viewFile(fileId) {
        const files = app.loadData('achievementFiles') || [];
        const file = files.find(f => f.id === fileId);

        if (file) {
            // فتح الملف في نافذة جديدة
            const newWindow = window.open();
            newWindow.document.write(`
                <!DOCTYPE html>
                <html lang="ar" dir="rtl">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${file.fileName}</title>
                    <style>
                        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; direction: rtl; }
                        .header { background: #f8f9fa; padding: 15px; border-bottom: 1px solid #dee2e6; }
                        iframe { width: 100%; height: calc(100vh - 100px); border: none; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h4>${file.fileName}</h4>
                        <p class="mb-0">
                            <strong>المعلم:</strong> ${file.teacher} |
                            <strong>المادة:</strong> ${file.subject} |
                            <strong>تاريخ الرفع:</strong> ${app.formatDate(file.uploadedAt)}
                        </p>
                    </div>
                    <iframe src="${file.fileData}"></iframe>
                </body>
                </html>
            `);
        } else {
            app.showMessage('لم يتم العثور على الملف', 'error');
        }
    }

    // حذف الملف
    deleteFile(fileId, containerId) {
        if (confirm('هل أنت متأكد من حذف هذا الملف؟')) {
            const files = app.loadData('achievementFiles') || [];
            const updatedFiles = files.filter(f => f.id !== fileId);

            if (app.saveData('achievementFiles', updatedFiles)) {
                // إزالة العنصر من الواجهة
                const fileCard = document.querySelector(`[data-file-id="${fileId}"]`);
                if (fileCard) {
                    fileCard.remove();
                }

                app.showMessage('تم حذف الملف بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في حذف الملف', 'error');
            }
        }
    }

    // الحصول على بادئة النموذج
    getFormPrefix(category) {
        const prefixes = {
            'trial-test': 'trialTest',
            'student-notebook': 'notebook',
            'subject-summary': 'summary',
            'electronic-activities': 'activity',
            'model-lessons': 'lesson',
            'professional-development': 'development',
            'school-initiatives': 'initiative',
            'community-initiatives': 'community',
            'other': 'other'
        };
        return prefixes[category] || category;
    }

    // البحث في الملفات
    searchFiles(query) {
        const files = app.loadData('achievementFiles') || [];
        return files.filter(file =>
            file.fileName.toLowerCase().includes(query.toLowerCase()) ||
            file.teacher.toLowerCase().includes(query.toLowerCase()) ||
            file.subject.toLowerCase().includes(query.toLowerCase())
        );
    }

    // تصدير الملفات
    exportFiles(category = null) {
        const files = app.loadData('achievementFiles') || [];
        const filesToExport = category ? files.filter(f => f.category === category) : files;

        const exportData = {
            exportedAt: new Date().toISOString(),
            totalFiles: filesToExport.length,
            category: category || 'all',
            files: filesToExport.map(file => ({
                fileName: file.fileName,
                teacher: file.teacher,
                subject: file.subject,
                uploadedAt: file.uploadedAt,
                fileSize: file.fileSize
            }))
        };

        app.exportData(exportData, `ملفات_الإنجاز_${category || 'الكل'}_${new Date().toISOString().split('T')[0]}.json`);
    }

    // إحصائيات الملفات
    getStatistics() {
        const files = app.loadData('achievementFiles') || [];
        const stats = {
            total: files.length,
            byCategory: {},
            byTeacher: {},
            recentUploads: files.filter(f => {
                const uploadDate = new Date(f.uploadedAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return uploadDate >= weekAgo;
            }).length
        };

        // إحصائيات حسب الفئة
        files.forEach(file => {
            stats.byCategory[file.category] = (stats.byCategory[file.category] || 0) + 1;
        });

        // إحصائيات حسب المعلم
        files.forEach(file => {
            stats.byTeacher[file.teacher] = (stats.byTeacher[file.teacher] || 0) + 1;
        });

        return stats;
    }
}

// تهيئة مدير الإنجازات
const achievementsManager = new AchievementsManager();

// دوال مساعدة للاستخدام العام
window.AchievementsManager = AchievementsManager;
window.achievementsManager = achievementsManager;