// نظام إدارة السجلات الإدارية
class AdministrativeRecordsManager {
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
            { id: 'academicAchievementForm', category: 'academic-achievement', container: 'achievementFiles' },
            { id: 'parentsCouncilForm', category: 'parents-council', container: 'councilFiles' },
            { id: 'professionalDevelopmentForm', category: 'professional-development', container: 'developmentFiles' },
            { id: 'selfEvaluationForm', category: 'self-evaluation', container: 'evaluationFiles' },
            { id: 'schoolPerformanceForm', category: 'school-performance', container: 'performanceFiles' },
            { id: 'technologyPackageForm', category: 'technology-package', container: 'technologyFiles' }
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
        const titleInput = document.getElementById(`${this.getFormPrefix(category)}Title`);
        const dateInput = document.getElementById(`${this.getFormPrefix(category)}Date`);
        const fileInput = document.getElementById(`${this.getFormPrefix(category)}File`);
        const noteInput = document.getElementById('directorNote');

        const title = titleInput.value.trim();
        const date = dateInput.value;
        const file = fileInput.files[0];
        const note = noteInput.value.trim();

        if (!title || !date || !file) {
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
                title: title,
                date: date,
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type,
                fileData: e.target.result,
                directorNote: note,
                uploadedAt: new Date().toISOString(),
                uploadedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
            };

            // حفظ الملف
            this.saveFile(fileData);

            // تحديث العرض
            this.addFileToContainer(fileData, containerId);

            // إعادة تعيين النموذج
            titleInput.value = '';
            dateInput.value = '';
            fileInput.value = '';
            noteInput.value = '';

            app.showMessage('تم رفع الملف بنجاح!', 'success');
        };

        reader.readAsDataURL(file);
    }

    // حفظ الملف في Local Storage
    saveFile(fileData) {
        const files = app.loadData('administrativeRecords') || [];
        files.push(fileData);
        app.saveData('administrativeRecords', files);
    }

    // تحميل جميع الملفات
    loadAllFiles() {
        const files = app.loadData('administrativeRecords') || [];
        const categories = [
            { category: 'academic-achievement', container: 'achievementFiles' },
            { category: 'parents-council', container: 'councilFiles' },
            { category: 'professional-development', container: 'developmentFiles' },
            { category: 'self-evaluation', container: 'evaluationFiles' },
            { category: 'school-performance', container: 'performanceFiles' },
            { category: 'technology-package', container: 'technologyFiles' }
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
                            <small class="text-muted">${fileData.title}</small>
                        </div>
                    </div>
                    <div class="mb-2">
                        <small class="text-muted d-block">
                            <i class="bi bi-calendar me-1"></i>
                            ${app.formatDate(fileData.date)}
                        </small>
                        <small class="text-muted d-block">
                            <i class="bi bi-file-binary me-1"></i>
                            ${app.formatFileSize(fileData.fileSize)}
                        </small>
                        ${fileData.directorNote ? `
                        <small class="text-muted d-block">
                            <i class="bi bi-chat-quote me-1"></i>
                            ملاحظة مدير عام: ${fileData.directorNote}
                        </small>
                        ` : ''}
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary" onclick="administrativeRecordsManager.viewFile('${fileData.id}')">
                            <i class="bi bi-eye me-1"></i>
                            عرض
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="administrativeRecordsManager.deleteFile('${fileData.id}', '${containerId}')">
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
        const files = app.loadData('administrativeRecords') || [];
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
                            <strong>العنوان:</strong> ${file.title} |
                            <strong>التاريخ:</strong> ${app.formatDate(file.date)} |
                            <strong>تاريخ الرفع:</strong> ${app.formatDate(file.uploadedAt)}
                        </p>
                        ${file.directorNote ? `<p class="mb-0"><strong>ملاحظة مدير عام:</strong> ${file.directorNote}</p>` : ''}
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
            const files = app.loadData('administrativeRecords') || [];
            const updatedFiles = files.filter(f => f.id !== fileId);

            if (app.saveData('administrativeRecords', updatedFiles)) {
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
            'academic-achievement': 'achievement',
            'parents-council': 'council',
            'professional-development': 'development',
            'self-evaluation': 'evaluation',
            'school-performance': 'performance',
            'technology-package': 'technology'
        };
        return prefixes[category] || category;
    }

    // البحث في الملفات
    searchFiles(query) {
        const files = app.loadData('administrativeRecords') || [];
        return files.filter(file =>
            file.fileName.toLowerCase().includes(query.toLowerCase()) ||
            file.title.toLowerCase().includes(query.toLowerCase()) ||
            file.directorNote.toLowerCase().includes(query.toLowerCase())
        );
    }

    // تصدير الملفات
    exportFiles(category = null) {
        const files = app.loadData('administrativeRecords') || [];
        const filesToExport = category ? files.filter(f => f.category === category) : files;

        const exportData = {
            exportedAt: new Date().toISOString(),
            totalFiles: filesToExport.length,
            category: category || 'all',
            files: filesToExport.map(file => ({
                fileName: file.fileName,
                title: file.title,
                date: file.date,
                directorNote: file.directorNote,
                uploadedAt: file.uploadedAt,
                fileSize: file.fileSize
            }))
        };

        app.exportData(exportData, `السجلات_الإدارية_${category || 'الكل'}_${new Date().toISOString().split('T')[0]}.json`);
    }

    // إحصائيات الملفات
    getStatistics() {
        const files = app.loadData('administrativeRecords') || [];
        const stats = {
            total: files.length,
            byCategory: {},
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

        return stats;
    }
}

// تهيئة مدير السجلات الإدارية
const administrativeRecordsManager = new AdministrativeRecordsManager();

// دوال مساعدة للاستخدام العام
window.AdministrativeRecordsManager = AdministrativeRecordsManager;
window.administrativeRecordsManager = administrativeRecordsManager;