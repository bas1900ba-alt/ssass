// نظام المصادقة باستخدام Local Storage
class AuthSystem {
    constructor() {
        try {
            const usersData = localStorage.getItem('schoolUsers');
            this.users = usersData ? JSON.parse(usersData) : [];
            const currentUserData = localStorage.getItem('currentUser');
            this.currentUser = currentUserData ? JSON.parse(currentUserData) : null;
            console.log('تم تحميل المستخدمين:', this.users);
            console.log('المستخدم الحالي:', this.currentUser);
        } catch (error) {
            console.error('خطأ في تحميل localStorage:', error);
            this.users = [];
            this.currentUser = null;
        }
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.createDefaultAdmin();
    }

    setupEventListeners() {
        // نموذج تسجيل الدخول
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.login();
            });
        }

        // نموذج إنشاء حساب
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.register();
            });
        }
    }

    login() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        const role = document.getElementById('loginRole').value;

        console.log('محاولة تسجيل الدخول:', username, role);
        console.log('المستخدمون الموجودون:', this.users);

        const user = this.users.find(u => u.username === username && u.password === password && u.role === role);

        if (user) {
            console.log('تم العثور على المستخدم:', user);
            this.currentUser = user;
            try {
                localStorage.setItem('currentUser', JSON.stringify(user));
                console.log('تم حفظ المستخدم في localStorage');
            } catch (error) {
                console.error('خطأ في حفظ localStorage:', error);
                this.showMessage('حدث خطأ في حفظ بيانات الدخول', 'error');
                return;
            }
            this.showMessage('تم تسجيل الدخول بنجاح! جاري التوجيه...', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            console.log('لم يتم العثور على المستخدم');
            this.showMessage('بيانات تسجيل الدخول غير صحيحة!', 'error');
        }
    }

    register() {
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const role = document.getElementById('registerRole').value;

        // التحقق من صحة البيانات
        if (password !== confirmPassword) {
            this.showMessage('كلمة المرور غير متطابقة!', 'error');
            return;
        }

        if (this.users.find(u => u.username === username)) {
            this.showMessage('اسم المستخدم موجود بالفعل!', 'error');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            this.showMessage('البريد الإلكتروني موجود بالفعل!', 'error');
            return;
        }

        // إنشاء المستخدم الجديد
        const newUser = {
            id: Date.now(),
            username,
            email,
            password,
            role,
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        try {
            localStorage.setItem('schoolUsers', JSON.stringify(this.users));
            console.log('تم حفظ المستخدم الجديد:', newUser);
        } catch (error) {
            console.error('خطأ في حفظ المستخدم الجديد:', error);
            this.showMessage('حدث خطأ في حفظ الحساب الجديد', 'error');
            return;
        }

        this.showMessage('تم إنشاء الحساب بنجاح!', 'success');

        // الانتقال إلى تبويب تسجيل الدخول
        const loginTab = document.getElementById('login-tab');
        const registerTab = document.getElementById('register-tab');
        loginTab.click();

        // ملء بيانات تسجيل الدخول
        document.getElementById('loginUsername').value = username;
        document.getElementById('loginPassword').value = '';
        document.getElementById('loginRole').value = role;
    }

    logout() {
        console.log('جاري تسجيل الخروج...');
        this.currentUser = null;
        try {
            localStorage.removeItem('currentUser');
            console.log('تم مسح بيانات المستخدم من localStorage');
        } catch (error) {
            console.error('خطأ في مسح localStorage:', error);
        }
        // تحديد المسار الصحيح لصفحة تسجيل الدخول
        const loginPath = window.location.href.includes('/pages/') ? '../login.html' : 'login.html';
        console.log('المسار المستخدم للتوجيه:', loginPath);
        // استخدام setTimeout لضمان تنفيذ الكود قبل التوجيه
        setTimeout(() => {
            window.location.href = loginPath;
        }, 100);
    }

    checkAuthStatus() {
        if (this.currentUser && window.location.href.includes('login.html')) {
            const indexPath = window.location.href.includes('/pages/') ? '../index.html' : 'index.html';
            window.location.href = indexPath;
        }

        if (!this.currentUser && !window.location.href.includes('login.html')) {
            const loginPath = window.location.href.includes('/pages/') ? '../login.html' : 'login.html';
            window.location.href = loginPath;
        }
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        if (messageDiv) {
            messageDiv.innerHTML = `<div class="${type === 'success' ? 'success-message' : 'error-message'}">${message}</div>`;
            setTimeout(() => {
                messageDiv.innerHTML = '';
            }, 5000);
        }
    }

    // إنشاء حساب إدارة افتراضي إذا لم يكن موجوداً
    createDefaultAdmin() {
        const adminExists = this.users.find(u => u.role === 'admin');
        if (!adminExists) {
            const defaultAdmin = {
                id: 1,
                username: 'admin',
                email: 'admin@school.edu',
                password: 'admin123',
                role: 'admin',
                createdAt: new Date().toISOString()
            };
            this.users.push(defaultAdmin);
            localStorage.setItem('schoolUsers', JSON.stringify(this.users));
            console.log('تم إنشاء حساب الإدارة الافتراضي: admin / admin123');
        } else {
            console.log('حساب الإدارة موجود بالفعل');
        }
    }
}

// تهيئة نظام المصادقة
const auth = new AuthSystem();

// إنشاء حساب إدارة افتراضي
auth.createDefaultAdmin();

// دوال مساعدة للاستخدام في الصفحات الأخرى
window.AuthSystem = AuthSystem;
window.auth = auth;