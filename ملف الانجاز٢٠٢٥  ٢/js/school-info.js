// إدارة معلومات المدرسة وخطة المدرسية
class SchoolInfoManager {
    constructor() {
        this.planImages = [];
        this.init();
    }

    init() {
        this.loadSchoolInfo();
        this.loadSchoolPlan();
        this.bindEvents();
    }

    bindEvents() {
        // أزرار التعديل
        document.getElementById('editSchoolInfoBtn').addEventListener('click', () => this.showSchoolInfoEdit());
        document.getElementById('editInstructionsBtn').addEventListener('click', () => this.showInstructionsEdit());
        document.getElementById('editPlanBtn').addEventListener('click', () => this.showPlanEdit());

        // أزرار الإلغاء
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.hideSchoolInfoEdit());
        document.getElementById('cancelInstructionsBtn').addEventListener('click', () => this.hideInstructionsEdit());
        document.getElementById('cancelPlanBtn').addEventListener('click', () => this.hidePlanEdit());

        // نماذج الحفظ
        document.getElementById('schoolInfoForm').addEventListener('submit', (e) => this.saveSchoolInfo(e));
        document.getElementById('instructionsForm').addEventListener('submit', (e) => this.saveInstructions(e));
        document.getElementById('schoolPlanForm').addEventListener('submit', (e) => this.saveSchoolPlan(e));

        // رفع الصور
        document.getElementById('uploadImageBtn').addEventListener('click', () => this.showImageUpload());
        document.getElementById('planImageInput').addEventListener('change', (e) => this.handleImageUpload(e));
    }

    // تحميل معلومات المدرسة
    loadSchoolInfo() {
        const info = localStorage.getItem('schoolInfo');
        if (info) {
            const data = JSON.parse(info);
            this.displaySchoolInfo(data.description);
        }
    }

    // تحميل التعليمات
    loadInstructions() {
        const instructions = localStorage.getItem('schoolInstructions');
        if (instructions) {
            const data = JSON.parse(instructions);
            this.displayInstructions(data.instructions);
        }
    }

    // تحميل خطة المدرسية
    loadSchoolPlan() {
        const plan = localStorage.getItem('schoolPlan');
        if (plan) {
            const data = JSON.parse(plan);
            this.displaySchoolPlan(data);
        }
    }

    // عرض معلومات المدرسة
    displaySchoolInfo(description) {
        const displayDiv = document.getElementById('schoolInfoDisplay');
        if (description) {
            displayDiv.innerHTML = `<div class="plan-content">${description.replace(/\n/g, '<br>')}</div>`;
        } else {
            displayDiv.innerHTML = `
                <div class="text-muted text-center py-5">
                    <i class="bi bi-info-circle" style="font-size: 3rem;"></i>
                    <p class="mt-3">لم يتم إضافة تعريف للمدرسة بعد</p>
                </div>
            `;
        }
    }

    // عرض التعليمات
    displayInstructions(instructions) {
        const displayDiv = document.getElementById('instructionsDisplay');
        if (instructions) {
            displayDiv.innerHTML = `<div class="plan-content">${instructions.replace(/\n/g, '<br>')}</div>`;
        } else {
            displayDiv.innerHTML = `
                <div class="text-muted text-center py-5">
                    <i class="bi bi-list-check" style="font-size: 3rem;"></i>
                    <p class="mt-3">لم يتم إضافة تعليمات للمدرسة بعد</p>
                </div>
            `;
        }
    }

    // عرض خطة المدرسية
    displaySchoolPlan(data) {
        const displayDiv = document.getElementById('schoolPlanDisplay');
        if (data && (data.title || data.description || data.objectives || (data.images && data.images.length > 0))) {
            let html = '<div class="plan-content">';

            if (data.title) {
                html += `<h4 class="text-primary mb-3">${data.title}</h4>`;
            }

            if (data.description) {
                html += `<p class="mb-3">${data.description.replace(/\n/g, '<br>')}</p>`;
            }

            if (data.objectives) {
                html += `<h5 class="text-success mb-2">الأهداف الرئيسية:</h5>`;
                html += `<p class="mb-3">${data.objectives.replace(/\n/g, '<br>')}</p>`;
            }

            if (data.images && data.images.length > 0) {
                html += '<h5 class="text-info mb-3">صور الخطة:</h5>';
                html += '<div class="row g-3 mb-3">';
                data.images.forEach((image, index) => {
                    const imageSrc = typeof image === 'string' ? image : image.data;
                    const imageAlt = typeof image === 'string' ? `صورة الخطة ${index + 1}` : image.originalName;
                    html += `
                        <div class="col-md-4">
                            <div class="position-relative">
                                <img src="${imageSrc}" alt="${imageAlt}" class="img-fluid rounded" style="width: 100%; height: 200px; object-fit: cover;">
                                <button class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2" onclick="schoolInfoManager.deleteImage(${index})">
                                    <i class="bi bi-x"></i>
                                </button>
                            </div>
                        </div>
                    `;
                });
                html += '</div>';
            }

            html += '</div>';
            displayDiv.innerHTML = html;
        } else {
            displayDiv.innerHTML = `
                <div class="text-muted text-center py-5">
                    <i class="bi bi-map" style="font-size: 3rem;"></i>
                    <p class="mt-3">لم يتم إضافة خطة مدرسية بعد</p>
                </div>
            `;
        }
    }

    // عرض نموذج تعديل معلومات المدرسة
    showSchoolInfoEdit() {
        const info = localStorage.getItem('schoolInfo');
        if (info) {
            const data = JSON.parse(info);
            document.getElementById('schoolDescription').value = data.description || '';
        }

        document.getElementById('schoolInfoDisplay').style.display = 'none';
        document.getElementById('schoolInfoEdit').style.display = 'block';
    }

    // إخفاء نموذج تعديل معلومات المدرسة
    hideSchoolInfoEdit() {
        document.getElementById('schoolInfoDisplay').style.display = 'block';
        document.getElementById('schoolInfoEdit').style.display = 'none';
    }

    // عرض نموذج تعديل التعليمات
    showInstructionsEdit() {
        const instructions = localStorage.getItem('schoolInstructions');
        if (instructions) {
            const data = JSON.parse(instructions);
            document.getElementById('schoolInstructions').value = data.instructions || '';
        }

        document.getElementById('instructionsDisplay').style.display = 'none';
        document.getElementById('instructionsEdit').style.display = 'block';
    }

    // إخفاء نموذج تعديل التعليمات
    hideInstructionsEdit() {
        document.getElementById('instructionsDisplay').style.display = 'block';
        document.getElementById('instructionsEdit').style.display = 'none';
    }

    // عرض نموذج تعديل خطة المدرسية
    showPlanEdit() {
        const plan = localStorage.getItem('schoolPlan');
        if (plan) {
            const data = JSON.parse(plan);
            document.getElementById('planTitle').value = data.title || '';
            document.getElementById('planDescription').value = data.description || '';
            document.getElementById('planObjectives').value = data.objectives || '';

            // تحويل الصور إلى التنسيق الجديد إذا لزم الأمر
            this.planImages = (data.images || []).map(image => {
                if (typeof image === 'string') {
                    // الصورة القديمة - تحويلها إلى التنسيق الجديد
                    return {
                        name: `legacy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`,
                        data: image,
                        originalName: 'صورة قديمة'
                    };
                }
                return image;
            });
        } else {
            this.planImages = [];
        }

        this.displayPlanImages();
        document.getElementById('schoolPlanDisplay').style.display = 'none';
        document.getElementById('schoolPlanEdit').style.display = 'block';
    }

    // إخفاء نموذج تعديل خطة المدرسية
    hidePlanEdit() {
        document.getElementById('schoolPlanDisplay').style.display = 'block';
        document.getElementById('schoolPlanEdit').style.display = 'none';
    }

    // حفظ معلومات المدرسة
    saveSchoolInfo(e) {
        e.preventDefault();
        const description = document.getElementById('schoolDescription').value.trim();

        if (description) {
            const data = {
                description,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('schoolInfo', JSON.stringify(data));
            this.displaySchoolInfo(description);
            this.hideSchoolInfoEdit();
            alert('تم حفظ معلومات المدرسة بنجاح!');
        } else {
            alert('يرجى إدخال تعريف للمدرسة');
        }
    }

    // حفظ التعليمات
    saveInstructions(e) {
        e.preventDefault();
        const instructions = document.getElementById('schoolInstructions').value.trim();

        if (instructions) {
            const data = {
                instructions,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('schoolInstructions', JSON.stringify(data));
            this.displayInstructions(instructions);
            this.hideInstructionsEdit();
            alert('تم حفظ تعليمات المدرسة بنجاح!');
        } else {
            alert('يرجى إدخال تعليمات المدرسة');
        }
    }

    // حفظ خطة المدرسية
    saveSchoolPlan(e) {
        e.preventDefault();
        const title = document.getElementById('planTitle').value.trim();
        const description = document.getElementById('planDescription').value.trim();
        const objectives = document.getElementById('planObjectives').value.trim();

        if (title || description || objectives || this.planImages.length > 0) {
            const data = {
                title,
                description,
                objectives,
                images: this.planImages,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('schoolPlan', JSON.stringify(data));
            this.displaySchoolPlan(data);
            this.hidePlanEdit();
            alert('تم حفظ خطة المدرسية بنجاح!');
        } else {
            alert('يرجى إدخال بعض المعلومات للخطة');
        }
    }

    // عرض رفع الصور
    showImageUpload() {
        document.getElementById('planImageInput').click();
    }

    // معالجة رفع الصور
    handleImageUpload(e) {
        const files = e.target.files;
        if (files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.type.startsWith('image/')) {
                    this.readImageFile(file);
                }
            }
        }
    }

    // قراءة ملف الصورة وحفظها
    readImageFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            // إنشاء اسم فريد للصورة
            const imageName = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${file.type.split('/')[1]}`;

            // حفظ الصورة في localStorage مع اسمها
            const imageData = {
                name: imageName,
                data: e.target.result,
                originalName: file.name
            };

            this.planImages.push(imageData);
            this.displayPlanImages();
        };
        reader.readAsDataURL(file);
    }

    // عرض صور الخطة في نموذج التعديل
    displayPlanImages() {
        const container = document.getElementById('planImagesContainer');
        container.innerHTML = '';

        this.planImages.forEach((image, index) => {
            const col = document.createElement('div');
            col.className = 'col-md-4';
            const imageSrc = typeof image === 'string' ? image : image.data;
            const imageAlt = typeof image === 'string' ? `صورة ${index + 1}` : image.originalName;

            col.innerHTML = `
                <div class="position-relative">
                    <img src="${imageSrc}" alt="${imageAlt}" class="img-fluid rounded" style="width: 100%; height: 150px; object-fit: cover;">
                    <button type="button" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-1" onclick="schoolInfoManager.removeImage(${index})">
                        <i class="bi bi-x"></i>
                    </button>
                </div>
            `;
            container.appendChild(col);
        });
    }

    // حذف صورة من القائمة
    removeImage(index) {
        this.planImages.splice(index, 1);
        this.displayPlanImages();
    }

    // حذف صورة من العرض
    deleteImage(index) {
        const plan = localStorage.getItem('schoolPlan');
        if (plan) {
            const data = JSON.parse(plan);
            if (data.images && data.images.length > index) {
                data.images.splice(index, 1);
                localStorage.setItem('schoolPlan', JSON.stringify(data));
                this.loadSchoolPlan();
            }
        }
    }
}

// تهيئة إدارة معلومات المدرسة عند تحميل الصفحة
const schoolInfoManager = new SchoolInfoManager();