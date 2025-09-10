// نظام إدارة التطبيق الرئيسي
class SchoolApp {
    constructor() {
        this.init();
    }

    init() {
        this.loadStatistics();
        this.setupEventListeners();
        this.checkUserPermissions();
    }

    // تحميل الإحصائيات
    loadStatistics() {
        const teachers = JSON.parse(localStorage.getItem('schoolTeachers')) || [];
        const students = JSON.parse(localStorage.getItem('schoolStudents')) || [];
        const achievements = JSON.parse(localStorage.getItem('schoolAchievements')) || [];
        const activities = JSON.parse(localStorage.getItem('schoolActivities')) || [];

        // تحديث الإحصائيات في الصفحة الرئيسية
        const teachersCount = document.getElementById('teachersCount');
        const studentsCount = document.getElementById('studentsCount');
        const achievementsCount = document.getElementById('achievementsCount');
        const activitiesCount = document.getElementById('activitiesCount');

        if (teachersCount) teachersCount.textContent = teachers.length;
        if (studentsCount) studentsCount.textContent = students.length;
        if (achievementsCount) achievementsCount.textContent = achievements.length;
        if (activitiesCount) activitiesCount.textContent = activities.length;
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // إضافة مستمعي الأحداث حسب الصفحة
        this.setupNavigation();
        this.setupFileUploads();
        this.setupSearch();
    }

    // إعداد التنقل
    setupNavigation() {
        const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                // إزالة الفئة النشطة من جميع الروابط
                navLinks.forEach(l => l.classList.remove('active'));
                // إضافة الفئة النشطة للرابط المحدد
                e.target.classList.add('active');
            });
        });
    }

    // إعداد رفع الملفات
    setupFileUploads() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.handleFileUpload(e.target);
            });
        });
    }

    // التعامل مع رفع الملفات
    handleFileUpload(input) {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const fileData = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    data: e.target.result,
                    uploadedAt: new Date().toISOString(),
                    uploadedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
                };

                // حفظ الملف في Local Storage
                const files = JSON.parse(localStorage.getItem('schoolFiles')) || [];
                files.push(fileData);
                localStorage.setItem('schoolFiles', JSON.stringify(files));

                // عرض رسالة نجاح
                this.showMessage('تم رفع الملف بنجاح!', 'success');
            };
            reader.readAsDataURL(file);
        }
    }

    // إعداد البحث
    setupSearch() {
        const searchInputs = document.querySelectorAll('input[type="search"], input[placeholder*="بحث"]');
        searchInputs.forEach(input => {
            input.addEventListener('input', (e) => {
                this.handleSearch(e.target.value, e.target.dataset.searchTarget);
            });
        });
    }

    // التعامل مع البحث
    handleSearch(query, target) {
        if (!query || !target) return;

        const items = document.querySelectorAll(`[data-searchable="${target}"]`);
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            const isVisible = text.includes(query.toLowerCase());
            item.style.display = isVisible ? '' : 'none';
        });
    }

    // التحقق من صلاحيات المستخدم
    checkUserPermissions() {
        const adminOnlyElements = document.querySelectorAll('.admin-only');
        const teacherOnlyElements = document.querySelectorAll('.teacher-only');

        if (auth.isAdmin()) {
            adminOnlyElements.forEach(el => el.style.display = '');
            teacherOnlyElements.forEach(el => el.style.display = 'none');
        } else {
            adminOnlyElements.forEach(el => el.style.display = 'none');
            teacherOnlyElements.forEach(el => el.style.display = '');
        }
    }

    // عرض الرسائل
    showMessage(message, type = 'info') {
        // إنشاء عنصر الرسالة
        const messageDiv = document.createElement('div');
        messageDiv.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} alert-dismissible fade show position-fixed`;
        messageDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        messageDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // إضافة الرسالة للصفحة
        document.body.appendChild(messageDiv);

        // إزالة الرسالة تلقائياً
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    // حفظ البيانات في Local Storage
    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('خطأ في حفظ البيانات:', error);
            this.showMessage('حدث خطأ في حفظ البيانات', 'error');
            return false;
        }
    }

    // تحميل البيانات من Local Storage
    loadData(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error);
            return [];
        }
    }

    // إنشاء معرف فريد
    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }

    // تنسيق التاريخ
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // تنسيق حجم الملف
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // تصدير البيانات
    exportData(data, filename) {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // استيراد البيانات
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // إنشاء تقرير PDF (محاكاة)
    generatePDF(content, filename) {
        // في التطبيق الحقيقي، يمكن استخدام مكتبة مثل jsPDF
        this.showMessage('تم إنشاء التقرير بنجاح', 'success');
        console.log('تم إنشاء تقرير PDF:', filename, content);
    }

    // إرسال إشعار
    sendNotification(title, message, type = 'info') {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: message,
                icon: 'images/school-logo.png'
            });
        } else if ('Notification' in window && Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification(title, {
                        body: message,
                        icon: 'images/school-logo.png'
                    });
                }
            });
        }

        // عرض الإشعار في الصفحة
        this.showMessage(`${title}: ${message}`, type);
    }

    // تحديث آخر نشاط
    updateLastActivity() {
        const lastActivity = {
            user: auth.currentUser ? auth.currentUser.username : 'unknown',
            timestamp: new Date().toISOString(),
            page: window.location.pathname
        };
        localStorage.setItem('lastActivity', JSON.stringify(lastActivity));
    }
}

// تهيئة التطبيق
const app = new SchoolApp();

// دوال مساعدة للاستخدام العام
window.SchoolApp = SchoolApp;
window.app = app;

// تحديث آخر نشاط عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    app.updateLastActivity();
});

// تحديث آخر نشاط عند التفاعل مع الصفحة
document.addEventListener('click', () => {
    app.updateLastActivity();
});