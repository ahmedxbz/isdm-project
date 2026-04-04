const i18n = {
    en: {
        export: "Export",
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
        upgradeDesc: "Promote all students to their next grade level automatically. Absents will be reset to zero.",
        backupBefore: "Download backup before upgrading",
        executeUpgrade: "Execute Automatic Upgrade",
        editStudentTitle: "Edit Student",
        cancelBtn: "Cancel",
        saveBtn: "Save Changes",
        noStudents: "No students found",
        toastAdded: "Student added successfully!",
        toastDeleted: "Student deleted",
        toastExportEmpty: "No data to export",
        toastExported: "Data exported successfully",
        toastUpgradeEmpty: "No students to upgrade",
        toastUpgraded: "Successfully upgraded all students!",
        toastUpdated: "Student updated successfully",
        confirmDelete: "Are you sure you want to delete ",
        confirmUpgrade: "Are you sure you want to auto-upgrade ALL students to their next grade? Absents will be reset.",
        exportOptionsTitle: "Export Options",
        exportDesc: "Select the format you want to download:",
        exportExcel: "Excel Format (CSV)",
        exportJson: "System Backup (JSON)",
        exportTxt: "Text List (TXT)"
    },
    ar: {
        export: "تصدير",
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
        addBtn: "إضافة",
        directoryTitle: "سجل الطلاب",
        allGrades: "جميع المراحل",
        colName: "الاسم",
        colGrade: "المرحلة",
        colAbsents: "الغيابات",
        colActions: "إجراءات",
        upgradeTitle: "الترفيع الأكاديمي الشامل",
        upgradeDesc: "ترفيع جميع الطلاب المسجلين للمرحلة التالية بشكل تلقائي. سيتم تصفير الغيابات.",
        backupBefore: "تحميل نسخة احتياطية قبل الترفيع",
        executeUpgrade: "تنفيذ الترفيع التلقائي",
        editStudentTitle: "تحديث بيانات",
        cancelBtn: "إلغاء",
        saveBtn: "حفظ",
        noStudents: "لا يوجد طلاب حالياً",
        toastAdded: "تم إضافة الطالب بنجاح!",
        toastDeleted: "تم حذف الطالب",
        toastExportEmpty: "لا توجد بيانات ليتم تصديرها",
        toastExported: "تم تصدير البيانات بنجاح",
        toastUpgradeEmpty: "لا يوجد أي طلاب للترفيع",
        toastUpgraded: "تم ترفيع جميع الطلاب بنجاح!",
        toastUpdated: "تم التحديث بنجاح",
        confirmDelete: "هل أنت متأكد من حذف الطالب ",
        confirmUpgrade: "هل أنت متأكد من ترفيع جميع الطلاب للمرحلة التالية تلقائيا؟ سيتم تصفير الغيابات.",
        exportOptionsTitle: "خيارات التصدير",
        exportDesc: "اختر الصيغة التي ترغب في تحميل البيانات بها:",
        exportExcel: "ملف إكسل (CSV)",
        exportJson: "نسخة احتياطية للنظام (JSON)",
        exportTxt: "قائمة نصية (TXT)"
    }
};

document.addEventListener('DOMContentLoaded', () => {
    let students = JSON.parse(localStorage.getItem('isdm_students')) || [];
    let currentLang = localStorage.getItem('isdm_lang') || 'en';

    const upgradeMap = {
        "1st Intermediate": "2nd Intermediate",
        "2nd Intermediate": "3rd Intermediate",
        "3rd Intermediate": "4th Preparatory",
        "4th Preparatory": "5th Preparatory",
        "5th Preparatory": "6th Preparatory",
        "6th Preparatory": "Graduated",
        "Graduated": "Graduated"
    };

    const formAdd = document.getElementById('add-student-form');
    const inputName = document.getElementById('student-name');
    const inputGrade = document.getElementById('student-grade');
    const tbody = document.getElementById('students-tbody');
    const filterGrade = document.getElementById('filter-grade');
    
    const btnExportMain = document.getElementById('btn-export-all');
    const btnUpgrade = document.getElementById('btn-upgrade');
    const checkboxBackup = document.getElementById('backup-before-upgrade');
    const btnLangToggle = document.getElementById('btn-lang-toggle');
    
    // Edit Modal Elements
    const modalEdit = document.getElementById('modal-edit');
    const formEdit = document.getElementById('edit-student-form');
    const editId = document.getElementById('edit-id');
    const editName = document.getElementById('edit-name');
    const editGrade = document.getElementById('edit-grade');
    const editAbsents = document.getElementById('edit-absents');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const btnCloseModal = document.getElementById('btn-close-modal');

    // Export Modal Elements
    const modalExport = document.getElementById('modal-export');
    const btnCloseExport = document.getElementById('btn-close-export');
    const btnExportCSV = document.getElementById('btn-export-csv');
    const btnExportJSON = document.getElementById('btn-export-json');
    const btnExportTXT = document.getElementById('btn-export-txt');
    
    updateLanguageUI();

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

    // OPEN EXPORT MODAL
    btnExportMain.addEventListener('click', () => {
        if (students.length === 0) {
            showToast(i18n[currentLang].toastExportEmpty, 'warning', 'ri-folder-open-line');
            return;
        }
        modalExport.classList.add('active');
    });

    btnCloseExport.addEventListener('click', () => {
        modalExport.classList.remove('active');
    });

    modalExport.addEventListener('click', (e) => {
        if (e.target === modalExport) modalExport.classList.remove('active');
    });

    // EXPORT HANDLERS
    btnExportJSON.addEventListener('click', () => {
        exportDataToFile();
        modalExport.classList.remove('active');
    });

    btnExportCSV.addEventListener('click', () => {
        exportToCSV();
        modalExport.classList.remove('active');
    });

    btnExportTXT.addEventListener('click', () => {
        exportToTXT();
        modalExport.classList.remove('active');
    });

    // AUTO UPGRADE LOGIC
    btnUpgrade.addEventListener('click', () => {
        const eligibleStudents = students.filter(s => s.grade !== "Graduated");
        
        if (eligibleStudents.length === 0) {
            showToast(i18n[currentLang].toastUpgradeEmpty, 'info', 'ri-information-line');
            return;
        }

        if (confirm(i18n[currentLang].confirmUpgrade)) {
            if (checkboxBackup.checked) {
                exportDataToFile(`isdm_backup_before_autoupgrade.json`);
            }

            students = students.map(s => {
                if (s.grade !== "Graduated" && upgradeMap[s.grade]) {
                    return { ...s, grade: upgradeMap[s.grade], absents: 0 };
                }
                return s;
            });

            saveData();
            renderTable();
            showToast(i18n[currentLang].toastUpgraded, 'success', 'ri-rocket-line');
        }
    });
    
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
    btnCloseModal.addEventListener('click', closeEditModal);

    modalEdit.addEventListener('click', (e) => {
        if (e.target === modalEdit) closeEditModal();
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

    function updateLanguageUI() {
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        document.querySelector('.lang-text').innerText = currentLang === 'en' ? 'عربي' : 'English';
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(i18n[currentLang] && i18n[currentLang][key]) {
                el.innerText = i18n[currentLang][key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if(i18n[currentLang] && i18n[currentLang][key]) {
                el.placeholder = i18n[currentLang][key];
            }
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
        return grade;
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
            
            let badgeClass = 'gray';
            if (student.grade.includes('Intermediate')) badgeClass = 'blue';
            if (student.grade.includes('Preparatory')) badgeClass = 'gold';

            const translatedGrade = getTranslatedGrade(student.grade);

            tr.innerHTML = `
                <td><strong>${student.name}</strong></td>
                <td><span class="badge ${badgeClass}">${translatedGrade}</span></td>
                <td>
                    <div class="absents-control">
                        <button class="btn-icon-small btn-sub-absent" title="Decrease"><i class="ri-subtract-line"></i></button>
                        <span class="absents-val">${student.absents}</span>
                        <button class="btn-icon-small btn-add-absent" title="Increase"><i class="ri-add-line"></i></button>
                    </div>
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-icon-small btn-edit" title="Edit"><i class="ri-pencil-line"></i></button>
                        <button class="btn-icon-small btn-delete" style="color: var(--danger-color);" title="Delete"><i class="ri-delete-bin-line"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function saveData() {
        localStorage.setItem('isdm_students', JSON.stringify(students));
    }

    function triggerDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(i18n[currentLang].toastExported, 'success', 'ri-download-cloud-line');
    }

    // Export formats
    function exportDataToFile(filename = 'isdm_students_backup.json') {
        const dataStr = JSON.stringify(students, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        triggerDownload(blob, filename);
    }

    function exportToCSV(filename = 'isdm_students_data.csv') {
        // \uFEFF is a BOM to ensure correctly displaying UTF-8 Arabic characters in Excel
        let csvContent = "\uFEFF"; 
        csvContent += currentLang === 'ar' ? "المعرف,الاسم,المرحلة,الغيابات,تاريخ الإضافة\n" : "ID,Name,Grade,Absents,Date Added\n";
        
        students.forEach(s => {
            const tg = getTranslatedGrade(s.grade);
            let row = `"${s.id}","${s.name}","${tg}","${s.absents}","${s.dateAdded}"`;
            csvContent += row + "\n";
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        triggerDownload(blob, filename);
    }

    function exportToTXT(filename = 'isdm_students_data.txt') {
        let txtContent = currentLang === 'ar' ? "--- سجل طلاب ISDM ---\n\n" : "--- ISDM Student Directory ---\n\n";
        
        // Sort students by grade then name
        const sorted = [...students].sort((a,b) => a.grade.localeCompare(b.grade));

        sorted.forEach((s, i) => {
            const tg = getTranslatedGrade(s.grade);
            const line = currentLang === 'ar' 
                ? `${i + 1}. الاسم: ${s.name}  |  المرحلة: ${tg}  |  الغيابات: ${s.absents}`
                : `${i + 1}. Name: ${s.name}  |  Grade: ${tg}  |  Absents: ${s.absents}`;
            txtContent += line + "\n";
        });
        
        const blob = new Blob([txtContent], { type: "text/plain;charset=utf-8" });
        triggerDownload(blob, filename);
    }
});
