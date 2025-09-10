// نظام إدارة المعلمين
class TeachersManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTeachers();
        this.loadViolations();
        this.updateStatistics();
    }

    // تحديث الإحصائيات بعد تحميل المخالفات
    updateStatisticsAfterLoad() {
        this.updateStatistics();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // نموذج إضافة معلم
        const teacherForm = document.getElementById('teacherForm');
        if (teacherForm) {
            teacherForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTeacher();
            });
        }

        // نموذج إضافة مخالفة
        const violationForm = document.getElementById('violationForm');
        if (violationForm) {
            violationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addViolation();
            });
        }

        // البحث والتصفية للمعلمين
        const searchInput = document.getElementById('searchTeachers');
        const filterSelect = document.getElementById('filterPosition');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterTeachers());
        }

        if (filterSelect) {
            filterSelect.addEventListener('change', () => this.filterTeachers());
        }

        // البحث والتصفية للمخالفات
        const searchViolations = document.getElementById('searchViolations');
        const filterViolationType = document.getElementById('filterViolationType');

        if (searchViolations) {
            searchViolations.addEventListener('input', () => this.filterViolations());
        }

        if (filterViolationType) {
            filterViolationType.addEventListener('change', () => this.filterViolations());
        }

        // التحقق من صلاحيات المستخدم وتعطيل الزر إذا لزم الأمر
        this.checkUserPermissions();
    }

    // التحقق من صلاحيات المستخدم
    checkUserPermissions() {
        const addButton = document.querySelector('#teacherForm button[type="submit"]');
        if (addButton) {
            if (!auth.currentUser) {
                addButton.disabled = true;
                addButton.textContent = 'يرجى تسجيل الدخول أولاً';
                addButton.style.opacity = '0.6';
            } else {
                addButton.disabled = false;
                addButton.textContent = 'إضافة المعلم';
                addButton.style.opacity = '1';
            }
        }
    }

    // إضافة معلم جديد
    addTeacher() {
        // التحقق من تسجيل الدخول
        if (!auth.currentUser) {
            app.showMessage('يرجى تسجيل الدخول أولاً لإضافة معلم', 'error');
            setTimeout(() => {
                window.location.href = '../login.html';
            }, 2000);
            return;
        }

        const teacherName = document.getElementById('teacherName').value.trim();
        const teacherId = document.getElementById('teacherId').value.trim();
        const teacherSpecialization = document.getElementById('teacherSpecialization').value.trim();
        const teacherPosition = document.getElementById('teacherPosition').value;
        const teacherPhone = document.getElementById('teacherPhone').value.trim();
        const teacherEmail = document.getElementById('teacherEmail').value.trim();
        const teacherJoinDate = document.getElementById('teacherJoinDate').value;
        const teacherQualification = document.getElementById('teacherQualification').value;
        const teacherNotes = document.getElementById('teacherNotes').value.trim();

        if (!teacherName || !teacherId || !teacherSpecialization || !teacherPosition) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // التحقق من عدم تكرار الرقم الوظيفي
        const existingTeachers = app.loadData('schoolTeachers') || [];
        if (existingTeachers.find(t => t.teacherId === teacherId)) {
            app.showMessage('الرقم الوظيفي موجود بالفعل', 'error');
            return;
        }

        const teacher = {
            id: app.generateId(),
            teacherName: teacherName,
            teacherId: teacherId,
            teacherSpecialization: teacherSpecialization,
            teacherPosition: teacherPosition,
            teacherPhone: teacherPhone,
            teacherEmail: teacherEmail,
            teacherJoinDate: teacherJoinDate,
            teacherQualification: teacherQualification,
            teacherNotes: teacherNotes,
            createdAt: new Date().toISOString(),
            createdBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        // حفظ المعلم
        this.saveTeacher(teacher);

        // تحديث العرض
        this.addTeacherToTable(teacher);
        this.updateStatistics();

        // إعادة تعيين النموذج
        document.getElementById('teacherForm').reset();

        app.showMessage('تم إضافة المعلم بنجاح', 'success');
    }

    // حفظ المعلم في Local Storage
    saveTeacher(teacher) {
        const teachers = app.loadData('schoolTeachers') || [];
        teachers.push(teacher);
        app.saveData('schoolTeachers', teachers);
    }

    // تحميل جميع المعلمين
    loadTeachers() {
        const teachers = app.loadData('schoolTeachers') || [];
        const tableBody = document.getElementById('teachersTableBody');
        const noTeachersMessage = document.getElementById('noTeachersMessage');

        if (tableBody) {
            tableBody.innerHTML = '';

            if (teachers.length === 0) {
                if (noTeachersMessage) noTeachersMessage.style.display = 'block';
                return;
            }

            if (noTeachersMessage) noTeachersMessage.style.display = 'none';

            // ترتيب المعلمين حسب الاسم
            teachers.sort((a, b) => a.teacherName.localeCompare(b.teacherName));

            teachers.forEach(teacher => {
                this.addTeacherToTable(teacher);
            });
        }
    }

    // إضافة معلم إلى الجدول
    addTeacherToTable(teacher) {
        const tableBody = document.getElementById('teachersTableBody');
        if (!tableBody) return;

        const row = document.createElement('tr');
        row.setAttribute('data-teacher-id', teacher.id);

        row.innerHTML = `
            <td>${teacher.teacherName}</td>
            <td>${teacher.teacherId}</td>
            <td>${teacher.teacherSpecialization}</td>
            <td>${teacher.teacherPosition}</td>
            <td>${teacher.teacherPhone || '-'}</td>
            <td>
                <div class="d-flex gap-1">
                    <button class="action-icon view-icon" onclick="teachersManager.viewTeacher('${teacher.id}')" title="عرض">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="action-icon edit-icon" onclick="teachersManager.editTeacher('${teacher.id}')" title="تعديل">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="action-icon delete-icon" onclick="teachersManager.deleteTeacher('${teacher.id}')" title="حذف">
                        <i class="bi bi-trash"></i>
                    </button>
                    ${teacher.teacherPhone ? `
                        <button class="action-icon send-icon" onclick="teachersManager.sendWhatsAppMessage('${teacher.id}')" title="إرسال من قالب">
                            <i class="bi bi-send"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    }

    // عرض تفاصيل المعلم
    viewTeacher(teacherId) {
        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.id === teacherId);

        if (teacher) {
            const detailsContent = document.getElementById('teacherDetailsContent');
            if (detailsContent) {
                detailsContent.innerHTML = `
                    <div class="row g-3">
                        <div class="col-md-6">
                            <strong>الاسم:</strong> ${teacher.teacherName}
                        </div>
                        <div class="col-md-6">
                            <strong>الرقم الوظيفي:</strong> ${teacher.teacherId}
                        </div>
                        <div class="col-md-6">
                            <strong>التخصص:</strong> ${teacher.teacherSpecialization}
                        </div>
                        <div class="col-md-6">
                            <strong>المنصب:</strong> ${teacher.teacherPosition}
                        </div>
                        <div class="col-md-6">
                            <strong>رقم الهاتف:</strong> ${teacher.teacherPhone || 'غير محدد'}
                        </div>
                        <div class="col-md-6">
                            <strong>البريد الإلكتروني:</strong> ${teacher.teacherEmail || 'غير محدد'}
                        </div>
                        <div class="col-md-6">
                            <strong>تاريخ التوظيف:</strong> ${teacher.teacherJoinDate ? app.formatDate(teacher.teacherJoinDate) : 'غير محدد'}
                        </div>
                        <div class="col-md-6">
                            <strong>المؤهل العلمي:</strong> ${teacher.teacherQualification || 'غير محدد'}
                        </div>
                        ${teacher.teacherNotes ? `
                            <div class="col-12">
                                <strong>ملاحظات:</strong>
                                <p class="mt-2">${teacher.teacherNotes}</p>
                            </div>
                        ` : ''}
                        <div class="col-12">
                            <hr>
                            <small class="text-muted">
                                تم إنشاء السجل: ${app.formatDate(teacher.createdAt)}
                                ${teacher.createdBy ? ` | بواسطة: ${teacher.createdBy}` : ''}
                            </small>
                        </div>
                    </div>
                `;

                const modal = new bootstrap.Modal(document.getElementById('teacherDetailsModal'));
                modal.show();
            }
        } else {
            app.showMessage('لم يتم العثور على المعلم', 'error');
        }
    }

    // تعديل معلم
    editTeacher(teacherId) {
        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.id === teacherId);

        if (teacher) {
            // ملء النموذج
            document.getElementById('editTeacherId').value = teacher.id;
            document.getElementById('editTeacherName').value = teacher.teacherName;
            document.getElementById('editTeacherId').value = teacher.teacherId;
            document.getElementById('editTeacherSpecialization').value = teacher.teacherSpecialization;
            document.getElementById('editTeacherPosition').value = teacher.teacherPosition;
            document.getElementById('editTeacherPhone').value = teacher.teacherPhone || '';
            document.getElementById('editTeacherEmail').value = teacher.teacherEmail || '';
            document.getElementById('editTeacherJoinDate').value = teacher.teacherJoinDate || '';
            document.getElementById('editTeacherQualification').value = teacher.teacherQualification || '';
            document.getElementById('editTeacherNotes').value = teacher.teacherNotes || '';

            // عرض النافذة المنبثقة
            const modal = new bootstrap.Modal(document.getElementById('editTeacherModal'));
            modal.show();
        } else {
            app.showMessage('لم يتم العثور على المعلم', 'error');
        }
    }

    // حفظ التعديلات
    saveEditedTeacher() {
        const teacherId = document.getElementById('editTeacherId').value;
        const teacherName = document.getElementById('editTeacherName').value.trim();
        const teacherIdValue = document.getElementById('editTeacherId').value.trim();
        const teacherSpecialization = document.getElementById('editTeacherSpecialization').value.trim();
        const teacherPosition = document.getElementById('editTeacherPosition').value;
        const teacherPhone = document.getElementById('editTeacherPhone').value.trim();
        const teacherEmail = document.getElementById('editTeacherEmail').value.trim();
        const teacherJoinDate = document.getElementById('editTeacherJoinDate').value;
        const teacherQualification = document.getElementById('editTeacherQualification').value;
        const teacherNotes = document.getElementById('editTeacherNotes').value.trim();

        if (!teacherName || !teacherIdValue || !teacherSpecialization || !teacherPosition) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        const teachers = app.loadData('schoolTeachers') || [];
        const teacherIndex = teachers.findIndex(t => t.id === teacherId);

        if (teacherIndex !== -1) {
            // التحقق من عدم تكرار الرقم الوظيفي (مع استثناء المعلم الحالي)
            if (teachers.find(t => t.teacherId === teacherIdValue && t.id !== teacherId)) {
                app.showMessage('الرقم الوظيفي موجود بالفعل', 'error');
                return;
            }

            teachers[teacherIndex] = {
                ...teachers[teacherIndex],
                teacherName: teacherName,
                teacherId: teacherIdValue,
                teacherSpecialization: teacherSpecialization,
                teacherPosition: teacherPosition,
                teacherPhone: teacherPhone,
                teacherEmail: teacherEmail,
                teacherJoinDate: teacherJoinDate,
                teacherQualification: teacherQualification,
                teacherNotes: teacherNotes,
                updatedAt: new Date().toISOString(),
                updatedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
            };

            app.saveData('schoolTeachers', teachers);

            // تحديث العرض
            this.loadTeachers();
            this.updateStatistics();

            // إغلاق النافذة المنبثقة
            const modal = bootstrap.Modal.getInstance(document.getElementById('editTeacherModal'));
            modal.hide();

            app.showMessage('تم حفظ التغييرات بنجاح', 'success');
        } else {
            app.showMessage('حدث خطأ في حفظ التغييرات', 'error');
        }
    }

    // حذف معلم
    deleteTeacher(teacherId) {
        if (confirm('هل أنت متأكد من حذف هذا المعلم؟ سيتم حذف جميع بياناته.')) {
            const teachers = app.loadData('schoolTeachers') || [];
            const updatedTeachers = teachers.filter(t => t.id !== teacherId);

            if (app.saveData('schoolTeachers', updatedTeachers)) {
                // إزالة الصف من الجدول
                const row = document.querySelector(`[data-teacher-id="${teacherId}"]`);
                if (row) {
                    row.remove();
                }

                this.updateStatistics();

                // التحقق من وجود معلمين
                if (updatedTeachers.length === 0) {
                    const noTeachersMessage = document.getElementById('noTeachersMessage');
                    if (noTeachersMessage) noTeachersMessage.style.display = 'block';
                }

                app.showMessage('تم حذف المعلم بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في حذف المعلم', 'error');
            }
        }
    }

    // تصفية المعلمين
    filterTeachers() {
        const searchTerm = document.getElementById('searchTeachers').value.toLowerCase();
        const selectedPosition = document.getElementById('filterPosition').value;
        const rows = document.querySelectorAll('#teachersTableBody tr');

        rows.forEach(row => {
            const teacherName = row.cells[0].textContent.toLowerCase();
            const teacherId = row.cells[1].textContent.toLowerCase();
            const specialization = row.cells[2].textContent.toLowerCase();
            const position = row.cells[3].textContent;

            const matchesSearch = !searchTerm ||
                teacherName.includes(searchTerm) ||
                teacherId.includes(searchTerm) ||
                specialization.includes(searchTerm);

            const matchesPosition = !selectedPosition ||
                position === selectedPosition;

            row.style.display = (matchesSearch && matchesPosition) ? '' : 'none';
        });
    }

    // تحديث الإحصائيات
    updateStatistics() {
        const teachers = app.loadData('schoolTeachers') || [];
        const violations = app.loadData('teacherViolations') || [];

        // إحصائيات المعلمين
        const totalTeachers = teachers.length;
        document.getElementById('totalTeachers').textContent = totalTeachers;

        const teachersCount = teachers.filter(t => t.teacherPosition === 'معلم' || t.teacherPosition === 'معلم اول').length;
        const specialistsCount = teachers.filter(t => t.teacherPosition.includes('أخصائي')).length;
        const managementCount = teachers.filter(t =>
            t.teacherPosition === 'مديرة مدرسة' ||
            t.teacherPosition === 'مساعدة مديرة' ||
            t.teacherPosition === 'منسق شؤون مدرسية'
        ).length;

        document.getElementById('teachersCount').textContent = teachersCount;
        document.getElementById('specialistsCount').textContent = specialistsCount;
        document.getElementById('managementCount').textContent = managementCount;

        // إحصائيات المخالفات
        const totalViolations = violations.length;
        document.getElementById('totalViolations').textContent = totalViolations;

        // مخالفات هذا الشهر
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const thisMonthViolations = violations.filter(v => {
            const violationDate = new Date(v.violationDate);
            return violationDate.getMonth() === currentMonth && violationDate.getFullYear() === currentYear;
        }).length;
        document.getElementById('thisMonthViolations').textContent = thisMonthViolations;

        // أكثر المخالفات شيوعاً
        if (violations.length > 0) {
            const violationCounts = {};
            violations.forEach(v => {
                violationCounts[v.violationType] = (violationCounts[v.violationType] || 0) + 1;
            });

            const mostCommon = Object.entries(violationCounts).reduce((a, b) =>
                violationCounts[a[0]] > violationCounts[b[0]] ? a : b
            );

            document.getElementById('mostCommonViolation').textContent = mostCommon[0];
        } else {
            document.getElementById('mostCommonViolation').textContent = 'لا توجد';
        }
    }


    // إرسال رسالة واتساب من قالب
    sendWhatsAppMessage(teacherId) {
        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.id === teacherId);

        if (!teacher) return;

        if (!teacher.teacherPhone) {
            app.showMessage('لا يوجد رقم هاتف مسجل لهذا المعلم', 'error');
            return;
        }

        // فتح نافذة اختيار القالب
        this.showTemplateSelector(teacher);
    }

    // عرض نافذة اختيار القالب
    showTemplateSelector(teacher) {
        // إنشاء نافذة منبثقة لاختيار القالب
        const templates = this.getTeacherTemplates();
        const modalHtml = `
            <div class="modal fade" id="templateSelectorModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">اختر قالب الرسالة لـ ${teacher.teacherName}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row g-3">
                                ${templates.map((template, index) => `
                                    <div class="col-md-6">
                                        <div class="card h-100">
                                            <div class="card-body">
                                                <h6 class="card-title">${template.name}</h6>
                                                <p class="card-text small">${template.content}</p>
                                                <button class="btn btn-success btn-sm w-100" onclick="teachersManager.sendTemplateMessage('${teacher.id}', ${index})">
                                                    <i class="bi bi-send me-1"></i>
                                                    إرسال هذا القالب
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // إضافة النافذة المنبثقة إلى الصفحة
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // إظهار النافذة المنبثقة
        const modal = new bootstrap.Modal(document.getElementById('templateSelectorModal'));
        modal.show();

        // إزالة النافذة المنبثقة عند الإغلاق
        document.getElementById('templateSelectorModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('templateSelectorModal').remove();
        });
    }

    // الحصول على قوالب المعلمين
    getTeacherTemplates() {
        return [
            {
                name: 'إشعار بالاجتماع',
                content: 'عزيزي المعلم [اسم المعلم]، نود إبلاغكم بعقد اجتماع للمعلمين يوم [التاريخ] في [المكان] الساعة [الوقت].'
            },
            {
                name: 'تذكير بالمهام',
                content: 'عزيزي المعلم [اسم المعلم]، نذكركم بضرورة تسليم [المهمة] قبل تاريخ [التاريخ].'
            },
            {
                name: 'إشعار بالتدريب',
                content: 'عزيزي المعلم [اسم المعلم]، تم ترشيحكم للمشاركة في برنامج تدريبي بعنوان [عنوان البرنامج] يوم [التاريخ].'
            },
            {
                name: 'شكر وتقدير',
                content: 'عزيزي المعلم [اسم المعلم]، نشكركم على جهودكم المبذولة في [المجال] ونقدر مساهمتكم في نجاح المدرسة.'
            },
            {
                name: 'إشعار بالإجازة',
                content: 'عزيزي المعلم [اسم المعلم]، تمت الموافقة على طلب إجازتكم لمدة [عدد الأيام] يوماً بدءاً من [تاريخ البداية].'
            },
            {
                name: 'تذكير بالتقييم',
                content: 'عزيزي المعلم [اسم المعلم]، يرجى إكمال تقييم الطلاب للفصل [رقم الفصل] قبل نهاية الأسبوع.'
            }
        ];
    }

    // إرسال رسالة من قالب محدد
    sendTemplateMessage(teacherId, templateIndex) {
        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.id === teacherId);

        if (!teacher) return;

        const templates = this.getTeacherTemplates();
        const template = templates[templateIndex];

        if (!template) return;

        // استبدال العناصر النائبة
        let message = template.content
            .replace('[اسم المعلم]', teacher.teacherName)
            .replace('[التخصص]', teacher.teacherSpecialization)
            .replace('[المنصب]', teacher.teacherPosition);

        // ترميز الرسالة للرابط
        const encodedMessage = encodeURIComponent(message);

        // إنشاء رابط واتساب
        const whatsappUrl = `https://wa.me/968${teacherPhone.replace(/^968/, '')}?text=${encodedMessage}`;

        // فتح واتساب
        window.open(whatsappUrl, '_blank');

        // إغلاق النافذة المنبثقة
        const modal = bootstrap.Modal.getInstance(document.getElementById('templateSelectorModal'));
        if (modal) {
            modal.hide();
        }

        app.showMessage('تم فتح واتساب مع الرسالة المعدة مسبقاً', 'success');
    }

    // تصدير بيانات المعلمين
    exportTeachers() {
        const teachers = app.loadData('schoolTeachers') || [];

        const exportData = {
            exportedAt: new Date().toISOString(),
            totalTeachers: teachers.length,
            teachers: teachers.map(t => ({
                teacherName: t.teacherName,
                teacherId: t.teacherId,
                teacherSpecialization: t.teacherSpecialization,
                teacherPosition: t.teacherPosition,
                teacherPhone: t.teacherPhone,
                teacherEmail: t.teacherEmail,
                teacherJoinDate: t.teacherJoinDate,
                teacherQualification: t.teacherQualification
            }))
        };

        app.exportData(exportData, `بيانات_المعلمين_${new Date().toISOString().split('T')[0]}.json`);
    }

    // البحث في المعلمين
    searchTeachers(query) {
        const teachers = app.loadData('schoolTeachers') || [];
        return teachers.filter(teacher =>
            teacher.teacherName.toLowerCase().includes(query.toLowerCase()) ||
            teacher.teacherId.toLowerCase().includes(query.toLowerCase()) ||
            teacher.teacherSpecialization.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات مفصلة
    getDetailedStatistics() {
        const teachers = app.loadData('schoolTeachers') || [];

        const stats = {
            total: teachers.length,
            byPosition: {},
            bySpecialization: {},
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

        // إحصائيات حسب التخصص
        teachers.forEach(t => {
            stats.bySpecialization[t.teacherSpecialization] = (stats.bySpecialization[t.teacherSpecialization] || 0) + 1;
        });

        // إحصائيات حسب المؤهل
        teachers.forEach(t => {
            if (t.teacherQualification) {
                stats.byQualification[t.teacherQualification] = (stats.byQualification[t.teacherQualification] || 0) + 1;
            }
        });

        return stats;
    }

    // إضافة مخالفة جديدة
    addViolation() {
        const teacherName = document.getElementById('violationTeacherName').value.trim();
        const teacherPhone = document.getElementById('violationTeacherPhone').value.trim();
        const violationType = document.getElementById('violationType').value;
        const violationNotes = document.getElementById('violationNotes').value.trim();

        if (!teacherName || !violationType) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        const violation = {
            id: app.generateId(),
            teacherName: teacherName,
            teacherPhone: teacherPhone,
            violationType: violationType,
            violationNotes: violationNotes,
            violationDate: new Date().toISOString(),
            createdBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        // حفظ المخالفة
        this.saveViolation(violation);

        // تحديث العرض
        this.addViolationToTable(violation);

        // تحديث الإحصائيات
        this.updateStatisticsAfterLoad();

        // إعادة تعيين النموذج
        document.getElementById('violationForm').reset();

        app.showMessage('تم إضافة المخالفة بنجاح', 'success');
    }

    // حفظ المخالفة في Local Storage
    saveViolation(violation) {
        const violations = app.loadData('teacherViolations') || [];
        violations.push(violation);
        app.saveData('teacherViolations', violations);
    }

    // تحميل جميع المخالفات
    loadViolations() {
        const violations = app.loadData('teacherViolations') || [];
        const tableBody = document.getElementById('violationsTableBody');
        const noViolationsMessage = document.getElementById('noViolationsMessage');

        if (tableBody) {
            tableBody.innerHTML = '';

            if (violations.length === 0) {
                if (noViolationsMessage) noViolationsMessage.style.display = 'block';
                this.updateStatisticsAfterLoad();
                return;
            }

            if (noViolationsMessage) noViolationsMessage.style.display = 'none';

            // ترتيب المخالفات حسب التاريخ (الأحدث أولاً)
            violations.sort((a, b) => new Date(b.violationDate) - new Date(a.violationDate));

            violations.forEach(violation => {
                this.addViolationToTable(violation);
            });

            this.updateStatisticsAfterLoad();
        }
    }

    // إضافة مخالفة إلى الجدول
    addViolationToTable(violation) {
        const tableBody = document.getElementById('violationsTableBody');
        if (!tableBody) return;

        const row = document.createElement('tr');
        row.setAttribute('data-violation-id', violation.id);

        const violationDate = new Date(violation.violationDate).toLocaleDateString('ar-SA');

        // استخدام رقم الهاتف المخزن في المخالفة أو البحث عنه من بيانات المعلم
        const teacherPhone = violation.teacherPhone || (() => {
            const teachers = app.loadData('schoolTeachers') || [];
            const teacher = teachers.find(t => t.teacherName === violation.teacherName);
            return teacher ? teacher.teacherPhone : '';
        })();

        row.innerHTML = `
            <td>${violation.teacherName}</td>
            <td>
                ${teacherPhone ?
                    `<div class="d-flex align-items-center">
                        <span class="me-2">${teacherPhone}</span>
                        <div class="d-flex gap-1">
                            <a href="tel:${teacherPhone}" class="btn btn-primary btn-sm" title="اتصال">
                                <i class="bi bi-telephone"></i>
                            </a>
                            <a href="https://wa.me/${teacherPhone.replace(/\D/g, '')}" target="_blank" class="btn btn-success btn-sm" title="إرسال رسالة واتساب">
                                <i class="bi bi-whatsapp"></i>
                            </a>
                        </div>
                    </div>` :
                    '-'
                }
            </td>
            <td>
                <span class="badge bg-warning">${violation.violationType}</span>
            </td>
            <td>${violationDate}</td>
            <td>${violation.violationNotes || '-'}</td>
            <td>
                <div class="d-flex gap-1">
                    ${teacherPhone ? `
                        <a href="tel:${teacherPhone}" class="action-icon phone-icon" title="اتصال">
                            <i class="bi bi-telephone"></i>
                        </a>
                        <button class="action-icon whatsapp-icon" onclick="teachersManager.sendViolationWhatsApp('${violation.id}')" title="إرسال رسالة واتساب من قالب">
                            <i class="bi bi-whatsapp"></i>
                        </button>
                        <button class="action-icon send-icon" onclick="teachersManager.sendViolationWhatsApp('${violation.id}')" title="إرسال من قالب">
                            <i class="bi bi-send"></i>
                        </button>
                    ` : ''}
                    <button class="action-icon delete-icon" onclick="teachersManager.deleteViolation('${violation.id}')" title="حذف">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    }

    // حذف مخالفة
    deleteViolation(violationId) {
        if (confirm('هل أنت متأكد من حذف هذه المخالفة؟')) {
            const violations = app.loadData('teacherViolations') || [];
            const updatedViolations = violations.filter(v => v.id !== violationId);

            if (app.saveData('teacherViolations', updatedViolations)) {
                // إزالة الصف من الجدول
                const row = document.querySelector(`[data-violation-id="${violationId}"]`);
                if (row) {
                    row.remove();
                }

                // التحقق من وجود مخالفات
                if (updatedViolations.length === 0) {
                    const noViolationsMessage = document.getElementById('noViolationsMessage');
                    if (noViolationsMessage) noViolationsMessage.style.display = 'block';
                }

                // تحديث الإحصائيات
                this.updateStatisticsAfterLoad();

                app.showMessage('تم حذف المخالفة بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في حذف المخالفة', 'error');
            }
        }
    }

    // تصفية المخالفات
    filterViolations() {
        const searchTerm = document.getElementById('searchViolations').value.toLowerCase();
        const selectedType = document.getElementById('filterViolationType').value;
        const rows = document.querySelectorAll('#violationsTableBody tr');

        rows.forEach(row => {
            const teacherName = row.cells[0].textContent.toLowerCase();
            const teacherPhone = row.cells[1].textContent.toLowerCase();
            const violationType = row.cells[2].textContent.trim();
            const violationDate = row.cells[3].textContent.toLowerCase();
            const notes = row.cells[4].textContent.toLowerCase();

            const matchesSearch = !searchTerm ||
                teacherName.includes(searchTerm) ||
                teacherPhone.includes(searchTerm) ||
                violationDate.includes(searchTerm) ||
                notes.includes(searchTerm);

            const matchesType = !selectedType ||
                violationType === selectedType;

            row.style.display = (matchesSearch && matchesType) ? '' : 'none';
        });
    }

    // إرسال رسالة واتساب من قالب للمخالفة
    sendViolationWhatsApp(violationId) {
        const violations = app.loadData('teacherViolations') || [];
        const violation = violations.find(v => v.id === violationId);

        if (!violation) return;

        // استخدام رقم الهاتف المخزن في المخالفة أو البحث عنه من بيانات المعلم
        const teacherPhone = violation.teacherPhone || (() => {
            const teachers = app.loadData('schoolTeachers') || [];
            const teacher = teachers.find(t => t.teacherName === violation.teacherName);
            return teacher ? teacher.teacherPhone : '';
        })();

        if (!teacherPhone) {
            app.showMessage('لا يوجد رقم هاتف مسجل لهذا المعلم', 'error');
            return;
        }

        // البحث عن بيانات المعلم للقالب
        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.teacherName === violation.teacherName);

        // فتح نافذة اختيار القالب
        this.showViolationTemplateSelector(violation, teacher);
    }

    // عرض نافذة اختيار قالب المخالفة
    showViolationTemplateSelector(violation, teacher) {
        // إنشاء نافذة منبثقة لاختيار القالب
        const templates = this.getViolationTemplates();
        const modalHtml = `
            <div class="modal fade" id="violationTemplateModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">اختر قالب الرسالة لـ ${teacher.teacherName}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-info">
                                <strong>تفاصيل المخالفة:</strong><br>
                                النوع: ${violation.violationType}<br>
                                التاريخ: ${new Date(violation.violationDate).toLocaleDateString('ar-SA')}<br>
                                ${violation.violationNotes ? `الملاحظات: ${violation.violationNotes}` : ''}
                            </div>
                            <div class="row g-3">
                                ${templates.map((template, index) => `
                                    <div class="col-md-6">
                                        <div class="card h-100">
                                            <div class="card-body">
                                                <h6 class="card-title">${template.name}</h6>
                                                <p class="card-text small">${template.content}</p>
                                                <button class="btn btn-warning btn-sm w-100" onclick="teachersManager.sendViolationTemplate('${violation.id}', '${teacher.id}', ${index})">
                                                    <i class="bi bi-send me-1"></i>
                                                    إرسال هذا القالب
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // إضافة النافذة المنبثقة إلى الصفحة
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // إظهار النافذة المنبثقة
        const modal = new bootstrap.Modal(document.getElementById('violationTemplateModal'));
        modal.show();

        // إزالة النافذة المنبثقة عند الإغلاق
        document.getElementById('violationTemplateModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('violationTemplateModal').remove();
        });
    }

    // الحصول على قوالب المخالفات
    getViolationTemplates() {
        return [
            {
                name: 'إشعار بالمخالفة',
                content: 'عزيزي المعلم [اسم المعلم]، نود إبلاغكم بتسجيل مخالفة [نوع المخالفة] في تاريخ [التاريخ]. يرجى مراجعة إدارة المدرسة لمناقشة الموضوع.'
            },
            {
                name: 'تذكير بالالتزام',
                content: 'عزيزي المعلم [اسم المعلم]، نذكركم بأهمية الالتزام بمواعيد المدرسة. تم تسجيل مخالفة [نوع المخالفة] في [التاريخ].'
            },
            {
                name: 'طلب توضيح',
                content: 'عزيزي المعلم [اسم المعلم]، بناءً على مخالفة [نوع المخالفة] المسجلة في [التاريخ]، نرجو منكم تقديم توضيح حول السبب.'
            },
            {
                name: 'إشعار بإجراءات تصحيحية',
                content: 'عزيزي المعلم [اسم المعلم]، تم اتخاذ الإجراءات اللازمة بشأن مخالفة [نوع المخالفة] في [التاريخ]. يرجى مراجعة الإدارة.'
            },
            {
                name: 'دعوة للقاء',
                content: 'عزيزي المعلم [اسم المعلم]، نود دعوتكم لحضور لقاء مع مديرة المدرسة لمناقشة مخالفة [نوع المخالفة] التي وقعت في [التاريخ].'
            },
            {
                name: 'شكر على التعاون',
                content: 'عزيزي المعلم [اسم المعلم]، نشكركم على تعاونكم في حل مخالفة [نوع المخالفة]. نأمل في استمرار التزامكم بقواعد المدرسة.'
            }
        ];
    }

    // إرسال رسالة من قالب محدد للمخالفة
    sendViolationTemplate(violationId, teacherId, templateIndex) {
        const violations = app.loadData('teacherViolations') || [];
        const violation = violations.find(v => v.id === violationId);

        const teachers = app.loadData('schoolTeachers') || [];
        const teacher = teachers.find(t => t.id === teacherId);

        if (!violation || !teacher) return;

        const templates = this.getViolationTemplates();
        const template = templates[templateIndex];

        if (!template) return;

        // استبدال العناصر النائبة
        let message = template.content
            .replace('[اسم المعلم]', teacher.teacherName)
            .replace('[نوع المخالفة]', violation.violationType)
            .replace('[التاريخ]', new Date(violation.violationDate).toLocaleDateString('ar-SA'));

        // ترميز الرسالة للرابط
        const encodedMessage = encodeURIComponent(message);

        // إنشاء رابط واتساب
        const whatsappUrl = `https://wa.me/968${teacherPhone.replace(/^968/, '')}?text=${encodedMessage}`;

        // فتح واتساب
        window.open(whatsappUrl, '_blank');

        // إغلاق النافذة المنبثقة
        const modal = bootstrap.Modal.getInstance(document.getElementById('violationTemplateModal'));
        if (modal) {
            modal.hide();
        }

        app.showMessage('تم فتح واتساب مع الرسالة المعدة مسبقاً', 'success');
    }

    // عرض قوالب المخالفات
    showViolationTemplates() {
        const templates = this.getViolationTemplates();
        const modalHtml = `
            <div class="modal fade" id="violationTemplatesModal" tabindex="-1">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-whatsapp me-2"></i>
                                قوالب رسائل المخالفات
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-info">
                                <i class="bi bi-info-circle me-2"></i>
                                هذه القوالب تُستخدم لإرسال رسائل واتساب للمعلمين بشأن المخالفات المسجلة.
                            </div>
                            <div class="row g-3">
                                ${templates.map((template, index) => `
                                    <div class="col-md-6">
                                        <div class="card h-100 border-warning">
                                            <div class="card-header bg-warning text-dark">
                                                <h6 class="card-title mb-0">
                                                    <i class="bi bi-chat-text me-2"></i>
                                                    ${template.name}
                                                </h6>
                                            </div>
                                            <div class="card-body">
                                                <p class="card-text small text-muted">${template.content}</p>
                                                <div class="d-flex gap-2">
                                                    <button class="btn btn-outline-primary btn-sm" onclick="teachersManager.previewTemplate(${index})">
                                                        <i class="bi bi-eye me-1"></i>
                                                        معاينة
                                                    </button>
                                                    <button class="btn btn-outline-success btn-sm" onclick="teachersManager.copyTemplate(${index})">
                                                        <i class="bi bi-clipboard me-1"></i>
                                                        نسخ
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="bi bi-x-lg me-1"></i>
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // إضافة النافذة المنبثقة إلى الصفحة
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // إظهار النافذة المنبثقة
        const modal = new bootstrap.Modal(document.getElementById('violationTemplatesModal'));
        modal.show();

        // إزالة النافذة المنبثقة عند الإغلاق
        document.getElementById('violationTemplatesModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('violationTemplatesModal').remove();
        });
    }

    // معاينة قالب محدد
    previewTemplate(templateIndex) {
        const templates = this.getViolationTemplates();
        const template = templates[templateIndex];

        if (!template) return;

        const previewHtml = `
            <div class="modal fade" id="templatePreviewModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-eye me-2"></i>
                                معاينة القالب: ${template.name}
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="border rounded p-3 bg-light">
                                <div class="d-flex align-items-center mb-2">
                                    <i class="bi bi-whatsapp text-success me-2"></i>
                                    <small class="text-muted">رسالة واتساب</small>
                                </div>
                                <p class="mb-0">${template.content}</p>
                            </div>
                            <hr>
                            <div class="alert alert-info">
                                <strong>ملاحظة:</strong> سيتم استبدال العناصر النائبة ([اسم المعلم]، [نوع المخالفة]، [التاريخ]) بالقيم الفعلية عند الإرسال.
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="bi bi-x-lg me-1"></i>
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', previewHtml);
        const modal = new bootstrap.Modal(document.getElementById('templatePreviewModal'));
        modal.show();

        document.getElementById('templatePreviewModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('templatePreviewModal').remove();
        });
    }

    // نسخ قالب محدد
    copyTemplate(templateIndex) {
        const templates = this.getViolationTemplates();
        const template = templates[templateIndex];

        if (!template) return;

        // نسخ النص إلى الحافظة
        navigator.clipboard.writeText(template.content).then(() => {
            app.showMessage('تم نسخ القالب إلى الحافظة', 'success');
        }).catch(() => {
            // Fallback للمتصفحات القديمة
            const textArea = document.createElement('textarea');
            textArea.value = template.content;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            app.showMessage('تم نسخ القالب إلى الحافظة', 'success');
        });
    }

    // مسح جميع المخالفات
    clearAllViolations() {
        if (confirm('هل أنت متأكد من مسح جميع المخالفات؟ هذا الإجراء لا يمكن التراجع عنه.')) {
            if (app.saveData('teacherViolations', [])) {
                this.loadViolations();
                app.showMessage('تم مسح جميع المخالفات بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في مسح المخالفات', 'error');
            }
        }
    }
}

// تهيئة مدير المعلمين
const teachersManager = new TeachersManager();

// دوال مساعدة للاستخدام العام
window.TeachersManager = TeachersManager;
window.teachersManager = teachersManager;