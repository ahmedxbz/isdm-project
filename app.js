const i18n = {
    en: {
        export: "Export Data",
        addStudentTitle: "Add New Student",
        studentName: "Student Name",
        selectGrade: "Select Grade",
        grade1: "1st Intermediate",
        grade2: "2nd Intermediate",
        grade3: "3rd Intermediate",
        grade4: "4th Preparatory",
        grade5: "5th Preparatory",
        grade6: "6th Preparatory",
        graduated: "Graduated",
        addBtn: "Add Student",
        directoryTitle: "Student Directory",
        allGrades: "All Grades",
        colName: "Name",
        colGrade: "Grade",
        colAbsents: "Absents",
        colActions: "Actions",
        upgradeTitle: "Academic Upgrade",
        upgradeDesc: "Promote students to the next grade level. This will reset their absents to zero.",
        backupBefore: "Download backup before upgrading",
        executeUpgrade: "Execute Upgrade",
        editStudentTitle: "Edit Student",
        cancelBtn: "Cancel",
        saveBtn: "Save Changes",
        noStudents: "No students found",
        toastAdded: "Student added successfully!",
        toastDeleted: "Student deleted",
        toastExportEmpty: "No data to export",
        toastExported: "Data exported successfully",
        toastUpgradeSame: "Target grade must be different from current grade",
        toastUpgradeEmpty: "No students found in ",
        toastUpgraded: "Successfully upgraded students!",
        toastUpdated: "Student updated successfully",
        confirmDelete: "Are you sure you want to delete ",
        confirmUpgrade: "Are you sure you want to upgrade students? This resets absents to 0."
    },
    ar: {
        export: "تصدير البيانات",
        addStudentTitle: "إضافة طالب جديد",
        studentName: "اسم الطالب",
        selectGrade: "اختر المرحلة",
        grade1: "الأول المتوسط",
        grade2: "الثاني المتوسط",
        grade3: "الثالث المتوسط",
        grade4: "الرابع الإعدادي",
        grade5: "الخامس الإعدادي",
        grade6: "السادس الإعدادي",
        graduated: "متخرج",
        addBtn: "إضافة طالب",
        directoryTitle: "سجل الطلاب",
        allGrades: "جميع المراحل",
        colName: "الاسم",
        colGrade: "المرحلة",
        colAbsents: "الغيابات",
        colActions: "إجراءات",
        upgradeTitle: "الترفيع الأكاديمي",
        upgradeDesc: "ترفيع الطلاب للمرحلة التالية. سيتم تصفير الغيابات بشكل تلقائي.",
        backupBefore: "تحميل نسخة احتياطية قبل الترفيع",
        executeUpgrade: "تنفيذ الترفيع",
        editStudentTitle: "تحديث بيانات الطالب",
        cancelBtn: "إلغاء",
        saveBtn: "حفظ التغييرات",
        noStudents: "لا يوجد طلاب حالياً",
        toastAdded: "تم إضافة الطالب بنجاح!",
        toastDeleted: "تم حذف الطالب",
        toastExportEmpty: "لا توجد بيانات ليتم تصديرها",
        toastExported: "تم تصدير البيانات بنجاح",
        toastUpgradeSame: "المرحلة المستهدفة يجب أن تكون مختلفة",
        toastUpgradeEmpty: "لا يوجد أي طلاب في مرحلة ",
        toastUpgraded: "تم ترفيع الطلاب بنجاح!",
        toastUpdated: "تم تحديث الطالب بنجاح",
        confirmDelete: "هل أنت متأكد من حذف الطالب ",
        confirmUpgrade: "هل أنت متأكد من ترفيع الطلاب؟ سيتم تصفير غياباتهم بالكامل."
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // State
    let students = JSON.parse(localStorage.getItem('isdm_students')) || [];
    let currentLang = localStorage.getItem('isdm_lang') || 'en';

    // DOM Elements
    const formAdd = document.getElementById('add-student-form');
    const inputName = document.getElementById('student-name');
    const inputGrade = document.getElementById('student-grade');
    const tbody = document.getElementById('students-tbody');
    const filterGrade = document.getElementById('filter-grade');
    
    const btnExport = document.getElementById('btn-export-all');
    const btnUpgrade = document.getElementById('btn-upgrade');
    const upgradeFrom = document.getElementById('upgrade-from');
    const upgradeTo = document.getElementById('upgrade-to');
    const checkboxBackup = document.getElementById('backup-before-upgrade');
    const btnLangToggle = document.getElementById('btn-lang-toggle');
    
    // Modal Elements
    const modalEdit = document.getElementById('modal-edit');
    const formEdit = document.getElementById('edit-student-form');
    const editId = document.getElementById('edit-id');
    const editName = document.getElementById('edit-name');
    const editGrade = document.getElementById('edit-grade');
    const editAbsents = document.getElementById('edit-absents');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    
    // Initialize
    updateLanguageUI();

    // Event Listeners
    btnLangToggle.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ar' : 'en';
        localStorage.setItem('isdm_lang', currentLang);
        updateLanguageUI();
    });

    formAdd.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = inputName.value.trim();
        const grade = inputGrade.value;
        if (!name || !grade) return;

        const newStudent = {
            id: Date.now().toString(),
            name,
            grade,
            absents: 0,
            dateAdded: new Date().toISOString()
        };

        students.push(newStudent);
        saveData();
        renderTable();
        formAdd.reset();
        showToast(i18n[currentLang].toastAdded, 'success', 'ri-check-line');
    });

    filterGrade.addEventListener('change', renderTable);

    tbody.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        
        const tr = btn.closest('tr');
        const id = tr.dataset.id;
        const student = students.find(s => s.id === id);
        if (!student) return;

        if (btn.classList.contains('btn-add-absent')) {
            student.absents += 1;
            saveData();
            renderTable();
        } else if (btn.classList.contains('btn-sub-absent')) {
            if (student.absents > 0) {
                student.absents -= 1;
                saveData();
                renderTable();
            }
        } else if (btn.classList.contains('btn-delete')) {
            if (confirm(`${i18n[currentLang].confirmDelete} ${student.name}?`)) {
                students = students.filter(s => s.id !== id);
                saveData();
                renderTable();
                showToast(i18n[currentLang].toastDeleted, 'info', 'ri-delete-bin-line');
            }
        } else if (btn.classList.contains('btn-edit')) {
            openEditModal(student);
        }
    });

    // Export functionality
    btnExport.addEventListener('click', () => {
        if (students.length === 0) {
            showToast(i18n[currentLang].toastExportEmpty, 'warning', 'ri-folder-open-line');
            return;
        }
        exportDataToFile();
        showToast(i18n[currentLang].toastExported, 'success', 'ri-download-cloud-line');
    });

    // Upgrade functionality
    btnUpgrade.addEventListener('click', () => {
        const fromGrade = upgradeFrom.value;
        const toGrade = upgradeTo.value;

        if (fromGrade === toGrade) {
            showToast(i18n[currentLang].toastUpgradeSame, 'warning', 'ri-alert-line');
            return;
        }

        const eligibleStudents = students.filter(s => s.grade === fromGrade);
        
        if (eligibleStudents.length === 0) {
            let tGrade = getTranslatedGrade(fromGrade);
            showToast(`${i18n[currentLang].toastUpgradeEmpty} ${tGrade}`, 'info', 'ri-information-line');
            return;
        }

        if (confirm(i18n[currentLang].confirmUpgrade)) {
            if (checkboxBackup.checked) {
                exportDataToFile(`backup_before_upgrade_${fromGrade.replace(/\s+/g, '_')}.json`);
            }

            // Perform upgrade
            students = students.map(s => {
                if (s.grade === fromGrade) {
                    return { ...s, grade: toGrade, absents: 0 };
                }
                return s;
            });

            saveData();
            renderTable();
            showToast(i18n[currentLang].toastUpgraded, 'success', 'ri-rocket-line');
        }
    });
    
    // Modal logic
    function openEditModal(student) {
        editId.value = student.id;
        editName.value = student.name;
        editGrade.value = student.grade;
        editAbsents.value = student.absents;
        modalEdit.classList.add('active');
    }

    function closeEditModal() {
        modalEdit.classList.remove('active');
        formEdit.reset();
    }

    btnCancelEdit.addEventListener('click', closeEditModal);

    modalEdit.addEventListener('click', (e) => {
        if (e.target === modalEdit) {
            closeEditModal();
        }
    });

    formEdit.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editId.value;
        const index = students.findIndex(s => s.id === id);
        
        if (index !== -1) {
            students[index].name = editName.value.trim();
            students[index].grade = editGrade.value;
            students[index].absents = parseInt(editAbsents.value, 10);
            saveData();
            renderTable();
            closeEditModal();
            showToast(i18n[currentLang].toastUpdated, 'success', 'ri-check-line');
        }
    });

    // Core functions
    function updateLanguageUI() {
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        document.querySelector('.lang-text').innerText = currentLang === 'en' ? 'عربي' : 'English';
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(i18n[currentLang][key]) el.innerText = i18n[currentLang][key];
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if(i18n[currentLang][key]) el.placeholder = i18n[currentLang][key];
        });
        
        renderTable();
    }

    function getTranslatedGrade(grade) {
        if(grade === "1st Intermediate") return i18n[currentLang].grade1;
        if(grade === "2nd Intermediate") return i18n[currentLang].grade2;
        if(grade === "3rd Intermediate") return i18n[currentLang].grade3;
        if(grade === "4th Preparatory") return i18n[currentLang].grade4;
        if(grade === "5th Preparatory") return i18n[currentLang].grade5;
        if(grade === "6th Preparatory") return i18n[currentLang].grade6;
        if(grade === "Graduated") return i18n[currentLang].graduated;
        return grade; // fallback
    }

    function renderTable() {
        const filter = filterGrade.value;
        const filtered = filter === 'All' ? students : students.filter(s => s.grade === filter);
        
        tbody.innerHTML = '';
        
        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 2rem;">${i18n[currentLang].noStudents}</td></tr>`;
            return;
        }

        filtered.forEach(student => {
            const tr = document.createElement('tr');
            tr.dataset.id = student.id;
            
            // Assign some dynamic badge colors
            let badgeClass = 'gray';
            if (student.grade.includes('Intermediate')) badgeClass = 'blue';
            if (student.grade.includes('Preparatory')) badgeClass = 'gold';

            const translatedGrade = getTranslatedGrade(student.grade);

            tr.innerHTML = `
                <td><strong>${student.name}</strong></td>
                <td><span class="badge ${badgeClass}">${translatedGrade}</span></td>
                <td>
                    <div class="absents-control">
                        <button class="btn-icon-small btn-sub-absent" title="Decrease Absents"><i class="ri-subtract-line"></i></button>
                        <span class="absents-val">${student.absents}</span>
                        <button class="btn-icon-small btn-add-absent" title="Increase Absents"><i class="ri-add-line"></i></button>
                    </div>
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-icon-small btn-edit" title="Edit Student"><i class="ri-pencil-line"></i></button>
                        <button class="btn-icon-small btn-delete" style="color: var(--danger-color);" title="Delete Student"><i class="ri-delete-bin-line"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function saveData() {
        localStorage.setItem('isdm_students', JSON.stringify(students));
    }

    function exportDataToFile(filename = 'isdm_students_data.json') {
        const dataStr = JSON.stringify(students, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function showToast(message, type = 'info', iconClass = 'ri-information-line') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type} showing`;
        toast.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.remove('showing');
            toast.classList.add('hiding');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }
});
