// =====================================================
// الخطوة 2: كلاس Student مع الكبسلة (Private Fields)
// =====================================================
class Student {
    // الحقول المخفية: مينفعش حد يوصلها من بره الكلاس
    #math;
    #science;
    #english;
    #attendance;

    constructor(name, math, science, english, attendance) {
        // التحقق من الاسم
        if (name.trim() === "") {
            throw new Error("من فضلك أدخل اسم الطالب.");
        }
        this.name = name.trim();

        // هنا بنستخدم الـ set (مش الحقل المخفي مباشرة)
        // عشان "حارس الأمان" يشتغل على كل قيمة
        this.math = math;
        this.science = science;
        this.english = english;
        this.attendance = attendance;
    }

    // دالة مساعدة مخفية: بتفحص أي رقم وترجعه لو سليم
    #validate(value, fieldName) {
        if (value === "" || value === null || value === undefined) {
            throw new Error(`حقل "${fieldName}" فارغ، من فضلك أدخل قيمة.`);
        }
        const number = Number(value);
        if (isNaN(number) || number < 0 || number > 100) {
            throw new Error(`قيمة "${fieldName}" يجب أن تكون بين 0 و 100.`);
        }
        return number;
    }

    // ===== حراس الأمان (Setters) =====
    set math(value)       { this.#math = this.#validate(value, "الرياضيات"); }
    set science(value)    { this.#science = this.#validate(value, "العلوم"); }
    set english(value)    { this.#english = this.#validate(value, "الإنجليزي"); }
    set attendance(value) { this.#attendance = this.#validate(value, "نسبة الحضور"); }

    // ===== قراءة القيم (Getters) =====
    get math()       { return this.#math; }
    get science()    { return this.#science; }
    get english()    { return this.#english; }
    get attendance() { return this.#attendance; }

    // متوسط الدرجات الثلاث
    get average() {
        return (this.#math + this.#science + this.#english) / 3;
    }
}

// =====================================================
// الخطوة 3: التفاعل مع الشاشة (DOM)
// =====================================================

// سلة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة
const nameInput       = document.getElementById("studentName");
const mathInput       = document.getElementById("mathGrade");
const scienceInput    = document.getElementById("scienceGrade");
const englishInput    = document.getElementById("englishGrade");
const attendanceInput = document.getElementById("attendance");

const addBtn   = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox      = document.getElementById("errorBox");
const studentsBox   = document.getElementById("studentsBox");
const studentsCount = document.getElementById("studentsCount");
const reportBox     = document.getElementById("reportBox");

// دالة حماية: بتمنع إن حد يكتب كود HTML في خانة الاسم ويبوظ الصفحة
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// تفريغ حقول الإدخال
function clearInputs() {
    nameInput.value = "";
    mathInput.value = "";
    scienceInput.value = "";
    englishInput.value = "";
    attendanceInput.value = "";
    nameInput.focus();
}

// عرض قائمة الطلاب على الشاشة
function renderStudents() {
    studentsCount.textContent = studentsList.length;

    studentsBox.innerHTML = studentsList.map((student, index) => `
        <div class="student-item">
            <span><strong>${index + 1}.</strong> ${escapeHTML(student.name)}</span>
            <span>
                <span class="badge bg-info text-dark">المتوسط: ${student.average.toFixed(2)}</span>
                <span class="badge bg-secondary">الحضور: ${student.attendance}%</span>
            </span>
        </div>
    `).join("");
}

// زر "إضافة طالب"
addBtn.onclick = function () {
    try {
        // محاولة إنشاء طالب جديد (لو فيه قيمة غلط الـ set هيرمي Error)
        const student = new Student(
            nameInput.value,
            mathInput.value,
            scienceInput.value,
            englishInput.value,
            attendanceInput.value
        );

        // لو وصلنا هنا يبقى البيانات سليمة
        studentsList.push(student);
        renderStudents();
        clearInputs();
        errorBox.textContent = ""; // مسح أي خطأ قديم
    } catch (error) {
        // اصطياد الخطأ وعرضه على الشاشة
        errorBox.textContent = error.message;
    }
};

// =====================================================
// الخطوة 4: لجنة الرأفة (filter - map - reduce)
// =====================================================
mercyBtn.onclick = function () {

    // 1) Filter: الطلاب اللي متوسطهم من 40 لحد 49
    //    (استخدمنا < 50 عشان المتوسط ممكن يطلع كسر زي 49.33)
    const strugglingStudents = studentsList.filter(
        student => student.average >= 40 && student.average < 50
    );

    // 2) Map: إضافة 5 درجات رأفة لكل متوسط
    const afterMercy = strugglingStudents.map(student => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: student.average + 5
    }));

    // 3) Reduce: جمع المتوسطات الجديدة
    const total = afterMercy.reduce((sum, student) => sum + student.newAverage, 0);

    // منع القسمة على صفر
    const count = afterMercy.length;
    if (count === 0) {
        reportBox.innerHTML = `
            <div class="alert alert-success mb-0">
                لا يوجد طلاب متعثرين (متوسطهم بين 40 و 49) حالياً.
            </div>
        `;
        return;
    }

    const overallAverage = total / count;

    // 4) الطباعة على الشاشة باستخدام Template Literals
    reportBox.innerHTML = `
        <div class="row g-2 mb-3">
            <div class="col-6">
                <div class="report-stat">
                    <div class="text-muted small">عدد الطلاب المتعثرين</div>
                    <div class="value">${count}</div>
                </div>
            </div>
            <div class="col-6">
                <div class="report-stat">
                    <div class="text-muted small">المتوسط العام بعد الرأفة</div>
                    <div class="value">${overallAverage.toFixed(2)}</div>
                </div>
            </div>
        </div>

        <div class="table-responsive">
            <table class="table table-sm table-bordered text-center mb-0">
                <thead class="table-light">
                    <tr>
                        <th>اسم الطالب</th>
                        <th>المتوسط قبل</th>
                        <th>المتوسط بعد</th>
                    </tr>
                </thead>
                <tbody>
                    ${afterMercy.map(student => `
                        <tr>
                            <td>${escapeHTML(student.name)}</td>
                            <td>${student.oldAverage.toFixed(2)}</td>
                            <td class="text-success fw-bold">${student.newAverage.toFixed(2)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
};
