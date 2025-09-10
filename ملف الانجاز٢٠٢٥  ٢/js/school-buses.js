// إدارة الحافلات المدرسية
class SchoolBusesManager {
    constructor() {
        this.drivers = JSON.parse(localStorage.getItem('schoolDrivers')) || [];
        this.init();
    }

    init() {
        this.loadDrivers();
        this.bindEvents();
    }

    bindEvents() {
        // نموذج إضافة سائق جديد
        document.getElementById('driverForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addDriver();
        });

        // البحث في السائقين
        document.getElementById('searchDrivers').addEventListener('input', (e) => {
            this.searchDrivers(e.target.value);
        });
    }

    addDriver() {
        const name = document.getElementById('driverName').value.trim();
        const busNumber = document.getElementById('busNumber').value.trim();
        const phone = document.getElementById('driverPhone').value.trim();
        const violationType = document.getElementById('violationType').value;
        const notes = document.getElementById('driverNotes').value.trim();

        if (!name || !busNumber) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        const driver = {
            id: Date.now(),
            name,
            busNumber,
            phone,
            violationType,
            notes,
            createdAt: new Date().toISOString()
        };

        this.drivers.push(driver);
        this.saveDrivers();
        this.loadDrivers();
        this.resetForm();

        alert('تم إضافة السائق بنجاح!');
    }

    loadDrivers(driversToShow = this.drivers) {
        const tbody = document.getElementById('driversTableBody');
        const noDriversMessage = document.getElementById('noDriversMessage');

        if (driversToShow.length === 0) {
            tbody.innerHTML = '';
            noDriversMessage.style.display = 'block';
            return;
        }

        noDriversMessage.style.display = 'none';

        tbody.innerHTML = driversToShow.map(driver => `
            <tr>
                <td>${driver.name}</td>
                <td>${driver.busNumber}</td>
                <td>
                    ${driver.phone ?
                        `<div class="d-flex align-items-center">
                            <span class="me-2">${driver.phone}</span>
                            <a href="https://wa.me/${driver.phone.replace(/\D/g, '')}" target="_blank" class="btn btn-success btn-sm" title="إرسال رسالة واتساب">
                                <i class="bi bi-whatsapp"></i>
                            </a>
                        </div>` :
                        '-'
                    }
                </td>
                <td>
                    <span class="badge ${this.getViolationBadgeClass(driver.violationType)}">
                        ${driver.violationType || 'لا توجد'}
                    </span>
                </td>
                <td>${driver.notes || '-'}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="schoolBusesManager.editDriver(${driver.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="schoolBusesManager.sendWhatsAppMessage(${driver.id})" title="إرسال من قالب">
                            <i class="bi bi-send"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="schoolBusesManager.deleteDriver(${driver.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getViolationBadgeClass(violationType) {
        switch (violationType) {
            case 'سلوكي':
                return 'bg-danger';
            case 'تاخير':
                return 'bg-warning';
            case 'انتهاء صلاحية المركبة':
                return 'bg-info';
            default:
                return 'bg-secondary';
        }
    }

    searchDrivers(query) {
        if (!query.trim()) {
            this.loadDrivers();
            return;
        }

        const filtered = this.drivers.filter(driver =>
            driver.name.toLowerCase().includes(query.toLowerCase()) ||
            driver.busNumber.toLowerCase().includes(query.toLowerCase()) ||
            (driver.phone && driver.phone.includes(query)) ||
            (driver.violationType && driver.violationType.toLowerCase().includes(query.toLowerCase()))
        );

        this.loadDrivers(filtered);
    }

    editDriver(id) {
        const driver = this.drivers.find(d => d.id === id);
        if (!driver) return;

        // ملء النموذج بالبيانات الحالية
        document.getElementById('driverName').value = driver.name;
        document.getElementById('busNumber').value = driver.busNumber;
        document.getElementById('driverPhone').value = driver.phone || '';
        document.getElementById('violationType').value = driver.violationType || '';
        document.getElementById('driverNotes').value = driver.notes || '';

        // تغيير زر الإضافة إلى تحديث
        const submitBtn = document.querySelector('#driverForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="bi bi-check2 me-2"></i>تحديث السائق';
        submitBtn.onclick = () => this.updateDriver(id);

        // التمرير إلى النموذج
        document.getElementById('driverName').scrollIntoView({ behavior: 'smooth' });
    }

    sendWhatsAppMessage(id) {
        const driver = this.drivers.find(d => d.id === id);
        if (!driver) return;

        if (!driver.phone) {
            alert('لا يوجد رقم هاتف مسجل لهذا السائق');
            return;
        }

        // فتح نافذة اختيار القالب
        this.showTemplateSelector(driver);
    }

    showTemplateSelector(driver) {
        // إنشاء نافذة منبثقة لاختيار القالب
        const templates = this.getBusTemplates();
        const modalHtml = `
            <div class="modal fade" id="templateSelectorModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">اختر قالب الرسالة لـ ${driver.name}</h5>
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
                                                <button class="btn btn-success btn-sm w-100" onclick="schoolBusesManager.sendTemplateMessage(${driver.id}, ${index})">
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

    getBusTemplates() {
        return [
            {
                name: 'إشعار بالصيانة',
                content: 'عزيزي السائق [اسم السائق]، نود إبلاغكم بأن الحافلة رقم [رقم الحافلة] تحتاج إلى صيانة. يرجى التواصل مع إدارة المدرسة.'
            },
            {
                name: 'تذكير بالسلامة',
                content: 'عزيزي السائق [اسم السائق]، نذكركم بضرورة اتباع إجراءات السلامة أثناء نقل الطلاب في الحافلة رقم [رقم الحافلة].'
            },
            {
                name: 'إشعار بالتغيير',
                content: 'عزيزي السائق [اسم السائق]، تم تغيير مسار الحافلة رقم [رقم الحافلة]. يرجى مراجعة الجدول الجديد.'
            },
            {
                name: 'شكر وتقدير',
                content: 'عزيزي السائق [اسم السائق]، نشكركم على جهودكم المبذولة في نقل الطلاب بأمان في الحافلة رقم [رقم الحافلة].'
            }
        ];
    }

    sendTemplateMessage(driverId, templateIndex) {
        const driver = this.drivers.find(d => d.id === driverId);
        if (!driver) return;

        const templates = this.getBusTemplates();
        const template = templates[templateIndex];

        if (!template) return;

        // استبدال العناصر النائبة
        let message = template.content
            .replace('[اسم السائق]', driver.name)
            .replace('[رقم الحافلة]', driver.busNumber);

        // ترميز الرسالة للرابط
        const encodedMessage = encodeURIComponent(message);

        // إنشاء رابط واتساب
        const whatsappUrl = `https://wa.me/${driver.phone.replace(/\D/g, '')}?text=${encodedMessage}`;

        // فتح واتساب
        window.open(whatsappUrl, '_blank');

        // إغلاق النافذة المنبثقة
        const modal = bootstrap.Modal.getInstance(document.getElementById('templateSelectorModal'));
        if (modal) {
            modal.hide();
        }

        alert('تم فتح واتساب مع الرسالة المعدة مسبقاً');
    }

    updateDriver(id) {
        const name = document.getElementById('driverName').value.trim();
        const busNumber = document.getElementById('busNumber').value.trim();
        const phone = document.getElementById('driverPhone').value.trim();
        const violationType = document.getElementById('violationType').value;
        const notes = document.getElementById('driverNotes').value.trim();

        if (!name || !busNumber) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        const index = this.drivers.findIndex(d => d.id === id);
        if (index === -1) return;

        this.drivers[index] = {
            ...this.drivers[index],
            name,
            busNumber,
            phone,
            violationType,
            notes,
            updatedAt: new Date().toISOString()
        };

        this.saveDrivers();
        this.loadDrivers();
        this.resetForm();

        alert('تم تحديث بيانات السائق بنجاح!');
    }

    deleteDriver(id) {
        if (!confirm('هل أنت متأكد من حذف هذا السائق؟')) return;

        this.drivers = this.drivers.filter(d => d.id !== id);
        this.saveDrivers();
        this.loadDrivers();

        alert('تم حذف السائق بنجاح!');
    }

    resetForm() {
        document.getElementById('driverForm').reset();
        const submitBtn = document.querySelector('#driverForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="bi bi-person-plus me-2"></i>إضافة السائق';
        submitBtn.onclick = null;
    }

    saveDrivers() {
        localStorage.setItem('schoolDrivers', JSON.stringify(this.drivers));
    }

    exportDrivers() {
        if (this.drivers.length === 0) {
            alert('لا توجد بيانات للتصدير');
            return;
        }

        const csvContent = [
            ['اسم السائق', 'رقم الحافلة', 'رقم الهاتف', 'نوع المخالفة', 'الملاحظات', 'تاريخ الإضافة'],
            ...this.drivers.map(driver => [
                driver.name,
                driver.busNumber,
                driver.phone || '',
                driver.violationType || '',
                driver.notes || '',
                new Date(driver.createdAt).toLocaleDateString('ar-SA')
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'سائقي_الحافلات.csv';
        link.click();
    }
}

// تهيئة إدارة الحافلات عند تحميل الصفحة
const schoolBusesManager = new SchoolBusesManager();

// دوال عامة للوصول من HTML
function exportDrivers() {
    schoolBusesManager.exportDrivers();
}