document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("grid");
    const progressText = document.getElementById("progress-text");
    const progressFill = document.getElementById("progress-fill");
    const creditsText = document.getElementById("credits-text");

    // ===== CLAVE LOCALSTORAGE ELI =====
    const STORAGE_KEY = "approvedCourses_ELI";

    // ===== CLAVE PRACTICA ELI =====
    const PRACTICA_KEY = "practica_aprobada_ELI";

    // ===== CARGAR RAMOS APROBADOS =====
    let approved = [];

    try {
        approved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        approved = [];
    }

    // ===== ESTADO TEMPORAL DEL MODO EDICION =====
    let editMode = false;
    let editBaseApproved = null;
    let editApproved = null;
    let unlockProvisionalCourses = false;

    function getActiveApproved() {
        return editMode ? editApproved : approved;
    }

    // ===== CARGAR PRACTICA =====
    let practicaAprobada =
        localStorage.getItem(PRACTICA_KEY) === "true";

    // ===== CREAR SWITCH PRACTICA =====
    const practicaContainer = document.createElement("div");
    practicaContainer.id = "practica-container";

    practicaContainer.style.position = "absolute";
    practicaContainer.style.top = "20px";
    practicaContainer.style.right = "20px";
    practicaContainer.style.zIndex = "9999";
    practicaContainer.style.display = "flex";
    practicaContainer.style.alignItems = "center";
    practicaContainer.style.gap = "10px";
    practicaContainer.style.fontWeight = "bold";

    const practicaLabel = document.createElement("span");
    practicaLabel.textContent = "Práctica aprobada";

    const practicaSwitch = document.createElement("label");

    practicaSwitch.style.position = "relative";
    practicaSwitch.style.display = "inline-block";
    practicaSwitch.style.width = "50px";
    practicaSwitch.style.height = "26px";

    const practicaInput = document.createElement("input");

    practicaInput.type = "checkbox";
    practicaInput.checked = practicaAprobada;
    practicaInput.style.opacity = "0";
    practicaInput.style.width = "0";
    practicaInput.style.height = "0";

    const practicaSlider = document.createElement("span");

    practicaSlider.style.position = "absolute";
    practicaSlider.style.cursor = "pointer";
    practicaSlider.style.top = "0";
    practicaSlider.style.left = "0";
    practicaSlider.style.right = "0";
    practicaSlider.style.bottom = "0";
    practicaSlider.style.backgroundColor =
        practicaAprobada ? "#2ecc71" : "#e74c3c";
    practicaSlider.style.transition = "0.4s";
    practicaSlider.style.borderRadius = "26px";

    const practicaCircle = document.createElement("span");

    practicaCircle.style.position = "absolute";
    practicaCircle.style.height = "20px";
    practicaCircle.style.width = "20px";
    practicaCircle.style.left =
        practicaAprobada ? "26px" : "3px";
    practicaCircle.style.bottom = "3px";
    practicaCircle.style.backgroundColor = "white";
    practicaCircle.style.transition = "0.4s";
    practicaCircle.style.borderRadius = "50%";

    practicaSlider.appendChild(practicaCircle);
    practicaSwitch.appendChild(practicaInput);
    practicaSwitch.appendChild(practicaSlider);
    practicaContainer.appendChild(practicaLabel);
    practicaContainer.appendChild(practicaSwitch);

    document.body.prepend(practicaContainer);

    // ===== BOTON MODO EDICION (DEBAJO DE PRACTICA) =====
    const editButtonContainer = document.createElement("div");
    editButtonContainer.id = "edit-mode-container";

    const editButton = document.createElement("button");
    editButton.id = "edit-mode-button";
    editButton.type = "button";
    editButton.className = "edit-mode-button";
    editButton.textContent = "Activar modo edición";

    editButtonContainer.appendChild(editButton);

    // ===== SWITCH PARA DESBLOQUEAR RAMOS DURANTE LA EDICION =====
    const unlockCoursesContainer = document.createElement("div");
    unlockCoursesContainer.id = "unlock-courses-container";
    unlockCoursesContainer.style.display = "none";

    const unlockCoursesLabel = document.createElement("span");
    unlockCoursesLabel.textContent = "Desbloquear ramos";

    const unlockCoursesSwitch = document.createElement("label");
    unlockCoursesSwitch.className = "unlock-courses-switch";

    const unlockCoursesInput = document.createElement("input");
    unlockCoursesInput.type = "checkbox";
    unlockCoursesInput.setAttribute("aria-label", "Desbloquear ramos");

    const unlockCoursesSlider = document.createElement("span");
    unlockCoursesSlider.className = "unlock-courses-slider";

    unlockCoursesSwitch.appendChild(unlockCoursesInput);
    unlockCoursesSwitch.appendChild(unlockCoursesSlider);
    unlockCoursesContainer.appendChild(unlockCoursesLabel);
    unlockCoursesContainer.appendChild(unlockCoursesSwitch);
    editButtonContainer.appendChild(unlockCoursesContainer);

    // ===== BOTON DESCARGAR ESTADO DE LA MALLA =====
    // Queda debajo del modo edición y, al activarlo, debajo del switch.
    const downloadButton = document.createElement("button");
    downloadButton.id = "download-status-button";
    downloadButton.type = "button";
    downloadButton.className = "download-status-button";
    downloadButton.textContent = "Descargar estado de la malla";
    editButtonContainer.appendChild(downloadButton);

    practicaContainer.after(editButtonContainer);

    // ===== EN CELULAR, LOS CONTROLES VAN AL FINAL (DESPUES DEL ULTIMO SEMESTRE) =====
    // En computador quedan arriba a la derecha como siempre.
    const mobileQuery = window.matchMedia("(max-width: 600px)");
    function placeControls() {
        if (mobileQuery.matches) {
            document.body.append(practicaContainer, editButtonContainer);
        } else {
            document.body.prepend(practicaContainer, editButtonContainer);
        }
    }
    placeControls();
    mobileQuery.addEventListener("change", placeControls);

    unlockCoursesInput.addEventListener("change", () => {
        unlockProvisionalCourses = unlockCoursesInput.checked;
        render();
    });

    editButton.addEventListener("click", () => {
        if (editMode) {
            // Descartar los cambios temporales y volver a los ramos guardados.
            editMode = false;
            editBaseApproved = null;
            editApproved = null;
            unlockProvisionalCourses = false;
            unlockCoursesInput.checked = false;
            unlockCoursesContainer.style.display = "none";
            editButton.textContent = "Activar modo edición";
            editButton.classList.remove("active");
        } else {
            // La edición comienza con una copia de los ramos aprobados actuales.
            editMode = true;
            editBaseApproved = new Set(approved);
            editApproved = [...approved];
            unlockProvisionalCourses = false;
            unlockCoursesInput.checked = false;
            unlockCoursesContainer.style.display = "flex";
            editButton.textContent = "Salir del modo edición";
            editButton.classList.add("active");
        }

        render();
    });

    // ===== CAMBIO DE PRACTICA =====
    practicaInput.addEventListener("change", () => {
        practicaAprobada = practicaInput.checked;

        localStorage.setItem(
            PRACTICA_KEY,
            practicaAprobada
        );

        practicaSlider.style.backgroundColor =
            practicaAprobada ? "#2ecc71" : "#e74c3c";

        practicaCircle.style.left =
            practicaAprobada ? "26px" : "3px";

        // ===== SI SE DESMARCA LA PRACTICA, QUITAR EIE630 =====
        // Se quita del avance guardado y también de la copia de edición.
        if (!practicaAprobada) {
            if (approved.includes("EIE630")) {
                approved = removeWithDependentsFrom(approved, "EIE630");

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(approved)
                );
            }

            if (editMode && editApproved.includes("EIE630")) {
                editApproved = removeWithDependentsFrom(editApproved, "EIE630");
            }
        }

        render();
    });

    // =====================================================
    // ===== LISTA COMPLETA DE RAMOS =======================
    // =====================================================

    const allCourses = [];
    const courseMap = {};

    for (let sem in semesters) {
        semesters[sem].forEach(course => {
            allCourses.push(course.code);
            courseMap[course.code] = course;
        });
    }

    // ===== LIMPIEZA AUTOMATICA =====

    approved = approved.filter(code =>
        allCourses.includes(code)
    );

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(approved)
    );

    // =====================================================
    // ===== VALIDAR PRERREQUISITOS ========================
    // =====================================================

    function isPrerequisiteApproved(code) {
        const activeApproved = getActiveApproved();

        // Con el switch apagado, solo cuentan los ramos que ya estaban
        // aprobados antes de entrar al modo edición.
        if (editMode && !unlockProvisionalCourses) {
            return editBaseApproved.has(code) && activeApproved.includes(code);
        }

        // Con el switch encendido, también cuentan los ramos provisionales.
        return activeApproved.includes(code);
    }

    function isUnlocked(course) {

        if (
            !course.prereq ||
            course.prereq.length === 0
        ) {
            return true;
        }

        // ===== REGLA PRACTICA PARA EIE630 =====

        if (
            course.code === "EIE630" &&
            !practicaAprobada
        ) {
            return false;
        }

        return course.prereq.every(req =>
            isPrerequisiteApproved(req)
        );
    }

    // =====================================================
    // ===== DESAPROBACION EN CASCADA =====================
    // =====================================================

    function removeWithDependentsFrom(courseList, code) {

        const toRemove = new Set();
        toRemove.add(code);

        let changed = true;

        while (changed) {

            changed = false;

            courseList.forEach(c => {

                const prereq =
                    courseMap[c]?.prereq || [];

                if (
                    prereq.some(p =>
                        toRemove.has(p)
                    ) &&
                    !toRemove.has(c)
                ) {
                    toRemove.add(c);
                    changed = true;
                }

            });
        }

        return courseList.filter(
            c => !toRemove.has(c)
        );
    }

    function removeWithDependents(code) {
        if (editMode) {
            editApproved = removeWithDependentsFrom(editApproved, code);
        } else {
            approved = removeWithDependentsFrom(approved, code);
        }
    }

    // =====================================================
    // ===== CALCULO DE CREDITOS ==========================
    // =====================================================

    function calculateApprovedCredits() {

        let total = 0;

        for (let sem in semesters) {

            semesters[sem].forEach(course => {

                if (
                    getActiveApproved().includes(course.code)
                ) {
                    total +=
                        Number(course.credits) || 0;
                }

            });
        }

        return total;
    }

    function calculateTotalCredits() {

        let total = 0;

        for (let sem in semesters) {

            semesters[sem].forEach(course => {

                total +=
                    Number(course.credits) || 0;

            });
        }

        return total;
    }

    // =====================================================
    // ===== ACTUALIZAR PROGRESO ==========================
    // =====================================================

    function updateProgress() {

        const approvedCredits =
            calculateApprovedCredits();

        const totalCredits =
            calculateTotalCredits();

        const approvedCourses =
            getActiveApproved().length;

        const totalCourses =
            allCourses.length;

        const percent =
            totalCredits === 0
                ? 0
                : (
                    (approvedCredits / totalCredits) *
                    100
                ).toFixed(1);

        progressFill.style.width =
            percent + "%";

        progressText.textContent =
            `Progreso: ${percent}%`;

        creditsText.innerHTML = `
            Créditos aprobados:
            ${approvedCredits} / ${totalCredits}<br>
            Ramos aprobados:
            ${approvedCourses} / ${totalCourses}
        `;
    }

    // =====================================================
    // ===== MOSTRAR / OCULTAR PRERREQUISITOS =============
    // =====================================================

    function createPrerequisiteSection(course) {

        // Si no tiene prerrequisitos, no se crea flecha
        if (
            !course.prereq ||
            course.prereq.length === 0
        ) {
            return null;
        }

        // ===== BOTON FLECHA =====

        const prereqButton =
            document.createElement("button");

        prereqButton.className =
            "prereq-button";

        prereqButton.type = "button";

        prereqButton.textContent = "▼";

        // ===== CONTENEDOR =====

        const prereqContainer =
            document.createElement("div");

        prereqContainer.className =
            "prereq-container";

        prereqContainer.style.display =
            "none";

        // ===== TITULO =====

        const prereqTitle =
            document.createElement("div");

        prereqTitle.className =
            "prereq-title";

        prereqTitle.textContent =
            "Prerrequisitos:";

        prereqContainer.appendChild(
            prereqTitle
        );

        // ===== CADA PRERREQUISITO =====

        course.prereq.forEach(reqCode => {

            const prereqCourse =
                courseMap[reqCode];

            const prereqItem =
                document.createElement("div");

            prereqItem.className =
                "prereq-item";

            if (
                isPrerequisiteApproved(reqCode)
            ) {

                prereqItem.classList.add(
                    "prereq-approved"
                );

            } else {

                prereqItem.classList.add(
                    "prereq-not-approved"
                );

            }

            if (prereqCourse) {

                prereqItem.innerHTML = `
                    <strong>${reqCode}</strong> -
                    ${prereqCourse.name}
                `;

            } else {

                prereqItem.textContent =
                    reqCode;

            }

            prereqContainer.appendChild(
                prereqItem
            );
        });

        // ===== ABRIR / CERRAR =====

        prereqButton.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                const abierto =
                    prereqContainer.style.display !==
                    "none";

                if (abierto) {

                    prereqContainer.style.display =
                        "none";

                    prereqButton.textContent =
                        "▼";

                } else {

                    prereqContainer.style.display =
                        "block";

                    prereqButton.textContent =
                        "▲";
                }
            }
        );

        return {
            button: prereqButton,
            container: prereqContainer
        };
    }

    // =====================================================
    // ===== GENERAR Y DESCARGAR ESTADO DE LA MALLA ========
    // =====================================================

    function formatCourse(course) {
        return `${course.code} - ${course.name} (${course.credits} créditos)`;
    }

    function buildStatusReport() {
        const activeApproved = getActiveApproved();
        const aprobados = [];
        const pendientes = [];
        const desbloqueados = [];
        const bloqueados = [];

        for (let sem = 1; sem <= 11; sem++) {
            if (!semesters[sem]) continue;
            semesters[sem].forEach(course => {
                const entry = { sem, course };
                if (activeApproved.includes(course.code)) {
                    aprobados.push(entry);
                    return;
                }
                pendientes.push(entry);
                if (isUnlocked(course)) {
                    desbloqueados.push(entry);
                } else {
                    bloqueados.push(entry);
                }
            });
        }

        const now = new Date();
        const fecha = now.toLocaleString("es-CL");
        const lines = [];
        const section = (title, list, extra) => {
            lines.push("");
            lines.push(`== ${title} (${list.length}) ==`);
            if (list.length === 0) {
                lines.push("  (ninguno)");
                return;
            }
            let lastSem = null;
            list.forEach(({ sem, course }) => {
                if (sem !== lastSem) {
                    lines.push(`  Semestre ${sem}:`);
                    lastSem = sem;
                }
                lines.push(`    - ${formatCourse(course)}${extra ? extra(course) : ""}`);
            });
        };

        lines.push("ESTADO DE LA MALLA - INGENIERÍA CIVIL ELÉCTRICA (eli)");
        lines.push(`Generado: ${fecha}`);
        if (editMode) {
            lines.push("OJO: generado en MODO EDICIÓN (incluye ramos marcados provisionalmente).");
        }
        lines.push(`Práctica aprobada: ${practicaAprobada ? "Sí" : "No"}`);
        lines.push(`Créditos aprobados: ${calculateApprovedCredits()} / ${calculateTotalCredits()}`);
        lines.push(`Ramos aprobados: ${aprobados.length} / ${allCourses.length}`);

        lines.push("");
        lines.push("== RESUMEN PARA ARMAR HORARIO (skill crear-horario) ==");
        lines.push("Carrera: eli");
        lines.push(`Aprobados (códigos): ${aprobados.map(e => e.course.code).join(",") || "(ninguno)"}`);
        lines.push(`Desbloqueados sin aprobar (códigos): ${desbloqueados.map(e => e.course.code).join(",") || "(ninguno)"}`);

        section("RAMOS APROBADOS", aprobados);
        section("RAMOS QUE FALTAN POR APROBAR", pendientes);
        section("RAMOS DESBLOQUEADOS (se pueden tomar)", desbloqueados);
        section("RAMOS QUE FALTAN POR DESBLOQUEAR", bloqueados, course => {
            const faltan = (course.prereq || []).filter(req => !isPrerequisiteApproved(req));
            const extras = [];
            if (faltan.length > 0) {
                const textos = faltan.map(req =>
                    activeApproved.includes(req)
                        ? `${req} (marcado provisional; activa "Desbloquear ramos" para contarlo)`
                        : req
                );
                extras.push(`falta: ${textos.join(", ")}`);
            }
            if (course.code === "EIE630" && !practicaAprobada) extras.push("falta: práctica aprobada");
            return extras.length > 0 ? `  [${extras.join("; ")}]` : "";
        });

        return lines.join("\n") + "\n";
    }

    downloadButton.addEventListener("click", () => {
        const content = buildStatusReport();
        const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const today = new Date().toISOString().slice(0, 10);

        const link = document.createElement("a");
        link.href = url;
        link.download = `estado_malla_ELI_${today}.txt`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    });

    // =====================================================
    // ===== RENDER PRINCIPAL ==============================
    // =====================================================

    function render() {

        grid.innerHTML = "";

        for (
            let sem = 1;
            sem <= 11;
            sem++
        ) {

            if (!semesters[sem]) {
                continue;
            }

            const semDiv =
                document.createElement("div");

            semDiv.className =
                "semester";

            const title =
                document.createElement("h2");

            title.textContent =
                `S${sem}`;

            title.classList.add("semester-title");

            // ===== CLICK EN EL TITULO: APROBAR / DESAPROBAR SEMESTRE =====
            title.addEventListener("click", () => {
                const courses = semesters[sem];

                // Ramos desbloqueados del semestre que aún no están aprobados.
                const availableCourses = courses.filter(course =>
                    isUnlocked(course) &&
                    !getActiveApproved().includes(course.code)
                );

                if (availableCourses.length > 0) {
                    // Aprobar todos los desbloqueados (los bloqueados no se tocan).
                    availableCourses.forEach(course => {
                        const currentApproved = getActiveApproved();
                        if (!currentApproved.includes(course.code)) {
                            currentApproved.push(course.code);
                        }
                    });
                } else {
                    // Si no queda ninguno, desmarcar el semestre (con cascada).
                    courses.forEach(course => {
                        if (getActiveApproved().includes(course.code)) {
                            removeWithDependents(course.code);
                        }
                    });
                }

                // En modo edición nunca se guarda.
                if (!editMode) {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(approved));
                }

                render();
            });

            semDiv.appendChild(title);

            semesters[sem].forEach(course => {

                const div =
                    document.createElement("div");

                div.classList.add("course");

                // ===== COLORES POR SIGLA =====

                if (
                    course.code.startsWith("MAT")
                )
                    div.classList.add("mat");

                if (
                    course.code.startsWith("EIE")
                )
                    div.classList.add("eie");

                if (
                    course.code.startsWith("ICM")
                )
                    div.classList.add("icm");

                if (
                    course.code.startsWith("QUI")
                )
                    div.classList.add("qui");

                if (
                    course.code.startsWith("FIS")
                )
                    div.classList.add("fis");

                if (
                    course.code.startsWith("ING")
                )
                    div.classList.add("ing");

                if (
                    course.code.startsWith("FIN")
                )
                    div.classList.add("fin");

                if (
                    course.code.startsWith("DER")
                )
                    div.classList.add("der");

                if (
                    course.code.startsWith("EII")
                )
                    div.classList.add("eii");

                if (
                    course.code.startsWith("ICR") ||
                    course.code.startsWith("IER") ||
                    course.code.startsWith("FOFU")
                ) {
                    div.classList.add("rosado");
                }

                if (
                    course.code.startsWith("OPT")
                ) {
                    div.classList.add("opt");
                }

                // ===== CONTENIDO DEL RAMO =====

                div.innerHTML = `
                    <strong>${course.code}</strong><br>
                    ${course.name}<br>
                    <small>${course.credits} créditos</small>
                `;

                // ===== PRERREQUISITOS =====

                const prereqSection =
                    createPrerequisiteSection(course);

                if (prereqSection) {

                    div.appendChild(
                        prereqSection.button
                    );

                    div.appendChild(
                        prereqSection.container
                    );
                }

                // ===== ESTADO DEL RAMO =====

                const unlocked =
                    isUnlocked(course);

                const isCourseApproved =
                    getActiveApproved().includes(course.code);

                if (isCourseApproved) {

                    div.classList.add(
                        "approved"
                    );

                    // Los ramos agregados durante la edición llevan línea azul.
                    if (
                        editMode &&
                        !editBaseApproved.has(course.code)
                    ) {
                        div.classList.add("provisional");
                    }

                } else if (unlocked) {

                    div.classList.add(
                        "available"
                    );

                } else {

                    div.classList.add(
                        "locked"
                    );
                }

                // ===== CLICK PARA APROBAR / DESAPROBAR =====
                // Funciona en todos los ramos, incluso los bloqueados.

                div.addEventListener(
                    "click",
                    () => {

                        if (
                            getActiveApproved().includes(
                                course.code
                            )
                        ) {

                            removeWithDependents(
                                course.code
                            );

                        } else {

                            getActiveApproved().push(
                                course.code
                            );
                        }

                        // En modo edición nunca se guarda.
                        if (!editMode) {
                            localStorage.setItem(
                                STORAGE_KEY,
                                JSON.stringify(
                                    approved
                                )
                            );
                        }

                        render();
                    }
                );

                semDiv.appendChild(div);
            });

            grid.appendChild(semDiv);
        }

        updateProgress();
    }

    render();
});
